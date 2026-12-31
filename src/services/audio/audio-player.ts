import { AudioRepeatMode, AudioTrack } from '../../types';
import {
  findBestTtsVoice,
  isTtsSupported,
  waitForTtsVoices,
} from '../providers/quran-audio-adapter';
import { getAudioPosition, saveAudioPosition } from '../storage';
import { getSurahMeta } from '../../data/surahs-meta';

/**
 * Formats seconds as m:ss or h:mm:ss (for long Surahs like Al-Baqarah ~3:19:17).
 * Returns '--:--' when `showPlaceholder` is true and the value is missing/invalid.
 */
export function formatPlaybackTime(sec: number, showPlaceholder = false): string {
  if (!Number.isFinite(sec) || sec < 0 || (showPlaceholder && sec === 0)) {
    return showPlaceholder ? '--:--' : '0:00';
  }
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface LastListeningState {
  trackId: string;
  title: string;
  subtitle: string;
  sura?: number;
  aya?: number;
  hadithId?: string;
  language: string;
  updatedAt: number;
}

export interface AudioPlayerSnapshot {
  track: AudioTrack | null;
  queue: AudioTrack[];
  queueIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  isAdvancingSurah: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  repeatMode: AudioRepeatMode;
  repeat: boolean;
  autoScroll: boolean;
  autoNext: boolean;
  autoNextSurah: boolean;
  sleepTimerMinutes: number | null;
  preferredTtsVoiceUri: string | null;
  error:
    | null
    | 'AUDIO_LOAD_FAILED'
    | 'AUTOPLAY_BLOCKED'
    | 'TTS_UNSUPPORTED'
    | 'TTS_VOICE_MISSING'
    | 'TTS_FAILED';
  notice: string | null;
}

export type SurahQueueLoader = (
  targetSurah: number,
  options?: { startFromEnd?: boolean }
) => Promise<{ tracks: AudioTrack[]; notice?: string; startIndex?: number } | null>;

type Listener = (snapshot: AudioPlayerSnapshot) => void;
type QueueEndedCallback = (lastTrack: AudioTrack) => void;
type SurahAdvanceCallback = (newSurah: number) => void;

const LAST_LISTENING_KEY = 'salah_last_listening';

function persistLastListening(track: AudioTrack) {
  if (typeof window === 'undefined') return;
  try {
    const payload: LastListeningState = {
      trackId: track.id,
      title: track.title,
      subtitle: track.subtitle,
      sura: track.sura,
      aya: track.aya,
      hadithId: track.hadithId,
      language: track.language,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(LAST_LISTENING_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function getLastListeningState(): LastListeningState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_LISTENING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastListeningState;
  } catch {
    return null;
  }
}

/**
 * Splits long speech synthesis text cleanly on sentence/punctuation boundaries
 * to prevent Chrome/Android from silently stalling on long utterances.
 */
export function chunkSpeechText(text: string, maxLen = 220): string[] {
  const cleaned = text.trim();
  if (cleaned.length <= maxLen) return cleaned ? [cleaned] : [];
  const parts: string[] = [];
  const sentences = cleaned.split(/(?<=[।.!?؛])\s+/u);
  let buf = '';
  for (const s of sentences) {
    if (!buf) {
      buf = s;
    } else if (buf.length + 1 + s.length <= maxLen) {
      buf = `${buf} ${s}`;
    } else {
      parts.push(buf);
      buf = s;
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

class SingleAudioController {
  private audio: HTMLAudioElement | null = null;
  private preloader: HTMLAudioElement | null = null;
  /** Strong reference preventing Chrome/Android GC from dropping SpeechSynthesis callbacks */
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private ttsSpeakTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<Listener>();
  private queueEndedHandlers = new Set<QueueEndedCallback>();
  private surahAdvanceHandlers = new Set<SurahAdvanceCallback>();
  private surahLoader: SurahQueueLoader | null = null;
  private sleepTimerId: ReturnType<typeof setTimeout> | null = null;
  private lastSaveTime = 0;
  private generationId = 0; // Prevents stale callbacks & duplicate playback
  private advancingSurahLock = false;
  /** Non-null while waiting for an explicit initial startSeekSec to land on the media element */
  private pendingStartSeekSec: number | null = null;
  private pendingSeekTimer: ReturnType<typeof setTimeout> | null = null;

  private state: AudioPlayerSnapshot = {
    track: null,
    queue: [],
    queueIndex: -1,
    isPlaying: false,
    isLoading: false,
    isBuffering: false,
    isAdvancingSurah: false,
    currentTime: 0,
    duration: 0,
    playbackRate: 1,
    repeatMode: 'off',
    repeat: false,
    autoScroll: true,
    autoNext: true,
    autoNextSurah: true,
    sleepTimerMinutes: null,
    preferredTtsVoiceUri: null,
    error: null,
    notice: null,
  };

  private emit() {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => {
      this.listeners.delete(fn);
    };
  }

  onQueueEnded(cb: QueueEndedCallback): () => void {
    this.queueEndedHandlers.add(cb);
    return () => {
      this.queueEndedHandlers.delete(cb);
    };
  }

  onSurahAutoAdvanced(cb: SurahAdvanceCallback): () => void {
    this.surahAdvanceHandlers.add(cb);
    return () => {
      this.surahAdvanceHandlers.delete(cb);
    };
  }

  setSurahLoader(loader: SurahQueueLoader | null): void {
    this.surahLoader = loader;
  }

  getMediaElement(): HTMLAudioElement | null {
    return this.audio;
  }

  /**
   * True while an explicit user play/seek anchor (e.g. start at Al-Baqarah 2:6 / 87.4s)
   * is still waiting for metadata/seeked on the media element. Prevents sync loops
   * from misreading currentTime=0 as Ayah 2:1 and jumping the reader back!
   */
  isSeekPending(): boolean {
    return this.pendingStartSeekSec !== null;
  }

  getPendingSeekSec(): number | null {
    return this.pendingStartSeekSec;
  }

  private clearPendingSeek() {
    this.pendingStartSeekSec = null;
    if (this.pendingSeekTimer) {
      clearTimeout(this.pendingSeekTimer);
      this.pendingSeekTimer = null;
    }
  }

  private setPendingSeek(targetSec: number) {
    this.clearPendingSeek();
    this.pendingStartSeekSec = targetSec;
    // Safety release so UI can never lock forever if a stream lacks range headers
    this.pendingSeekTimer = setTimeout(() => {
      this.pendingStartSeekSec = null;
      this.pendingSeekTimer = null;
    }, 6500);
  }

  private clearTtsTimers() {
    if (this.ttsSpeakTimer) {
      clearTimeout(this.ttsSpeakTimer);
      this.ttsSpeakTimer = null;
    }
  }

  private stopTts() {
    this.clearTtsTimers();
    this.activeUtterance = null;
    if (isTtsSupported()) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
  }

  private syncMediaSession(track: AudioTrack | null) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      if (!track) {
        navigator.mediaSession.metadata = null;
        return;
      }
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.subtitle,
        album: 'Prayer Clock – Salah Companion',
      });
      navigator.mediaSession.setActionHandler('play', () => this.resume());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
      navigator.mediaSession.setActionHandler('stop', () => this.stop());
    } catch {
      // ignore unsupported MediaSession actions
    }
  }

  private preloadNextSegment() {
    if (typeof Audio === 'undefined') return;
    const nextIdx = this.state.queueIndex + 1;
    const nextTrack = this.state.queue[nextIdx];
    if (!nextTrack || nextTrack.kind === 'tts_reading') return;
    if (!this.preloader) {
      this.preloader = new Audio();
      this.preloader.preload = 'auto';
      this.preloader.muted = true;
    }
    if (this.preloader.src !== nextTrack.url) {
      this.preloader.src = nextTrack.url;
    }
  }

  private ensureAudioElement(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'auto';

      const syncDuration = () => {
        if (!this.audio || !this.state.track || this.state.track.kind === 'tts_reading') return;
        const d = Number.isFinite(this.audio.duration) && this.audio.duration > 0 ? this.audio.duration : 0;
        if (d !== this.state.duration) {
          this.state.duration = d;
          this.emit();
        }
      };

      this.audio.addEventListener('loadedmetadata', syncDuration);
      this.audio.addEventListener('durationchange', syncDuration);

      this.audio.addEventListener('seeked', () => {
        if (!this.audio || !this.state.track || this.state.track.kind === 'tts_reading') return;
        if (
          this.pendingStartSeekSec !== null &&
          Math.abs(this.audio.currentTime - this.pendingStartSeekSec) <= 2.5
        ) {
          this.clearPendingSeek();
        }
        if (this.pendingStartSeekSec === null) {
          this.state.currentTime = this.audio.currentTime || 0;
        }
        this.state.duration =
          Number.isFinite(this.audio.duration) && this.audio.duration > 0
            ? this.audio.duration
            : this.state.duration;
        this.emit();
      });

      this.audio.addEventListener('loadstart', () => {
        if (!this.state.track || this.state.track.kind === 'tts_reading') return;
        this.state.isLoading = true;
        this.state.error = null;
        this.emit();
      });

      this.audio.addEventListener('waiting', () => {
        if (!this.state.track || this.state.track.kind === 'tts_reading') return;
        this.state.isBuffering = true;
        this.emit();
      });

      this.audio.addEventListener('playing', () => {
        if (!this.state.track || this.state.track.kind === 'tts_reading') {
          this.audio?.pause();
          return;
        }
        if (this.pendingStartSeekSec !== null && this.audio) {
          if (Math.abs(this.audio.currentTime - this.pendingStartSeekSec) <= 2.5) {
            this.clearPendingSeek();
          } else {
            try {
              this.audio.currentTime = this.pendingStartSeekSec;
            } catch {
              // ignore until seek settles
            }
          }
        }
        this.state.isBuffering = false;
        this.state.isLoading = false;
        this.state.isPlaying = true;
        this.state.error = null;
        this.emit();
      });

      this.audio.addEventListener('canplay', () => {
        if (!this.state.track || this.state.track.kind === 'tts_reading') return;
        this.state.isLoading = false;
        this.state.isBuffering = false;
        this.emit();
      });

      this.audio.addEventListener('pause', () => {
        if (!this.audio || !this.state.track || this.state.track.kind === 'tts_reading') return;
        if (this.audio.ended || this.state.isLoading || this.state.isAdvancingSurah) return;
        if (this.state.isPlaying) {
          this.state.isPlaying = false;
          this.emit();
        }
      });

      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio || !this.state.track || this.state.track.kind === 'tts_reading') return;
        // Do not overwrite user's explicit anchor position with 0:00 while initial seek is landing
        if (this.pendingStartSeekSec !== null) {
          if (Math.abs(this.audio.currentTime - this.pendingStartSeekSec) <= 2.5) {
            this.clearPendingSeek();
          } else {
            return;
          }
        }
        this.state.currentTime = this.audio.currentTime || 0;
        this.state.duration =
          Number.isFinite(this.audio.duration) && this.audio.duration > 0
            ? this.audio.duration
            : this.state.duration;
        const now = Date.now();
        if (now - this.lastSaveTime > 2000) {
          this.lastSaveTime = now;
          saveAudioPosition({
            trackId: this.state.track.id,
            currentTimeSec: this.state.currentTime,
            updatedAt: now,
          }).catch(() => {});
        }
        this.emit();
      });

      this.audio.addEventListener('ended', () => {
        if (!this.state.track) return;
        this.handleTrackEnded(this.generationId);
      });

      this.audio.addEventListener('error', () => {
        if (!this.state.track || this.state.track.kind === 'tts_reading') return;
        this.clearPendingSeek();
        this.state.isLoading = false;
        this.state.isBuffering = false;
        this.state.isPlaying = false;
        this.state.error = 'AUDIO_LOAD_FAILED';
        this.emit();
      });
    }
    return this.audio;
  }

  /**
   * Called by `useRecitationSync` during continuous MP3Quran Surah playback
   * whenever the authoritative millisecond `ayah-timings` boundary crosses to a new Ayah.
   */
  updateActiveAyahFromTiming(sura: number, aya: number, surahLabel?: string): void {
    const t = this.state.track;
    if (!t || !t.isContinuousSurah || t.sura !== sura || t.aya === aya) return;
    // Never overwrite user's explicit anchor ayah while initial seek is still landing!
    if (this.pendingStartSeekSec !== null) return;
    const sMeta = getSurahMeta(sura);
    const label = surahLabel || sMeta?.nameEn || `Surah ${sura}`;
    const updated: AudioTrack = {
      ...t,
      aya,
      title: `${label} — ${sura}:${aya}`,
    };
    this.state.track = updated;
    persistLastListening(updated);
    this.syncMediaSession(updated);
    this.emit();
  }

  private async advanceToSurah(targetSurah: number, gen: number, startFromEnd = false): Promise<boolean> {
    if (!this.surahLoader || this.advancingSurahLock) return false;
    if (targetSurah < 1 || targetSurah > 114) return false;

    this.advancingSurahLock = true;
    this.state.isAdvancingSurah = true;
    this.state.isLoading = true;
    this.emit();

    try {
      const nextPayload = await this.surahLoader(targetSurah, { startFromEnd });
      if (gen !== this.generationId) return false;
      if (!nextPayload || nextPayload.tracks.length === 0) return false;

      const idx =
        typeof nextPayload.startIndex === 'number'
          ? Math.max(0, Math.min(nextPayload.startIndex, nextPayload.tracks.length - 1))
          : 0;

      this.state.queue = nextPayload.tracks;
      this.state.queueIndex = idx;
      this.state.notice = nextPayload.notice || null;
      this.state.isAdvancingSurah = false;

      this.surahAdvanceHandlers.forEach((cb) => cb(targetSurah));
      await this.startCurrentTrack(nextPayload.tracks[idx], gen, true);
      return true;
    } catch {
      if (gen === this.generationId) {
        this.state.isAdvancingSurah = false;
        this.state.isLoading = false;
        this.state.isPlaying = false;
        this.state.error = 'AUDIO_LOAD_FAILED';
        this.emit();
      }
      return false;
    } finally {
      this.advancingSurahLock = false;
      if (this.state.isAdvancingSurah) {
        this.state.isAdvancingSurah = false;
        this.emit();
      }
    }
  }

  private handleTrackEnded(gen: number) {
    if (gen !== this.generationId) return;

    // Repeat single Ayah (only applies to per-Ayah tracks; continuous tracks are handled by timing loop)
    if (this.state.repeatMode === 'ayah' && !this.state.track?.isContinuousSurah) {
      if (this.state.track) {
        this.startCurrentTrack(this.state.track, gen, true);
      }
      return;
    }

    const nextIdx = this.state.queueIndex + 1;
    if (this.state.autoNext && nextIdx < this.state.queue.length) {
      this.state.queueIndex = nextIdx;
      const nextTrack = this.state.queue[nextIdx];
      this.state.track = nextTrack;
      this.startCurrentTrack(nextTrack, gen, true);
      return;
    }

    // Continuous Next Surah transition (e.g., 1:7 -> 2:1, 8 -> 9, 113 -> 114)
    const finishedTrack = this.state.track;
    if (
      finishedTrack &&
      finishedTrack.sura &&
      !finishedTrack.hadithId &&
      this.state.autoNextSurah &&
      this.surahLoader
    ) {
      if (finishedTrack.sura < 114) {
        void this.advanceToSurah(finishedTrack.sura + 1, gen, false);
        return;
      }
      // End of Surah 114: wrap ONLY when Repeat All is explicitly enabled
      if (this.state.repeatMode === 'queue') {
        void this.advanceToSurah(1, gen, false);
        return;
      }
    }

    if (this.state.repeatMode === 'queue' && this.state.queue.length > 0 && !finishedTrack?.sura) {
      this.state.queueIndex = 0;
      const firstTrack = this.state.queue[0];
      this.state.track = firstTrack;
      this.startCurrentTrack(firstTrack, gen, true);
      return;
    }

    this.state.isPlaying = false;
    this.state.isLoading = false;
    this.state.isBuffering = false;
    this.emit();
    if (finishedTrack) {
      this.queueEndedHandlers.forEach((cb) => cb(finishedTrack));
    }
  }

  private async speakChunks(
    chunks: string[],
    chunkIndex: number,
    track: AudioTrack,
    voice: SpeechSynthesisVoice,
    gen: number
  ): Promise<void> {
    if (gen !== this.generationId) return;
    if (chunkIndex >= chunks.length) {
      this.activeUtterance = null;
      this.handleTrackEnded(gen);
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
    utter.voice = voice;
    utter.lang = voice.lang;
    utter.rate = this.state.playbackRate;
    this.activeUtterance = utter;

    utter.onstart = () => {
      if (gen !== this.generationId) return;
      this.state.isPlaying = true;
      this.state.isLoading = false;
      this.state.isBuffering = false;
      this.state.error = null;
      this.emit();
    };

    utter.onend = () => {
      if (gen !== this.generationId) return;
      if (chunkIndex + 1 < chunks.length) {
        void this.speakChunks(chunks, chunkIndex + 1, track, voice, gen);
      } else {
        this.activeUtterance = null;
        this.handleTrackEnded(gen);
      }
    };

    utter.onerror = (ev) => {
      if (gen !== this.generationId) return;
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      this.activeUtterance = null;
      this.state.isPlaying = false;
      this.state.isLoading = false;
      this.state.error = ev.error === 'not-allowed' ? 'AUTOPLAY_BLOCKED' : 'TTS_FAILED';
      this.emit();
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      if (gen !== this.generationId) return;
      this.activeUtterance = null;
      this.state.isLoading = false;
      this.state.isPlaying = false;
      this.state.error = 'TTS_FAILED';
      this.emit();
    }
  }

  private async startCurrentTrack(track: AudioTrack, gen: number, fromStart: boolean): Promise<void> {
    this.stopTts();
    if (this.audio) {
      this.audio.pause();
    }

    this.state.track = track;
    this.state.error = null;
    this.state.currentTime = track.startSeekSec || 0;
    this.state.duration = 0;
    this.state.isPlaying = false; // Never show Playing until actually started!
    this.state.isLoading = true;
    this.state.isBuffering = false;
    this.syncMediaSession(track);
    persistLastListening(track);
    this.emit();

    if (track.kind === 'tts_reading') {
      if (!isTtsSupported()) {
        if (gen !== this.generationId) return;
        this.state.isLoading = false;
        this.state.error = 'TTS_UNSUPPORTED';
        this.emit();
        return;
      }

      // Wait for async browser voice catalog so getVoices() isn't empty
      await waitForTtsVoices(1500);
      if (gen !== this.generationId) return;

      const voice = findBestTtsVoice(track.language, this.state.preferredTtsVoiceUri);
      if (!voice) {
        // Strictly refuse to read Bengali/Hindi/Urdu using an English voice!
        this.state.isLoading = false;
        this.state.isPlaying = false;
        this.state.error = 'TTS_VOICE_MISSING';
        this.emit();
        return;
      }

      const chunks = chunkSpeechText(track.url);
      if (chunks.length === 0) {
        this.handleTrackEnded(gen);
        return;
      }

      // Tiny settle prevents Chrome from dropping utterances queued immediately after cancel()
      this.ttsSpeakTimer = setTimeout(() => {
        this.ttsSpeakTimer = null;
        void this.speakChunks(chunks, 0, track, voice, gen);
      }, 25);
      return;
    }

    const audio = this.ensureAudioElement();
    const isSameSrc = audio.src === track.url;
    const explicitSeek =
      typeof track.startSeekSec === 'number' && Number.isFinite(track.startSeekSec) && track.startSeekSec > 0
        ? track.startSeekSec
        : null;

    if (explicitSeek !== null) {
      this.setPendingSeek(explicitSeek);
    } else {
      this.clearPendingSeek();
    }

    if (!isSameSrc) {
      audio.src = track.url;
      // Trigger metadata fetch cleanly so seeking to explicitSeek succeeds before first audible frame
      if (explicitSeek !== null && typeof audio.load === 'function') {
        audio.load();
      }
    }
    audio.playbackRate = this.state.playbackRate;

    // Wait briefly for HAVE_METADATA before seeking to a mid-Surah ayah (fixes 2:6 -> 2:1 jump!)
    const ensureMetadataReady = async () => {
      if (audio.readyState >= 1) return true;
      return await new Promise<boolean>((resolve) => {
        let done = false;
        const finish = (ok: boolean) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          audio.removeEventListener('loadedmetadata', onMeta);
          audio.removeEventListener('error', onErr);
          resolve(ok);
        };
        const onMeta = () => finish(true);
        const onErr = () => finish(false);
        const timer = setTimeout(() => finish(audio.readyState >= 1), 6500);
        audio.addEventListener('loadedmetadata', onMeta, { once: true });
        audio.addEventListener('error', onErr, { once: true });
      });
    };

    if (explicitSeek !== null) {
      const metaOk = await ensureMetadataReady();
      if (gen !== this.generationId) {
        audio.pause();
        return;
      }
      if (metaOk && Number.isFinite(audio.duration) && audio.duration > 0) {
        this.state.duration = audio.duration;
      }
      try {
        audio.currentTime = Math.min(
          explicitSeek,
          Number.isFinite(audio.duration) && audio.duration > 0 ? Math.max(0, audio.duration - 0.5) : explicitSeek
        );
        this.state.currentTime = explicitSeek;
      } catch {
        // Retry once play begins
      }
    } else if (fromStart) {
      try {
        audio.currentTime = 0;
      } catch {
        // ignore before metadata
      }
    } else {
      const resumeSec = await getAudioPosition(track.id);
      if (gen !== this.generationId) return;
      if (resumeSec > 1 && resumeSec < 12000) {
        try {
          audio.currentTime = resumeSec;
        } catch {
          // ignore if metadata not yet loaded
        }
      }
    }

    try {
      await audio.play();
      if (gen !== this.generationId) {
        audio.pause();
        return;
      }
      if (explicitSeek !== null && Math.abs(audio.currentTime - explicitSeek) > 2.5) {
        try {
          audio.currentTime = explicitSeek;
        } catch {
          // pendingSeekTimer will clear once seeked or timed out
        }
      } else if (explicitSeek !== null) {
        this.clearPendingSeek();
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        this.state.duration = audio.duration;
      }
      this.state.isPlaying = true;
      this.state.isLoading = false;
      this.state.isBuffering = false;
      this.preloadNextSegment();
      this.emit();
    } catch (err: unknown) {
      if (gen !== this.generationId) return;
      this.clearPendingSeek();
      this.state.isPlaying = false;
      this.state.isLoading = false;
      this.state.isBuffering = false;
      const errName = (err as { name?: string })?.name;
      this.state.error = errName === 'NotAllowedError' ? 'AUTOPLAY_BLOCKED' : 'AUDIO_LOAD_FAILED';
      this.emit();
    }
  }

  /**
   * Tests a device speech voice cleanly from Settings.
   */
  async testVoice(
    lang: string,
    sampleText: string,
    preferredVoiceUri?: string | null
  ): Promise<'started' | 'unsupported' | 'voice_missing' | 'failed'> {
    if (!isTtsSupported()) return 'unsupported';
    await waitForTtsVoices(1500);
    const voice = findBestTtsVoice(lang, preferredVoiceUri);
    if (!voice) return 'voice_missing';
    this.stopTts();
    try {
      const utter = new SpeechSynthesisUtterance(sampleText);
      utter.voice = voice;
      utter.lang = voice.lang;
      utter.rate = this.state.playbackRate;
      this.activeUtterance = utter;
      utter.onend = () => {
        if (this.activeUtterance === utter) this.activeUtterance = null;
      };
      window.speechSynthesis.speak(utter);
      return 'started';
    } catch {
      return 'failed';
    }
  }

  async playTrack(track: AudioTrack, notice?: string): Promise<void> {
    await this.playQueue([track], 0, { notice });
  }

  async playQueue(
    tracks: AudioTrack[],
    startIndex = 0,
    options?: { notice?: string; autoScroll?: boolean; autoNext?: boolean; autoNextSurah?: boolean }
  ): Promise<void> {
    if (!tracks || tracks.length === 0) return;
    const safeIndex = Math.max(0, Math.min(startIndex, tracks.length - 1));
    const gen = ++this.generationId;

    this.state.queue = tracks;
    this.state.queueIndex = safeIndex;
    this.state.notice = options?.notice || null;
    if (typeof options?.autoScroll === 'boolean') this.state.autoScroll = options.autoScroll;
    if (typeof options?.autoNext === 'boolean') this.state.autoNext = options.autoNext;
    if (typeof options?.autoNextSurah === 'boolean') this.state.autoNextSurah = options.autoNextSurah;

    await this.startCurrentTrack(tracks[safeIndex], gen, true);
  }

  pause(): void {
    if (!this.state.track) return;
    if (this.state.track.kind === 'tts_reading') {
      if (isTtsSupported()) {
        try {
          if (window.speechSynthesis.pause) window.speechSynthesis.pause();
          else window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      this.state.isPlaying = false;
      this.emit();
      return;
    }
    if (this.audio) {
      this.audio.pause();
    }
    this.state.isPlaying = false;
    this.emit();
  }

  resume(): void {
    if (!this.state.track) return;
    if (this.state.track.kind === 'tts_reading') {
      if (isTtsSupported() && window.speechSynthesis.paused) {
        try {
          window.speechSynthesis.resume();
          this.state.isPlaying = true;
          this.state.error = null;
          this.emit();
          return;
        } catch {
          // fallback below
        }
      }
      const gen = ++this.generationId;
      void this.startCurrentTrack(this.state.track, gen, true);
      return;
    }
    if (!this.audio) {
      const gen = ++this.generationId;
      void this.startCurrentTrack(this.state.track, gen, true);
      return;
    }
    this.audio
      .play()
      .then(() => {
        this.state.isPlaying = true;
        this.state.error = null;
        this.emit();
      })
      .catch((err: unknown) => {
        const errName = (err as { name?: string })?.name;
        this.state.error = errName === 'NotAllowedError' ? 'AUTOPLAY_BLOCKED' : 'AUDIO_LOAD_FAILED';
        this.emit();
      });
  }

  togglePlayPause(): void {
    if (!this.state.track) return;
    if (this.state.isPlaying) {
      this.pause();
    } else {
      this.resume();
    }
  }

  async prev(): Promise<void> {
    if (this.state.queue.length === 0) return;
    if (this.state.queueIndex > 0) {
      const prevIdx = this.state.queueIndex - 1;
      const gen = ++this.generationId;
      this.state.queueIndex = prevIdx;
      await this.startCurrentTrack(this.state.queue[prevIdx], gen, true);
      return;
    }
    // Cross to previous Surah when at beginning of current Surah
    const currSura = this.state.track?.sura;
    if (currSura && currSura > 1 && this.surahLoader) {
      const gen = ++this.generationId;
      await this.advanceToSurah(currSura - 1, gen, true);
    }
  }

  async next(): Promise<void> {
    if (this.state.queue.length === 0) return;
    const nextIdx = this.state.queueIndex + 1;
    if (nextIdx < this.state.queue.length) {
      const gen = ++this.generationId;
      this.state.queueIndex = nextIdx;
      await this.startCurrentTrack(this.state.queue[nextIdx], gen, true);
      return;
    }
    // Cross to next Surah when on last Ayah of current Surah
    const currSura = this.state.track?.sura;
    if (currSura && currSura < 114 && this.surahLoader) {
      const gen = ++this.generationId;
      await this.advanceToSurah(currSura + 1, gen, false);
    }
  }

  async retryCurrent(): Promise<void> {
    if (!this.state.track) return;
    const gen = ++this.generationId;
    await this.startCurrentTrack(this.state.track, gen, true);
  }

  seek(seconds: number): void {
    if (!this.audio || !Number.isFinite(seconds)) return;
    const maxDur =
      Number.isFinite(this.audio.duration) && this.audio.duration > 0
        ? this.audio.duration
        : this.state.duration || seconds;
    const clamped = Math.max(0, Math.min(seconds, maxDur));
    this.clearPendingSeek();
    try {
      this.audio.currentTime = clamped;
    } catch {
      // ignore if stream not ready
    }
    this.state.currentTime = clamped;
    this.emit();
  }

  seekToMs(ms: number): void {
    if (!Number.isFinite(ms) || ms < 0) return;
    this.seek(ms / 1000);
  }

  setPlaybackRate(rate: number): void {
    const safe = Math.max(0.75, Math.min(1.5, rate));
    this.state.playbackRate = safe;
    if (this.audio) this.audio.playbackRate = safe;
    this.emit();
  }

  setRepeatMode(mode: AudioRepeatMode): void {
    this.state.repeatMode = mode;
    this.state.repeat = mode === 'ayah';
    this.emit();
  }

  toggleRepeat(): void {
    const order: AudioRepeatMode[] = ['off', 'ayah', 'queue'];
    const next = order[(order.indexOf(this.state.repeatMode) + 1) % order.length];
    this.setRepeatMode(next);
  }

  setAutoScroll(enabled: boolean): void {
    this.state.autoScroll = enabled;
    this.emit();
  }

  setAutoNext(enabled: boolean): void {
    this.state.autoNext = enabled;
    this.emit();
  }

  setAutoNextSurah(enabled: boolean): void {
    this.state.autoNextSurah = enabled;
    this.emit();
  }

  setPreferredTtsVoiceUri(uri: string | null): void {
    this.state.preferredTtsVoiceUri = uri;
    this.emit();
  }

  setSleepTimer(minutes: number | null): void {
    if (this.sleepTimerId) {
      clearTimeout(this.sleepTimerId);
      this.sleepTimerId = null;
    }
    this.state.sleepTimerMinutes = minutes;
    if (minutes && minutes > 0) {
      this.sleepTimerId = setTimeout(() => {
        this.stop();
        this.state.sleepTimerMinutes = null;
        this.emit();
      }, minutes * 60 * 1000);
    }
    this.emit();
  }

  stop(): void {
    this.generationId += 1;
    this.clearPendingSeek();
    this.stopTts();
    if (this.audio) {
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch {
        // ignore
      }
    }
    this.state.isPlaying = false;
    this.state.isLoading = false;
    this.state.isBuffering = false;
    this.state.isAdvancingSurah = false;
    this.state.currentTime = 0;
    this.state.error = null;
    this.emit();
  }

  close(): void {
    this.stop();
    this.setSleepTimer(null);
    if (this.audio) {
      try {
        this.audio.removeAttribute('src');
        this.audio.load();
      } catch {
        // ignore
      }
    }
    if (this.preloader) {
      try {
        this.preloader.removeAttribute('src');
        this.preloader.load();
      } catch {
        // ignore
      }
    }
    this.state.track = null;
    this.state.queue = [];
    this.state.queueIndex = -1;
    this.state.duration = 0;
    this.state.notice = null;
    this.syncMediaSession(null);
    this.emit();
  }
}

export const audioPlayer = new SingleAudioController();

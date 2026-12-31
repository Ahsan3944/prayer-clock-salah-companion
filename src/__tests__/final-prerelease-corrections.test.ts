import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { audioPlayer, formatPlaybackTime } from '../services/audio/audio-player';
import {
  findActiveWordTiming,
  parseWordTimingRows,
} from '../services/audio/recitation-timing-service';
import {
  indexArabicAyahText,
  resolveHighlightTarget,
} from '../services/audio/quran-alignment-service';
import { DUA_CATEGORIES, DUA_CATEGORY_SECTIONS } from '../data/dua-categories';
import { DUA_LIBRARY } from '../data/dua-library';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { ADHAN_IQAMAH_AUDIO_TRACKS } from '../data/adhan-iqamah-data';

const ROOT_DIR = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

describe('Final Pre-Release Corrections — Audio, Noor Highlight & Responsive UI', () => {
  afterEach(() => {
    audioPlayer.close();
  });

  describe('1. formatPlaybackTime (mm:ss, h:mm:ss & placeholder)', () => {
    it('formats seconds accurately including multi-hour Surahs like Al-Baqarah', () => {
      expect(formatPlaybackTime(0)).toBe('0:00');
      expect(formatPlaybackTime(9)).toBe('0:09');
      expect(formatPlaybackTime(65)).toBe('1:05');
      expect(formatPlaybackTime(3599)).toBe('59:59');
      expect(formatPlaybackTime(3600)).toBe('1:00:00');
      // Husary Al-Baqarah duration_ms = 11957000 -> 11957s = 3:19:17
      expect(formatPlaybackTime(11957)).toBe('3:19:17');
    });

    it('returns --:-- placeholder for unknown/NaN/0 totals and 0:00 for elapsed', () => {
      expect(formatPlaybackTime(0, true)).toBe('--:--');
      expect(formatPlaybackTime(NaN, true)).toBe('--:--');
      expect(formatPlaybackTime(-5, true)).toBe('--:--');
      expect(formatPlaybackTime(Infinity, true)).toBe('--:--');
      expect(formatPlaybackTime(NaN, false)).toBe('0:00');
      expect(formatPlaybackTime(-3, false)).toBe('0:00');
    });
  });

  describe('2. Authoritative audio anchor & Stop/Close cleanup', () => {
    it('guards updateActiveAyahFromTiming while pendingStartSeekSec is set', () => {
      const internal = audioPlayer as unknown as {
        state: { track: { id: string; sura: number; aya: number } | null; isPlaying: boolean; duration: number };
        setPendingSeek: (sec: number) => void;
      };
      internal.state.track = { id: 'surah_2_husary', sura: 2, aya: 6 };
      internal.state.isPlaying = true;
      internal.state.duration = 11957;

      internal.setPendingSeek(87.4);
      expect(audioPlayer.isSeekPending()).toBe(true);
      expect(audioPlayer.getPendingSeekSec()).toBe(87.4);

      // Simulate stale timeupdate reporting 0:00 -> Ayah 2:1 before seek lands
      audioPlayer.updateActiveAyahFromTiming(2, 1);
      expect(internal.state.track?.aya).toBe(6);

      // After seek clears, updates apply normally
      audioPlayer.close();
      expect(audioPlayer.isSeekPending()).toBe(false);
      expect(audioPlayer.getPendingSeekSec()).toBeNull();
    });

    it('clears track, duration, playing state, and pending seek on close()', () => {
      const internal = audioPlayer as unknown as {
        state: {
          track: { id: string; sura: number; aya: number } | null;
          isPlaying: boolean;
          currentTime: number;
          duration: number;
        };
        setPendingSeek: (sec: number) => void;
      };
      internal.state.track = { id: 'surah_2_husary', sura: 2, aya: 6 };
      internal.state.isPlaying = true;
      internal.state.currentTime = 88.2;
      internal.state.duration = 11957;
      internal.setPendingSeek(87.4);

      let latestSnap = null as { track: unknown; isPlaying: boolean; duration: number; currentTime: number } | null;
      const unsub = audioPlayer.subscribe((s) => {
        latestSnap = s;
      });
      audioPlayer.close();
      unsub();

      expect(latestSnap).not.toBeNull();
      expect(latestSnap!.track).toBeNull();
      expect(latestSnap!.isPlaying).toBe(false);
      expect(latestSnap!.duration).toBe(0);
      expect(latestSnap!.currentTime).toBe(0);
      expect(audioPlayer.isSeekPending()).toBe(false);
    });

    it('guards against stale src/seek race and unmounts media cleanly in audio-player.ts', () => {
      const audioSrc = readFile('src/services/audio/audio-player.ts');
      expect(audioSrc).toContain('loadedmetadata');
      expect(audioSrc).toContain('durationchange');
      expect(audioSrc).toContain('removeAttribute(\'src\')');
      expect(audioSrc).toContain('if (this.pendingStartSeekSec !== null) return;');
      expect(audioSrc).toContain('if (!this.state.track)');
    });
  });

  describe('3. MP3Quran v4 word timings — reject estimated entries & match repeated words', () => {
    it('filters out provider-marked estimated word pairs and ayah-level estimates', () => {
      // Sample modeled on MP3Quran v4 word-timings schema for Al-Baqarah 2:6
      const rows = [
        [6, 1, 87400, 88250, 1],
        [6, 2, 88250, 89100, 1],
        [6, 3, 89100, 90000, 1],
        [6, 4, 90000, 90950, 1],
        [6, 5, 90950, 91800, 1], // repeated token with occurrence 1
        [6, 6, 91800, 92600, 2], // marked estimated pair below
        [7, 1, 105000, 106000, 1], // marked estimated ayah below
      ];
      const estimated = [[6, 6], 7];
      const parsed = parseWordTimingRows(rows, estimated);

      expect(parsed.length).toBe(5);
      expect(parsed.some((w) => w.ayah === 6 && w.wordPosition === 6)).toBe(false);
      expect(parsed.some((w) => w.ayah === 7)).toBe(false);
      expect(findActiveWordTiming(parsed, 91200, 6)?.wordPosition).toBe(5);
      expect(findActiveWordTiming(parsed, 92100, 6)).toBeNull();
    });

    it('matches repeated words by exact 1-based wordPosition and occurrence metadata', () => {
      const rows = [
        [6, 4, 90000, 90950, 1],
        [6, 9, 96200, 97150, 2],
      ];
      const parsed = parseWordTimingRows(rows, []);
      expect(parsed[0].wordPosition).toBe(4);
      expect(parsed[0].occurrence).toBe(1);
      expect(parsed[1].wordPosition).toBe(9);
      expect(parsed[1].occurrence).toBe(2);
      expect(findActiveWordTiming(parsed, 96500, 6)?.wordPosition).toBe(9);
    });
  });

  describe('4. QuranPaperReader stable dock, word highlight & MiniAudioPlayer scrubber', () => {
    const reader = readFile('src/components/quran/QuranPaperReader.tsx');
    const highlight = readFile('src/components/quran/PaperWordHighlight.tsx');
    const mini = readFile('src/components/audio/MiniAudioPlayer.tsx');
    const syncHook = readFile('src/hooks/useRecitationSync.ts');

    it('reserves a constant h-[72px] bottom dock to prevent 122->136 repagination jumps', () => {
      expect(reader).toContain('h-[72px]');
      expect(reader).toContain("highlightLevel = 'letter'");
      expect(reader).toContain('audioPlayer.isSeekPending()');
      expect(reader).toContain('audioPlayer.close()');
      expect(reader).toContain('formatPlaybackTime');
      expect(reader).toContain('type="range"');
    });

    it('guards useRecitationSync while seek is pending and never fabricates word guesses', () => {
      expect(syncHook).toContain('audioPlayer.isSeekPending()');
      expect(syncHook).toContain('doesRecordingMatchTimingMeta(track.url, meta)');
      expect(syncHook).toContain('lastWordHoldRef');
    });

    it('renders warm ivory-gold dual-side feathered Noor highlight anchored to physical (0,0) origin', () => {
      const glow = readFile('src/components/quran/RecitationGlowOverlay.tsx');
      for (const comp of [highlight, glow]) {
        expect(comp).toContain('anchorRef');
        expect(comp).toContain('mergeLineRects');
        expect(comp).toContain('linear-gradient(90deg, transparent 0%');
        expect(comp).toContain('motion-reduce:transition-none');
        expect(comp).toContain('duration-150');
        expect(comp).toContain('z-[1]');
        expect(comp).not.toContain('bg-emerald-500');
        expect(comp).not.toContain('animate-bounce');
        expect(comp).not.toContain('animate-ping');
      }
      expect(highlight).toContain('fonts?.ready');
      expect(highlight).toContain('visualViewport');
    });

    it('aligns dagger-alef Quranic words accurately and strictly rejects mismatched letter counts', () => {
      const arRahman = 'ٱلرَّحۡمَٰنِ';
      const tokens = indexArabicAyahText(arRahman);
      expect(tokens).toHaveLength(1);
      expect(tokens[0].letters.length).toBe(6);
      expect(tokens[0].extendedLetters?.length).toBe(7);

      // MP3Quran v4 counts 7 letters on ٱلرَّحۡمَٰنِ: index 7 = final Nun (نِ)
      const matched = resolveHighlightTarget({
        requestedLevel: 'letter',
        ayah: 1,
        tokens,
        activeWord: { ayah: 1, wordPosition: 1, startMs: 0, endMs: 1000, occurrence: 1 },
        activeLetterGroup: {
          ayah: 1,
          wordPosition: 1,
          letterIndices: [7],
          startMs: 800,
          endMs: 1000,
          minConfidence: 1,
          hasNullConfidence: false,
        },
        maxWordTimingCount: 1,
        maxLetterIndexInWord: 7,
      });
      expect(matched.effectiveLevel).toBe('letter');
      expect(arRahman.slice(matched.letterRange!.start, matched.letterRange!.end)).toBe('نِ');

      // Ambiguous/mismatched count (e.g. 5 vs 6/7) must safely fall back to Word highlight
      const mismatched = resolveHighlightTarget({
        requestedLevel: 'letter',
        ayah: 1,
        tokens,
        activeWord: { ayah: 1, wordPosition: 1, startMs: 0, endMs: 1000, occurrence: 1 },
        activeLetterGroup: {
          ayah: 1,
          wordPosition: 1,
          letterIndices: [3],
          startMs: 300,
          endMs: 500,
          minConfidence: 1,
          hasNullConfidence: false,
        },
        maxWordTimingCount: 1,
        maxLetterIndexInWord: 5,
      });
      expect(mismatched.effectiveLevel).toBe('word');
      expect(mismatched.letterRange).toBeNull();
    });

    it('uses shared formatPlaybackTime and accessible range scrubber in MiniAudioPlayer', () => {
      expect(mini).toContain('formatPlaybackTime');
      expect(mini).toContain('type="range"');
      expect(mini).not.toContain('function formatSecs');
    });
  });

  describe('5. Responsive Desktop & Mobile Layouts with 100% Feature Parity', () => {
    it('uses balanced top-aligned desktop Home and sticky left rail in Settings', () => {
      const home = readFile('src/components/home/HomeView.tsx');
      expect(home).toContain('lg:grid-cols-12');
      expect(home).toContain('justify-between');
      expect(home).not.toMatch(/lg:col-span-5[^>]*justify-end/);

      const settings = readFile('src/components/settings/SettingsView.tsx');
      expect(settings).toContain('lg:grid-cols-[240px_1fr]');
      expect(settings).toContain('lg:hidden');
    });

    it('groups Dua into 5 parent drill-in cards / desktop rail preserving all 17 categories & 55 duas', () => {
      expect(DUA_CATEGORY_SECTIONS.length).toBe(5);
      expect(DUA_CATEGORIES.length).toBe(17);
      expect(DUA_LIBRARY.length).toBe(55);

      const grid = readFile('src/components/dua-amal/DuaCategoryGrid.tsx');
      expect(grid).toContain('onSelectRoutine');
      expect(grid).toContain('onStartPostSalah');
      expect(grid).toContain('viewToggleSlot');
      expect(grid).toContain('lg:grid-cols-[260px_1fr]');

      const view = readFile('src/components/dua-amal/DuaAmalView.tsx');
      expect(view).toContain('-mx-3 sm:-mx-5');
      expect(view).toContain('handleStartPostSalah');
    });

    it('groups Learn into 3 parent drill-in cards / desktop rail preserving 7 topics, 16 lessons & Adhan audio', () => {
      expect(LEARN_LESSONS.length).toBe(16);
      expect(ADHAN_IQAMAH_AUDIO_TRACKS.length).toBe(4);

      const learn = readFile('src/components/dua-amal/LearnTab.tsx');
      expect(learn).toContain('LEARN_TOPIC_GROUPS');
      expect(learn).toContain('worship_purity');
      expect(learn).toContain('<AdhanIqamahCard />');
      expect(learn).toContain('lg:grid-cols-[260px_1fr]');

      const adhan = readFile('src/components/dua-amal/AdhanIqamahCard.tsx');
      expect(adhan).toContain("el.removeAttribute('src')");
    });

    it('aligns TopHeader and HadithView horizontal padding with App main container', () => {
      const app = readFile('src/App.tsx');
      const header = readFile('src/components/navigation/TopHeader.tsx');
      const hadith = readFile('src/components/hadith/HadithView.tsx');

      expect(app).toContain('max-w-6xl');
      expect(app).toContain('sm:px-5');
      expect(header).toContain('sm:px-5');
      expect(hadith).toContain('-mx-3 sm:-mx-5 px-3 sm:px-5');
    });

    it('retains the ~2s branded launch splash untouched', () => {
      expect(readFile('src/main.tsx')).toContain('FRESH_LAUNCH_INTRO_MS = 2000');
      expect(readFile('index.html')).toContain('id="app-splash"');
    });
  });
});

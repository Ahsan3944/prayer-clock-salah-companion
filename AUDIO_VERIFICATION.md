# Audio & Recitation Synchronization Verification

**Updated**: 2026-12-28 (Independent Pre-Release Reverification)

## Live Provider Probes
| Provider | Endpoint / Sample | Result | Sync Capability |
|---|---|---|---|
| MP3Quran v4 (`mahmoud-husary/r1`) | `https://api.mp3quran.net/v4/recitations/mahmoud-husary/r1/surahs/1` | HTTP `200` | `ayah`, `word`, `letter`, `phoneme` (`catalogue_version: 112`) |
| MP3Quran v4 (`mishary-alafasy/r1`) | `https://api.mp3quran.net/v4/recitations/mishary-alafasy/r1/surahs/1` | HTTP `200` | `ayah`, `word`, `letter`, `phoneme` (`catalogue_version: 112`) |
| MP3Quran v4 (`muhammad-minshawi/r1`) | `https://api.mp3quran.net/v4/recitations/muhammad-minshawi/r1/surahs/1` | HTTP `200` | `ayah`, `word`, `letter`, `phoneme` (`catalogue_version: 112`) |
| EveryAyah (`Husary_128kbps`) | `https://everyayah.com/data/Husary_128kbps/001001.mp3` | HTTP `200` | Per-Ayah fallback (Ayah highlight only) |
| QuranEnc Audio | `english_rwwad`, `french_rashid` (allowlisted only) | Configured | Combined Arabic + translation recording |
| Device Voice (TTS) | Browser `window.speechSynthesis` | Browser-dependent | Translation Read Aloud only; never substitutes English for `bn`/`hi`/`ur` |

## Synchronization Integrity
- **Zero fake interpolation**: `src/services/audio/quran-alignment-service.ts` never divides duration evenly across letters/words. It validates recording URL equality (`doesRecordingMatchTimingMeta`), catalogue version, word-count match, and letter-index bounds — falling back safely `Letter → Word → Ayah → Off`.
- **Single active session**: `SingleAudioController` (`src/services/audio/audio-player.ts`) routes Quran, Hadith, and Dua TTS through one controller with `generationId` guards to prevent overlap or stale callbacks.
- **Continuous Surah playback**: `autoNextSurah` transitions across Surahs (e.g. `1:7 → 2:1`, `2:286 → 3:1`) and stops at Surah `114` unless `repeatMode === 'queue'`.
- **Reduced motion & manual scroll**: Auto-scroll respects `prefers-reduced-motion`, suspends on manual scroll away, and shows a compact Return-to-Playing button.

## Fix Applied in This Audit
- **External interruption sync (`src/services/audio/audio-player.ts`)**: Added `pause` listener on `HTMLAudioElement` so `isPlaying` immediately updates to `false` when paused externally (incoming call, Bluetooth disconnect, lock-screen media control).

## Known Open Limitation
- **Continuous track single-Ayah repeat**: `repeatMode === 'ayah'` works for per-Ayah tracks (`EveryAyah`, `QuranEnc`, `TTS`), while `useRecitationSync.ts` does not yet seek back to `startMs` on continuous MP3Quran Surah streams (`F-12`).
- **Physical device playback & TTS voices**: **IMPLEMENTED BUT NOT TESTED** on real iOS/Android hardware.

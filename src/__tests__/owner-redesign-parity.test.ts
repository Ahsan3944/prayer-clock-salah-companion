import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DUA_LIBRARY } from '../data/dua-library';
import { DUA_CATEGORIES } from '../data/dua-categories';
import { LEARN_LESSONS } from '../data/learn-lessons';
import {
  QURAN_PAPER_STRINGS,
  getSavedPaperAutoPageTurn,
} from '../services/navigation/paper-marker';
import { SEO_LANGUAGES } from '../seo/seo-config';

const ROOT_DIR = process.cwd();

describe('Final Owner Redesign — Feature Parity & Quality Guards', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const indexCss = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf-8');
  const libraryView = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/library/IslamicLibraryView.tsx'),
    'utf-8'
  );
  const settingsView = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/settings/SettingsView.tsx'),
    'utf-8'
  );
  const calendarView = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/calendar/CalendarView.tsx'),
    'utf-8'
  );
  const downloadsView = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/downloads/DownloadsView.tsx'),
    'utf-8'
  );
  const paperReader = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/quran/QuranPaperReader.tsx'),
    'utf-8'
  );
  const syncHook = fs.readFileSync(
    path.join(ROOT_DIR, 'src/hooks/useRecitationSync.ts'),
    'utf-8'
  );

  it('preserves full mandatory Islamic content counts (55 duas, 17 categories, 16 learn lessons)', () => {
    expect(DUA_LIBRARY.length).toBe(55);
    expect(DUA_CATEGORIES.length).toBe(17);
    expect(LEARN_LESSONS.length).toBe(16);
  });

  it('uses cohesive warm parchment light and deep emerald-ink dark theme tokens with zero blank opacity-0 route enter', () => {
    expect(indexHtml).toContain('#f7f5f0');
    expect(indexHtml).toContain('#08100f');
    expect(indexCss).toContain('--surface-canvas: #f7f5f0');
    expect(indexCss).toContain('--surface-canvas: #08100f');
    // Route transition starts translucent rather than 0 opacity to prevent blank flashes
    expect(indexCss).toMatch(/@keyframes pageEnter[\s\S]*opacity:\s*0\.78/);
  });

  it('removes raw API URL, HTTP 404 code, lastCheckedDate, and technical maintenance banner from normal Islamic Library UI', () => {
    expect(libraryView).not.toContain('HTTP 404');
    expect(libraryView).not.toContain('status.checkedUrl');
    expect(libraryView).not.toContain('status.lastCheckedDate');
    expect(libraryView).not.toContain('errMaintenanceTitle');
    expect(libraryView).toContain('IslamHouse.com');
    expect(libraryView).toContain('QuranEnc.com');
    expect(libraryView).toContain('HadeethEnc.com');
    expect(libraryView).toContain('Sunnah.com');
  });

  it('organizes Settings into scannable sticky jump categories with collapsible sections while keeping all controls', () => {
    expect(settingsView).toContain('settings-language');
    expect(settingsView).toContain('settings-appearance');
    expect(settingsView).toContain('settings-location');
    expect(settingsView).toContain('settings-quran');
    expect(settingsView).toContain('settings-reminders');
    expect(settingsView).toContain('settings-shortcuts');
    expect(settingsView).toContain('jumpToSection');
    expect(settingsView).toContain('aria-expanded');
    expect(settingsView).toContain('handleAutoGPS');
    expect(settingsView).toContain('handleToggleReminders');
  });

  it('keeps Calendar mobile-friendly with narrow weekday headers and moon offset controls', () => {
    expect(calendarView).toContain('weekdayNamesNarrow');
    expect(calendarView).toContain('hijriOffsetDays');
    expect(calendarView).toContain('getHijriDisclaimer');
    expect(calendarView).toContain('MonthlyTimetable');
    expect(calendarView).toContain('RamadanMode');
  });

  it('removes nested max-height scroll box from DownloadsView while keeping safe purge confirmation', () => {
    expect(downloadsView).not.toContain('max-h-72 overflow-y-auto');
    expect(downloadsView).toContain('showPurgeConfirm');
    expect(downloadsView).toContain('onClearPrayerCache');
    expect(downloadsView).toContain('onClearDownloadsOnly');
  });

  it('provides exact geometric paper curl overlay, rAF cancellation, RTL flow, persisted auto-page-turn toggle, and verified-only word sync in QuranPaperReader', () => {
    // Exact geometric real-paper curl overlay (Arabic text never mirrored/distorted)
    expect(indexCss).toMatch(/\.animate-book-text-reveal\s*\{\s*animation:\s*none;/);
    expect(paperReader).toContain('PaperCurlOverlay');
    expect(paperReader).toContain('computePageCurlForProgress');
    expect(paperReader).toContain('computePageCurlFromTip');
    expect(paperReader).toContain('animate-book-text-reveal');
    expect(paperReader).toContain('curlRafRef');
    expect(paperReader).toContain('manualFollowBlockedAyahRef');

    // Explicit auto-page-turn toggle persisted in storage and localized in all 5 languages
    expect(paperReader).toContain('autoPageTurn');
    expect(paperReader).toContain('handleToggleAutoPageTurn');
    expect(paperReader).toContain('savePaperAutoPageTurn');
    expect(getSavedPaperAutoPageTurn(true)).toBe(true);
    for (const lang of SEO_LANGUAGES) {
      expect(QURAN_PAPER_STRINGS[lang].autoPageTurn.length).toBeGreaterThan(0);
      expect(QURAN_PAPER_STRINGS[lang].pageDisclaimer.length).toBeGreaterThan(0);
    }

    // Strict verified-only word/letter highlight (never invent timestamps)
    expect(syncHook).toContain('doesRecordingMatchTimingMeta(track.url, meta)');
    expect(syncHook).toContain("effectiveLevel: 'ayah'");

    // Reflowed page disclaimer prevents confusion with printed Mushaf pages
    expect(QURAN_PAPER_STRINGS.en.pageDisclaimer.toLowerCase()).toContain('not printed mushaf');
  });
});

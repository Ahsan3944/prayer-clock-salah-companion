import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  nextThemePalette,
  paletteToPaperTone,
  paperToneToThemeMode,
  resolveThemePalette,
  migrateLegacyThemePrefs,
  applyThemeToDocument,
  getThemeMetaColor,
} from '../services/theme';
import { DUA_LIBRARY } from '../data/dua-library';
import { DUA_CATEGORIES, DUA_CATEGORY_SECTIONS } from '../data/dua-categories';
import { LEARN_LESSONS } from '../data/learn-lessons';
import { EXTRA_TRANSLATIONS } from '../localization/extra-strings';
import { SEO_LANGUAGES } from '../seo/seo-config';

const ROOT_DIR = process.cwd();

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

function createMemoryStorage(seed: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(seed));
  return {
    store,
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    get length() {
      return store.size;
    },
  };
}

describe('Owner Live Review Fixes — Regression Suite', () => {
  const originalWindow = (globalThis as Record<string, unknown>).window;
  const originalDocument = (globalThis as Record<string, unknown>).document;

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = originalWindow;
    }
    if (originalDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = originalDocument;
    }
  });

  describe('1. Unified Light / Dim / Dark / System Theme', () => {
    it('resolves all theme modes accurately with system fallback', () => {
      expect(resolveThemePalette('light', true)).toBe('light');
      expect(resolveThemePalette('dim', true)).toBe('dim');
      expect(resolveThemePalette('dark', false)).toBe('dark');
      expect(resolveThemePalette('system', true)).toBe('dark');
      expect(resolveThemePalette('system', false)).toBe('light');
      expect(resolveThemePalette(undefined, true)).toBe('dark');
    });

    it('round-trips palette <-> paperTone and cycles light -> dim -> dark -> light', () => {
      expect(paletteToPaperTone('light')).toBe('paper');
      expect(paletteToPaperTone('dim')).toBe('sepia');
      expect(paletteToPaperTone('dark')).toBe('night');
      expect(paperToneToThemeMode('paper')).toBe('light');
      expect(paperToneToThemeMode('sepia')).toBe('dim');
      expect(paperToneToThemeMode('night')).toBe('dark');
      expect(nextThemePalette('light')).toBe('dim');
      expect(nextThemePalette('dim')).toBe('dark');
      expect(nextThemePalette('dark')).toBe('light');
    });

    it('keeps explicit app theme authoritative over stale paper tone and preserves unrelated prefs', () => {
      const storage = createMemoryStorage({
        salah_a11y_prefs: JSON.stringify({
          theme: 'light',
          textScale: 'large',
          easyMode: true,
          reducedMotion: true,
        }),
        salah_quran_paper_tone: 'night',
      });
      (globalThis as Record<string, unknown>).window = {
        localStorage: storage,
        matchMedia: () => ({ matches: true }),
      };

      const migrated = migrateLegacyThemePrefs();
      expect(migrated).toBe('light');
      expect(storage.getItem('salah_quran_paper_tone')).toBe('paper');
      const savedPrefs = JSON.parse(storage.getItem('salah_a11y_prefs')!);
      expect(savedPrefs.theme).toBe('light');
      expect(savedPrefs.textScale).toBe('large');
      expect(savedPrefs.easyMode).toBe(true);
      expect(savedPrefs.reducedMotion).toBe(true);

      // Idempotent second run
      storage.setItem('salah_quran_paper_tone', 'sepia');
      expect(migrateLegacyThemePrefs()).toBeNull();
      expect(storage.getItem('salah_quran_paper_tone')).toBe('sepia');
    });

    it('migrates legacy sepia tone to dim when app theme is unset', () => {
      const storage = createMemoryStorage({
        salah_a11y_prefs: JSON.stringify({ easyMode: false }),
        salah_quran_paper_tone: 'sepia',
      });
      (globalThis as Record<string, unknown>).window = {
        localStorage: storage,
        matchMedia: () => ({ matches: false }),
      };

      const migrated = migrateLegacyThemePrefs();
      expect(migrated).toBe('dim');
      const savedPrefs = JSON.parse(storage.getItem('salah_a11y_prefs')!);
      expect(savedPrefs.theme).toBe('dim');
      expect(savedPrefs.easyMode).toBe(false);
    });

    it('applies dark/dim classes, data-theme, colorScheme, and theme-color meta tag', () => {
      const classes = new Set<string>();
      const attrs = new Map<string, string>();
      const metaAttrs = new Map<string, string>();
      const fakeRoot = {
        classList: {
          toggle(cls: string, force?: boolean) {
            if (force) classes.add(cls);
            else classes.delete(cls);
          },
        },
        setAttribute(k: string, v: string) {
          attrs.set(k, v);
        },
        style: { colorScheme: '' },
      } as unknown as HTMLElement;

      (globalThis as Record<string, unknown>).document = {
        querySelector(sel: string) {
          if (sel === 'meta[name="theme-color"]') {
            return {
              setAttribute(k: string, v: string) {
                metaAttrs.set(k, v);
              },
            };
          }
          return null;
        },
      };

      expect(applyThemeToDocument(fakeRoot, 'dim', true)).toBe('dim');
      expect(classes.has('dim')).toBe(true);
      expect(classes.has('dark')).toBe(false);
      expect(attrs.get('data-theme')).toBe('dim');
      expect(fakeRoot.style.colorScheme).toBe('light');
      expect(metaAttrs.get('content')).toBe(getThemeMetaColor('dim'));

      expect(applyThemeToDocument(fakeRoot, 'system', true)).toBe('dark');
      expect(classes.has('dark')).toBe(true);
      expect(classes.has('dim')).toBe(false);
      expect(attrs.get('data-theme')).toBe('dark');
      expect(fakeRoot.style.colorScheme).toBe('dark');
      expect(metaAttrs.get('content')).toBe(getThemeMetaColor('dark'));
    });

    it('wires themeDim across all 5 languages, SettingsView, index.html, and index.css while leaving ~2s splash untouched', () => {
      for (const lang of SEO_LANGUAGES) {
        expect(EXTRA_TRANSLATIONS[lang].themeDim.trim().length).toBeGreaterThan(0);
      }

      const mainTsx = readProjectFile('src/main.tsx');
      expect(mainTsx).toContain('FRESH_LAUNCH_INTRO_MS = 2000');

      const indexHtml = readProjectFile('index.html');
      expect(indexHtml).toContain("id=\"app-splash\"");
      expect(indexHtml).toContain("html.dim");
      expect(indexHtml).toContain("data-theme");
      expect(indexHtml).toContain("colorScheme");

      const indexCss = readProjectFile('src/index.css');
      expect(indexCss).toContain('@custom-variant dim');
      expect(indexCss).toContain('.dim {');

      const settingsView = readProjectFile('src/components/settings/SettingsView.tsx');
      expect(settingsView).toContain("id: 'dim'");
      expect(settingsView).toContain('ex.themeDim');
      expect(settingsView).toContain('aria-pressed');
      expect(settingsView).toContain('scroll-fade-x');
      expect(settingsView).not.toMatch(/SectionHeader[\s\S]*?<h[23][^>]*truncate/);
    });
  });

  describe('2 & 3. QuranPaperReader Back Navigation, Theme Sync & Corner Page Curl', () => {
    const reader = readProjectFile('src/components/quran/QuranPaperReader.tsx');
    const quranView = readProjectFile('src/components/quran/QuranView.tsx');
    const indexCss = readProjectFile('src/index.css');

    it('syncs Reader palette directly from global resolvedTheme and propagates changes upward', () => {
      expect(reader).not.toContain('getSavedPaperTone');
      expect(reader).toContain('onThemeChange');
      expect(reader).toContain('handleCycleTone');
      expect(quranView).toContain('resolvedTheme={resolvedTheme}');
      expect(quranView).toContain('onThemeChange={(mode) => updateAccessibilityPrefs({ theme: mode })}');
    });

    it('closes Reader synchronously via handleRequestBack without stalling on iframe popstate', () => {
      const backBlockMatch = reader.match(/const handleRequestBack = useCallback\(\(\) => \{[\s\S]*?\}, \[/);
      expect(backBlockMatch).not.toBeNull();
      const backBlock = backBlockMatch![0];
      expect(backBlock).toContain('finishClose()');
      expect(backBlock).not.toContain('window.history.back()');

      expect(reader).toContain('cleanupSyntheticHistoryEntry');
      expect(reader).toContain('handleRequestHome');
      expect(reader).toContain("window.addEventListener('popstate'");
      expect(reader).toContain('Math.abs(dx) > 42');
      expect(reader).toContain("dir === 'next'");
      expect(reader).toContain("e.key === 'Escape'");
      expect(reader).toContain("e.key === 'ArrowLeft'");
      expect(reader).toContain("e.key === 'ArrowRight'");
    });

    it('renders exact geometric paper-curl overlay with interactive drag and zero transforms on Arabic text', () => {
      expect(reader).toContain('PaperCurlOverlay');
      expect(reader).toContain('computePageCurlFromTip');
      expect(reader).toContain('computePageCurlForProgress');
      expect(reader).toContain('manualFollowBlockedAyahRef');
      expect(indexCss).toMatch(/\.animate-book-text-reveal\s*\{\s*animation:\s*none;/);
    });
  });

  describe('4. Dark Scrollbar & Horizontal Scroll Fade', () => {
    it('styles slender transparent-track scrollbars and RTL-aware fade cue in CSS', () => {
      const indexCss = readProjectFile('src/index.css');
      expect(indexCss).toContain('scrollbar-width: thin');
      expect(indexCss).toContain('::-webkit-scrollbar-track');
      expect(indexCss).toContain('background: transparent');
      expect(indexCss).toContain('color-scheme: dark');
      expect(indexCss).toContain('.scroll-fade-x');
    });
  });

  describe('5. Home Structural Layout (375px & Desktop)', () => {
    it('shows 3 distinct labeled date cards, full non-truncated prayer names, Quick Actions above timetable, and responsive header', () => {
      const digitalClock = readProjectFile('src/components/home/DigitalClock.tsx');
      expect(digitalClock).toContain('dateLabels.gregorian');
      expect(digitalClock).toContain('dateLabels.bangla');
      expect(digitalClock).toContain('dateLabels.hijri');
      expect(digitalClock).toContain('grid-cols-1 sm:grid-cols-3');
      expect(digitalClock).not.toContain('truncate');

      const prayerStrip = readProjectFile('src/components/home/PrayerStrip.tsx');
      expect(prayerStrip).toContain('whitespace-nowrap');
      expect(prayerStrip).toContain('min-h-[52px]');
      // Prayer label span must not be truncated on mobile
      expect(prayerStrip).not.toMatch(/\{t\.prayers\[row\.name\]\}[\s\S]{0,80}truncate/);

      const homeView = readProjectFile('src/components/home/HomeView.tsx');
      const quickActionsIdx = homeView.indexOf('grid-cols-2');
      const prayerStripIdx = homeView.indexOf('<PrayerStrip');
      expect(quickActionsIdx).toBeGreaterThan(-1);
      expect(prayerStripIdx).toBeGreaterThan(-1);
      expect(quickActionsIdx).toBeLessThan(prayerStripIdx);

      const topHeader = readProjectFile('src/components/navigation/TopHeader.tsx');
      expect(topHeader).toContain('aria-label={t.appName}');
    });
  });

  describe('6. Dua, Learn & Hadith Structural Organization', () => {
    it('groups all 17 unique Dua categories into 5 intuitive parent sections without clipped mobile carousels', () => {
      expect(DUA_LIBRARY.length).toBe(55);
      expect(DUA_CATEGORIES.length).toBe(17);
      expect(DUA_CATEGORY_SECTIONS.length).toBe(5);

      const expectedIds = new Set(DUA_CATEGORIES.map((c) => c.id));
      const seen = new Set<string>();
      for (const section of DUA_CATEGORY_SECTIONS) {
        for (const id of section.categoryIds) {
          expect(seen.has(id)).toBe(false);
          expect(expectedIds.has(id)).toBe(true);
          seen.add(id);
        }
      }
      expect(seen.size).toBe(17);

      const duaGrid = readProjectFile('src/components/dua-amal/DuaCategoryGrid.tsx');
      expect(duaGrid).not.toContain('-mx-4');
      expect(duaGrid).toContain('grid-cols-2');

      const duaView = readProjectFile('src/components/dua-amal/DuaAmalView.tsx');
      expect(duaView).toContain('-mx-3 sm:-mx-5');
      expect(duaGrid).toContain('onSelectRoutine');
    });

    it('groups all 7 unique Learn topicGroups into 3 parent groups while preserving all 16 lessons', () => {
      expect(LEARN_LESSONS.length).toBe(16);
      const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
      expect(learnTab).toContain('export const LEARN_TOPIC_GROUPS');

      const groupIds = Array.from(
        learnTab.matchAll(/topicIds:\s*\[([^\]]+)\]/g)
      ).flatMap((m) =>
        Array.from(m[1].matchAll(/'([^']+)'/g)).map((sm) => sm[1])
      );

      const lessonTopics = new Set(LEARN_LESSONS.map((l) => l.topicGroup));
      expect(lessonTopics.size).toBe(7);
      expect(new Set(groupIds).size).toBe(7);
      expect(groupIds.length).toBe(7);
      for (const t of lessonTopics) {
        expect(groupIds).toContain(t);
      }
    });

    it('stacks Hadith Bukhari heading cleanly above Essential/All toggle with zero truncate', () => {
      const hadithView = readProjectFile('src/components/hadith/HadithView.tsx');
      expect(hadithView).toContain('-mx-3 sm:-mx-5');
      expect(hadithView).toContain('flex-col sm:flex-row');
      expect(hadithView).not.toMatch(/<h2[^>]*truncate[^>]*>\s*\{ui\.booksHeading\}/);
      expect(hadithView).toContain('min-h-[34px]');
    });
  });
});

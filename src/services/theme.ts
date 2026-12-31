import type { ResolvedThemePalette, ThemeMode } from '../types';
import { savePaperTone, type PaperTone } from './navigation/paper-marker';

const THEME_MIGRATION_KEY = 'salah_theme_migrated_v2';
const A11Y_PREFS_KEY = 'salah_a11y_prefs';
const LEGACY_PAPER_TONE_KEY = 'salah_quran_paper_tone';

export function resolveThemePalette(
  mode: ThemeMode | string | undefined | null,
  prefersDark: boolean
): ResolvedThemePalette {
  if (mode === 'dark') return 'dark';
  if (mode === 'dim') return 'dim';
  if (mode === 'light') return 'light';
  return prefersDark ? 'dark' : 'light';
}

export function paletteToPaperTone(palette: ResolvedThemePalette): PaperTone {
  if (palette === 'dark') return 'night';
  if (palette === 'dim') return 'sepia';
  return 'paper';
}

export function paperToneToThemeMode(tone: PaperTone): ResolvedThemePalette {
  if (tone === 'night') return 'dark';
  if (tone === 'sepia') return 'dim';
  return 'light';
}

export function nextThemePalette(current: ResolvedThemePalette): ResolvedThemePalette {
  if (current === 'light') return 'dim';
  if (current === 'dim') return 'dark';
  return 'light';
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export function getThemeMetaColor(palette: ResolvedThemePalette): string {
  if (palette === 'dark') return '#08100f';
  if (palette === 'dim') return '#ede0c8';
  return '#f7f5f0';
}

/**
 * Safely runs one-time migration so the global app theme (`salah_a11y_prefs.theme`)
 * is the single persistent source of truth for both the app shell and Reading Quran.
 * - Preserves every unrelated accessibility preference untouched.
 * - Never lets a stale legacy `salah_quran_paper_tone` override an explicit app theme.
 */
export function migrateLegacyThemePrefs(): ThemeMode | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    if (window.localStorage.getItem(THEME_MIGRATION_KEY) === '1') {
      return null;
    }

    const rawPrefs = window.localStorage.getItem(A11Y_PREFS_KEY);
    const parsedPrefs = rawPrefs ? (JSON.parse(rawPrefs) as Record<string, unknown>) : {};
    const existingTheme = parsedPrefs?.theme;

    let resolvedMode: ThemeMode | null = null;
    if (
      existingTheme === 'light' ||
      existingTheme === 'dim' ||
      existingTheme === 'dark' ||
      existingTheme === 'system'
    ) {
      resolvedMode = existingTheme;
      const resolvedPalette = resolveThemePalette(existingTheme, getSystemPrefersDark());
      savePaperTone(paletteToPaperTone(resolvedPalette));
    } else {
      const legacyTone = window.localStorage.getItem(LEGACY_PAPER_TONE_KEY);
      if (legacyTone === 'sepia' || legacyTone === 'night' || legacyTone === 'paper') {
        resolvedMode = paperToneToThemeMode(legacyTone);
        window.localStorage.setItem(
          A11Y_PREFS_KEY,
          JSON.stringify({ ...parsedPrefs, theme: resolvedMode })
        );
      }
    }

    window.localStorage.setItem(THEME_MIGRATION_KEY, '1');
    return resolvedMode;
  } catch {
    return null;
  }
}

export function applyThemeToDocument(
  root: HTMLElement,
  mode: ThemeMode,
  prefersDark: boolean
): ResolvedThemePalette {
  const palette = resolveThemePalette(mode, prefersDark);
  root.classList.toggle('dark', palette === 'dark');
  root.classList.toggle('dim', palette === 'dim');
  root.setAttribute('data-theme', palette);
  root.style.colorScheme = palette === 'dark' ? 'dark' : 'light';

  if (typeof document !== 'undefined') {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', getThemeMetaColor(palette));
    }
  }

  return palette;
}

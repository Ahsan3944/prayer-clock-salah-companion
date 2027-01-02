import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  PWA_INSTALL_STRINGS,
  PWA_STORAGE_KEYS,
  StorageLike,
  detectPwaInstallMode,
  isIOSSafariBrowser,
  markPwaFlag,
  readPwaInstallFlags,
  shouldShowOneTimePwaPrompt,
} from '../services/pwa/install-state';
import { SupportedLanguage } from '../types';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

describe('PWA Manifest, Icons & One-Time Install UX', () => {
  it('declares valid manifest metadata and required PNG icons including maskable', () => {
    const manifest = JSON.parse(readProjectFile('public/manifest.json'));
    expect(manifest.id).toBeTruthy();
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.start_url).toBeTruthy();
    expect(manifest.scope).toBeTruthy();
    expect(manifest.display).toBe('standalone');

    const icons: Array<{ src: string; sizes?: string; type?: string; purpose?: string }> =
      manifest.icons;
    expect(
      icons.some((i) => i.src.includes('pwa-192x192.png') && i.sizes === '192x192' && i.type === 'image/png' && i.purpose === 'any')
    ).toBe(true);
    expect(
      icons.some((i) => i.src.includes('pwa-512x512.png') && i.sizes === '512x512' && i.type === 'image/png' && i.purpose === 'any')
    ).toBe(true);
    expect(
      icons.some((i) => i.src.includes('pwa-maskable-512x512.png') && i.sizes === '512x512' && i.type === 'image/png' && i.purpose === 'maskable')
    ).toBe(true);
  });

  it('ships real PNG binaries for all declared PWA and Apple Touch icons', () => {
    for (const rel of [
      'public/pwa-192x192.png',
      'public/pwa-512x512.png',
      'public/pwa-maskable-512x512.png',
      'public/apple-touch-icon.png',
    ]) {
      const buf = fs.readFileSync(path.resolve(process.cwd(), rel));
      expect(buf.length, `${rel} should be non-empty`).toBeGreaterThan(500);
      expect(buf.subarray(0, 8).equals(PNG_MAGIC), `${rel} should be a valid PNG`).toBe(true);
    }

    const indexHtml = readProjectFile('index.html');
    expect(indexHtml).toContain('./manifest.json');
    expect(indexHtml).toContain('./apple-touch-icon.png');
  });

  it('updates service worker shell assets while keeping API bypass rules intact', () => {
    const sw = readProjectFile('public/sw.js');
    expect(sw).toContain('pwa-192x192.png');
    expect(sw).toContain('pwa-512x512.png');
    expect(sw).toContain('pwa-maskable-512x512.png');
    expect(sw).toContain('apple-touch-icon.png');
    expect(sw).toContain("url.pathname.startsWith('/api/')");
    expect(sw).toContain("url.pathname.includes('/api/health')");
    expect(sw).toContain("url.pathname.includes('/api/reports')");
  });

  it('enforces one-time prompt gating persisted in storage without relying on document.referrer', () => {
    const storage = createMemoryStorage();
    expect(
      shouldShowOneTimePwaPrompt({ flags: readPwaInstallFlags(storage), isStandalone: false })
    ).toBe(true);

    // After marking shown once, repeat visits stay suppressed
    markPwaFlag('shown', storage);
    expect(storage.getItem(PWA_STORAGE_KEYS.shown)).toBe('1');
    expect(
      shouldShowOneTimePwaPrompt({ flags: readPwaInstallFlags(storage), isStandalone: false })
    ).toBe(false);

    // Dismissed suppresses
    const s2 = createMemoryStorage();
    markPwaFlag('dismissed', s2);
    expect(
      shouldShowOneTimePwaPrompt({ flags: readPwaInstallFlags(s2), isStandalone: false })
    ).toBe(false);

    // Installed suppresses
    const s3 = createMemoryStorage();
    markPwaFlag('installed', s3);
    expect(
      shouldShowOneTimePwaPrompt({ flags: readPwaInstallFlags(s3), isStandalone: false })
    ).toBe(false);

    // Standalone suppresses
    expect(
      shouldShowOneTimePwaPrompt({ flags: readPwaInstallFlags(createMemoryStorage()), isStandalone: true })
    ).toBe(false);

    const stripComments = (src: string) =>
      src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '');
    const stateSrc = stripComments(readProjectFile('src/services/pwa/install-state.ts'));
    const promptSrc = stripComments(readProjectFile('src/components/common/PWAInstallPrompt.tsx'));
    expect(stateSrc).not.toContain('document.referrer');
    expect(promptSrc).not.toContain('document.referrer');
  });

  it('detects iOS Safari vs third-party iOS/desktop browsers and resolves install mode accurately', () => {
    const iosSafari =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const iosChrome =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1';
    const desktopChrome =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

    expect(isIOSSafariBrowser(iosSafari)).toBe(true);
    expect(isIOSSafariBrowser(iosChrome)).toBe(false);
    expect(isIOSSafariBrowser(desktopChrome)).toBe(false);

    expect(
      detectPwaInstallMode({ isStandalone: true, hasDeferredPrompt: true, isIOSSafari: true })
    ).toBe('standalone');
    expect(
      detectPwaInstallMode({ isStandalone: false, hasDeferredPrompt: true, isIOSSafari: false })
    ).toBe('prompt_ready');
    expect(
      detectPwaInstallMode({ isStandalone: false, hasDeferredPrompt: false, isIOSSafari: true })
    ).toBe('ios_safari');
    expect(
      detectPwaInstallMode({ isStandalone: false, hasDeferredPrompt: false, isIOSSafari: false })
    ).toBe('unsupported');
  });

  it('provides localized copy in all 5 languages and mounts prompt + manual entry points', () => {
    for (const lang of LANGS) {
      const c = PWA_INSTALL_STRINGS[lang];
      expect(c.bannerTitle.trim().length).toBeGreaterThan(0);
      expect(c.installBtn.trim().length).toBeGreaterThan(0);
      expect(c.howToBtn.trim().length).toBeGreaterThan(0);
      expect(c.dismissBtn.trim().length).toBeGreaterThan(0);
      expect(c.iosStep1.trim().length).toBeGreaterThan(0);
      expect(c.unsupportedBody.trim().length).toBeGreaterThan(0);
    }

    expect(readProjectFile('src/App.tsx')).toContain('<PWAInstallPrompt');
    expect(readProjectFile('src/components/more/MoreView.tsx')).toContain('PWAInstallButton');
    expect(readProjectFile('src/components/settings/SettingsView.tsx')).toContain('PWAInstallButton');
  });
});

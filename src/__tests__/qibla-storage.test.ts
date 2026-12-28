import { describe, expect, it } from 'vitest';
import { getQiblaInfo, KAABA_COORDINATES } from '../services/qibla';
import { clearAppOwnedLocalStorage } from '../services/storage';

describe('Qibla Bearing & Scoped Local Storage Cleanup', () => {
  it('flags locations within 50m of the Kaaba as near-Kaaba', () => {
    const info = getQiblaInfo(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude);
    expect(info.isNearKaaba).toBe(true);
    expect(info.distanceMeters).toBeLessThan(50);
  });

  it('computes reasonable Qibla bearing for Kolkata and London', () => {
    const kolkata = getQiblaInfo(22.5726, 88.3639);
    expect(kolkata.isNearKaaba).toBe(false);
    expect(kolkata.bearing).toBeGreaterThan(270);
    expect(kolkata.bearing).toBeLessThan(285);
    expect(kolkata.distanceKm).toBeGreaterThan(4500);

    const london = getQiblaInfo(51.5072, -0.1276);
    expect(london.isNearKaaba).toBe(false);
    expect(london.bearing).toBeGreaterThan(110);
    expect(london.bearing).toBeLessThan(125);
  });

  it('removes only salah_* keys without touching unrelated origin keys', () => {
    const store = new Map<string, string>([
      ['salah_language', 'bn'],
      ['salah_settings', '{}'],
      ['other_app_key', 'keep-me'],
    ]);

    const mockLocalStorage = {
      get length() {
        return store.size;
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(k: string) {
        store.delete(k);
      },
    };

    const originalWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window: unknown }).window = { localStorage: mockLocalStorage };
    try {
      clearAppOwnedLocalStorage();
      expect(store.has('salah_language')).toBe(false);
      expect(store.has('salah_settings')).toBe(false);
      expect(store.get('other_app_key')).toBe('keep-me');
    } finally {
      (globalThis as { window: unknown }).window = originalWindow;
    }
  });
});

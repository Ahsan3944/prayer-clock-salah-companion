import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PUBLIC_ORIGIN, parsePublicPath } from '../seo/seo-config';
import { injectSeoIntoHtml } from '../seo/seo-renderer';
import {
  BukhariReaderSkeleton,
  CalendarTableSkeleton,
  HadeethEncCategoriesSkeleton,
  HadeethEncListSkeleton,
  QuranAyahsSkeleton,
  RouteSkeleton,
} from '../components/common/Skeletons';
import { AppRoute } from '../types';

const ROOT_DIR = process.cwd();

describe('Launch Splash Screen, Recovery & Smooth Motion', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const indexCss = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf-8');
  const mainTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/main.tsx'), 'utf-8');
  const appTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/App.tsx'), 'utf-8');
  const bottomNavTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/navigation/BottomNav.tsx'), 'utf-8');
  const quranViewTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/quran/QuranView.tsx'), 'utf-8');
  const bukhariModalTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/hadith/BukhariBookReaderModal.tsx'), 'utf-8');
  const hadeethEncTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/hadith/HadeethEncPanel.tsx'), 'utf-8');
  const timetableTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/calendar/MonthlyTimetable.tsx'), 'utf-8');

  it('includes a theme-matched, reduced-motion-safe splash with offline/error recovery and no perpetual logo bounce', () => {
    expect(indexHtml).toContain('id="app-splash"');
    expect(indexHtml).toContain('id="app-splash-recovery"');
    expect(indexHtml).toContain('__PRAYER_CLOCK_BOOT_TIMER__');
    expect(indexHtml).toContain('salah_a11y_prefs');
    expect(indexHtml).toContain('prefers-reduced-motion: reduce');
    expect(indexHtml).toContain('html.reduce-motion');
    expect(indexHtml).toContain('<noscript><style>#app-splash{display:none!important}</style></noscript>');
    expect(indexHtml).toContain('class="splash-emblem"');
    // Calm entrance only — no perpetual bouncing/ring loops
    expect(indexHtml).not.toContain('splashLogoLift');
    expect(indexHtml).not.toContain('splashRingPulse');
  });

  it('masks SSR SEO HTML behind #app-splash while keeping crawlable content intact inside #root', () => {
    const parsed = parsePublicPath('/bn/')!;
    const rendered = injectSeoIntoHtml({
      templateHtml: indexHtml,
      parsed,
      publicOrigin: DEFAULT_PUBLIC_ORIGIN,
      isPreviewOrDev: false,
    });

    const rootIdx = rendered.indexOf('<div id="root">');
    const splashIdx = rendered.indexOf('<div id="app-splash"');
    expect(rootIdx).toBeGreaterThan(-1);
    expect(splashIdx).toBeGreaterThan(rootIdx);
    expect(rendered).toContain('<h1');
    expect(rendered).toContain('id="app-splash"');
  });

  it('shows the calm ~2s brand intro on fresh launch only, skips under reduced motion, and clears boot recovery timer', () => {
    expect(mainTsx).toContain('dismissAppSplash()');
    expect(mainTsx).toContain('FRESH_LAUNCH_INTRO_MS = 2000');
    expect(mainTsx).toContain('performance.now()');
    expect(mainTsx).toContain('__PRAYER_CLOCK_READY__');
    expect(mainTsx).toContain('clearTimeout(window.__PRAYER_CLOCK_BOOT_TIMER__)');
    expect(mainTsx).toContain("splash.classList.add('splash-exit')");
    expect(mainTsx).toContain('splash.remove()');
    expect(mainTsx).toContain('prefers-reduced-motion: reduce');
    // Splash stays outside React router so it never replays on route changes
    expect(appTsx).not.toContain('app-splash');
  });

  it('defines shared lightweight CSS motion tokens and compositor-only shimmer respecting reduced motion', () => {
    expect(indexCss).toContain('--motion-press:');
    expect(indexCss).toContain('--motion-fast:');
    expect(indexCss).toContain('--motion-base:');
    expect(indexCss).toContain('--ease-out-calm:');
    expect(indexCss).toContain('.skel::after');
    expect(indexCss).toContain('.animate-page-enter');
    expect(indexCss).toContain('.animate-data-reveal');
    expect(indexCss).toContain('.animate-dialog-in');
    expect(indexCss).toContain('.animate-sheet-in');
    expect(indexCss).toContain('.animate-toast-in');
    expect(indexCss).toContain('.tap-press');
    expect(indexCss).toContain('.motion-switch-thumb');
    expect(indexCss).toContain('.motion-glide');
    expect(indexCss).toContain('html.reduce-motion .skel::after');
    expect(indexCss).toContain('scroll-behavior: auto !important');
  });

  it('replaces generic route spinner with deferred layout-matched skeletons and safe idle prefetch', () => {
    expect(appTsx).toContain('DeferredReveal');
    expect(appTsx).toContain('RouteSkeleton');
    expect(appTsx).toContain('animate-page-enter');
    expect(appTsx).toContain('saveData');
    expect(appTsx).not.toContain('RouteLoadingFallback');
    expect(appTsx).not.toContain('animate-spin');
  });

  it('replaces plain loading strings and modal spinners with layout-matched skeletons', () => {
    expect(quranViewTsx).toContain('QuranAyahsSkeleton');
    expect(quranViewTsx).toContain('surahData.sura !== selectedSurah');
    expect(bukhariModalTsx).toContain('BukhariReaderSkeleton');
    expect(bukhariModalTsx).not.toContain('animate-spin');
    expect(hadeethEncTsx).toContain('HadeethEncCategoriesSkeleton');
    expect(hadeethEncTsx).toContain('HadeethEncListSkeleton');
    expect(timetableTsx).toContain('CalendarTableSkeleton');
  });

  it('glides BottomNav active indicator naturally in both LTR and RTL', () => {
    expect(bottomNavTsx).toContain('motion-glide');
    expect(bottomNavTsx).toContain('isRTL');
    expect(bottomNavTsx).toContain('activeIndex');
  });

  it('renders every route and data skeleton cleanly without fabricated religious text', () => {
    const routes: AppRoute[] = [
      'home',
      'quran',
      'hadith',
      'dua',
      'more',
      'settings',
      'calendar',
      'downloads',
      'library',
      'about',
      'faq',
    ];

    for (const r of routes) {
      const html = renderToStaticMarkup(React.createElement(RouteSkeleton, { route: r }));
      expect(html).toContain('aria-busy="true"');
      expect(html).toContain('skel');
      expect(html).not.toContain('animate-spin');
      // Never fabricate prayer times or Quranic Arabic text in skeletons
      expect(html).not.toMatch(/\d{1,2}:\d{2}\s*(AM|PM)/i);
      expect(html).not.toContain('الله');
    }

    expect(renderToStaticMarkup(React.createElement(QuranAyahsSkeleton))).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(React.createElement(BukhariReaderSkeleton))).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(React.createElement(HadeethEncCategoriesSkeleton))).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(React.createElement(HadeethEncListSkeleton))).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(React.createElement(CalendarTableSkeleton))).toContain('aria-busy="true"');
  });
});

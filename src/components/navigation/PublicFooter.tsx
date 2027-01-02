import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  appRouteToPublicSlug,
  buildPublicPath,
  LANG_NATIVE_LABELS,
  parsePublicPath,
  SEO_LANGUAGES,
  SEO_SITE_NAME,
} from '../../seo/seo-config';
import { AppRoute, SupportedLanguage } from '../../types';

/**
 * Compact, crawlable footer providing real `<a href>` links to key public pages
 * and language versions without cluttering the Home screen.
 */
export function resolveFooterLanguageSlug(
  route: AppRoute,
  routeParam: string | undefined,
  pathname?: string
): string {
  if (route === 'home') return '';
  const mappedSlug = appRouteToPublicSlug(route, routeParam);
  if (mappedSlug !== null) return mappedSlug;
  if (pathname) {
    const parsedCurrent = parsePublicPath(pathname);
    if (parsedCurrent && !parsedCurrent.isRootAlias && parsedCurrent.route === route) {
      return parsedCurrent.slug;
    }
  }
  return route === 'dua' ? 'duas' : '';
}

export const PublicFooter: React.FC = () => {
  const { language, setLanguage, route, routeParam, navigate, t, ex } = useApp();

  const currentSlug = resolveFooterLanguageSlug(
    route,
    routeParam,
    typeof window !== 'undefined' ? window.location.pathname : undefined
  );

  const links: Array<{ route: AppRoute; slug: string; label: string }> = [
    { route: 'about', slug: 'about', label: t.aboutTitle },
    { route: 'faq', slug: 'faq', label: ex.faqTitle },
    { route: 'sources', slug: 'sources', label: ex.sourcesCreditsTitle },
    { route: 'privacy', slug: 'privacy', label: ex.privacyPolicyTitle },
    { route: 'quran', slug: 'quran', label: ex.navQuran },
    { route: 'hadith', slug: 'hadith', label: t.navHadith },
    { route: 'dua', slug: 'duas', label: ex.navDua },
    { route: 'calendar', slug: 'islamic-calendar', label: t.navCalendar },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetRoute: AppRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(targetRoute, undefined, { scrollToTop: true });
  };

  const handleLangClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    nextLang: SupportedLanguage
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setLanguage(nextLang);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const nextUrl = buildPublicPath(nextLang, currentSlug);
      window.history.replaceState(null, '', nextUrl);
    }
  };

  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800/80 mt-5 pt-4 pb-[calc(5.25rem+var(--player-offset,0px)+env(safe-area-inset-bottom,0px))] md:pb-8 text-xs text-slate-500 dark:text-slate-400">
      <div className="flex flex-col gap-3">
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {links.map((l) => (
            <a
              key={l.slug}
              href={buildPublicPath(language, l.slug)}
              onClick={(e) => handleNavClick(e, l.route)}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label="Language versions">
            {SEO_LANGUAGES.map((l) => (
              <a
                key={l}
                href={buildPublicPath(l, currentSlug)}
                hrefLang={l}
                onClick={(e) => handleLangClick(e, l)}
                className={
                  l === language
                    ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                    : 'hover:text-slate-800 dark:hover:text-slate-200 transition-colors'
                }
              >
                {LANG_NATIVE_LABELS[l]}
              </a>
            ))}
          </div>
          <span className="text-[11px]">{SEO_SITE_NAME}</span>
        </div>
      </div>
    </footer>
  );
};

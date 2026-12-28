import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ABOUT_CONTENT } from '../../data/about-content';
import { APP_CONFIG } from '../../config/app-config';
import { appRouteToPublicSlug, buildPublicPath } from '../../seo/seo-config';
import { AppRoute } from '../../types';

export const AboutSection: React.FC = () => {
  const { language, navigate } = useApp();
  const data = ABOUT_CONTENT[language] || ABOUT_CONTENT.en;

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(route, undefined, { scrollToTop: true });
  };

  const getHref = (route: AppRoute) => {
    const slug = appRouteToPublicSlug(route);
    return slug !== null ? buildPublicPath(language, slug) : `#/${route}`;
  };

  return (
    <div className="space-y-6">
      <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
        {data.intro}
      </p>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {data.sections.map((section) => (
          <section key={section.id} id={section.id} className="py-4 first:pt-2 last:pb-1 space-y-2 scroll-mt-20">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {p}
              </p>
            ))}
            {section.link && (
              <a
                href={getHref(section.link.route)}
                onClick={(e) => handleLink(e, section.link!.route)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline pt-0.5"
              >
                <span>{section.link.label}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </a>
            )}
          </section>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400">
        {APP_CONFIG.appName} · v{APP_CONFIG.version} (Schema v{APP_CONFIG.storageSchemaVersion})
      </div>
    </div>
  );
};

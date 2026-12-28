import React from 'react';
import { ArrowLeft, ExternalLink, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppRoute } from '../../types';
import { APP_CONFIG } from '../../config/app-config';
import { INFO_PAGES_COPY } from '../../localization/info-pages-strings';
import { AboutSection } from './AboutSection';
import { FaqSection } from './FaqSection';

interface InfoPagesProps {
  route: Extract<
    AppRoute,
    'privacy' | 'terms' | 'content-policy' | 'sources' | 'accessibility' | 'about' | 'faq' | 'whats-new'
  >;
}

export const InfoPages: React.FC<InfoPagesProps> = ({ route }) => {
  const { language, ex, t, navigate } = useApp();
  const copy = INFO_PAGES_COPY[language] || INFO_PAGES_COPY.en;

  const titleMap: Record<InfoPagesProps['route'], string> = {
    privacy: ex.privacyPolicyTitle,
    terms: ex.termsTitle,
    'content-policy': ex.contentPolicyTitle,
    sources: ex.sourcesCreditsTitle,
    accessibility: ex.accessibilityTitle,
    about: t.aboutTitle,
    faq: ex.faqTitle,
    'whats-new': ex.whatsNewTitle,
  };

  const needsLegalReview = route === 'privacy' || route === 'terms' || route === 'content-policy';

  return (
    <div className="w-full flex flex-col gap-5 pb-24">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('more')}
          className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer"
          aria-label={ex.previous}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{titleMap[route]}</h1>
      </div>

      {needsLegalReview && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold block">{ex.ownerReviewBadge}</span>
            <span className="block opacity-90">{copy.legalPendingNote}</span>
          </div>
        </div>
      )}

      <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {route === 'privacy' && (
          <>
            <p>{t.privacyNotice}</p>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.privacy.localHeading}</h2>
            <p>{copy.privacy.localBody}</p>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.privacy.networkHeading}</h2>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm">
              {copy.privacy.networkItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              {copy.versionLabel}: {APP_CONFIG.legalVersions.privacyPolicy}
            </p>
          </>
        )}

        {route === 'terms' && (
          <>
            {copy.terms.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="text-xs text-slate-500">
              {copy.versionLabel}: {APP_CONFIG.legalVersions.termsOfUse}
            </p>
          </>
        )}

        {route === 'content-policy' && (
          <>
            <p>{copy.contentPolicy.intro}</p>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm">
              {copy.contentPolicy.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              {copy.versionLabel}: {APP_CONFIG.legalVersions.contentPolicy}
            </p>
          </>
        )}

        {route === 'sources' && (
          <div className="space-y-3">
            {copy.sources.items.map((src) => (
              <div key={src.name} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <span>{src.name}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{src.note}</p>
              </div>
            ))}
          </div>
        )}

        {route === 'accessibility' && (
          <>
            <p>{copy.accessibility.intro}</p>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm">
              {copy.accessibility.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {route === 'about' && <AboutSection />}

        {route === 'faq' && <FaqSection />}

        {route === 'whats-new' && (
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm">
            {copy.whatsNew.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
};

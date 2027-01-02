import React, { useEffect } from 'react';
import { captureWindowScroll, restoreScrollSnapshot } from '../../services/navigation/scroll-restoration';
import {
  Calendar,
  Compass,
  Repeat,
  Download,
  Library,
  Settings,
  LifeBuoy,
  Shield,
  FileText,
  Scale,
  BookMarked,
  Accessibility,
  Info,
  HelpCircle,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VERIFIED_DUAS } from '../../data/verified-content';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface MenuItem {
  id: string;
  label: string;
  desc?: string;
  icon: React.FC<{ className?: string }>;
  onClick: () => void;
}

export const MoreView: React.FC = () => {
  const { navigate, toggleCalendar, setQiblaOpen, startTasbihSession, t, ex } = useApp();

  useEffect(() => {
    const cancel = restoreScrollSnapshot('more', { maxAttempts: 8 });
    return () => {
      cancel();
      captureWindowScroll('more');
    };
  }, []);

  const groups: Array<{ title: string; items: MenuItem[] }> = [
    {
      title: ex.groupWorship,
      items: [
        { id: 'calendar', label: t.navCalendar, desc: t.monthlyTimetable, icon: Calendar, onClick: toggleCalendar },
        { id: 'qibla', label: ex.qiblaCompass, desc: ex.qiblaAngleLabel, icon: Compass, onClick: () => setQiblaOpen(true) },
        {
          id: 'tasbih',
          label: t.launchInTasbih,
          desc: t.categoryPostPrayer,
          icon: Repeat,
          onClick: () => {
            const first = VERIFIED_DUAS.find((d) => d.category === 'post_prayer') || VERIFIED_DUAS[0];
            if (first) startTasbihSession(first);
          },
        },
      ],
    },
    {
      title: ex.groupReading,
      items: [
        { id: 'downloads', label: ex.downloadsTitle, icon: Download, onClick: () => navigate('downloads') },
        { id: 'library', label: ex.libraryTitle, icon: Library, onClick: () => navigate('library') },
      ],
    },
    {
      title: ex.groupPreferences,
      items: [
        { id: 'settings', label: t.settingsTitle, icon: Settings, onClick: () => navigate('settings') },
      ],
    },
    {
      title: ex.groupSupport,
      items: [
        { id: 'support', label: ex.supportTitle, icon: LifeBuoy, onClick: () => navigate('support') },
        { id: 'faq', label: ex.faqTitle, icon: HelpCircle, onClick: () => navigate('faq') },
      ],
    },
    {
      title: ex.groupInfo,
      items: [
        { id: 'sources', label: ex.sourcesCreditsTitle, icon: BookMarked, onClick: () => navigate('sources') },
        { id: 'content-policy', label: ex.contentPolicyTitle, icon: Scale, onClick: () => navigate('content-policy') },
        { id: 'privacy', label: ex.privacyPolicyTitle, icon: Shield, onClick: () => navigate('privacy') },
        { id: 'terms', label: ex.termsTitle, icon: FileText, onClick: () => navigate('terms') },
        { id: 'accessibility', label: ex.accessibilityTitle, icon: Accessibility, onClick: () => navigate('accessibility') },
        { id: 'whats-new', label: ex.whatsNewTitle, icon: Sparkles, onClick: () => navigate('whats-new') },
        { id: 'about', label: t.aboutTitle, icon: Info, onClick: () => navigate('about') },
      ],
    },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-5 pb-24 md:pb-10">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white px-1">
        {ex.moreTitle}
      </h1>

      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-1.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#57635f] dark:text-[#9aa8a3] px-1">
            {group.title}
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] shadow-xs divide-y divide-[#ece7dc] dark:divide-[#1d2b27] overflow-hidden">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="w-full px-4 py-3.5 min-h-[54px] flex items-center justify-between gap-3 hover:bg-[#f4f0e8]/70 dark:hover:bg-[#13201d] tap-press cursor-pointer text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#131b19] dark:text-[#eef2f0] truncate">
                        {item.label}
                      </div>
                      {item.desc && (
                        <div className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] truncate">
                          {item.desc}
                        </div>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                </button>
              );
            })}
            {group.title === ex.groupPreferences && <PWAInstallButton variant="menu" />}
          </div>
        </section>
      ))}
    </div>
  );
};

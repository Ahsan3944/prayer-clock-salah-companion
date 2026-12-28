import React from 'react';
import {
  Compass,
  MapPin,
  WifiOff,
  Home,
  BookOpen,
  ScrollText,
  HeartHandshake,
  Menu,
  Calendar,
  Globe,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { PrimaryTab, SupportedLanguage } from '../../types';
import { LANG_NATIVE_LABELS, SEO_LANGUAGES } from '../../seo/seo-config';

export const TopHeader: React.FC = () => {
  const {
    t,
    ex,
    language,
    setLanguage,
    activeLocation,
    route,
    navigate,
    toggleCalendar,
    isOnline,
    setQiblaOpen,
  } = useApp();

  const desktopNav: Array<{ id: PrimaryTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'quran', label: ex.navQuran, icon: BookOpen },
    { id: 'hadith', label: t.navHadith, icon: ScrollText },
    { id: 'dua', label: ex.navDua, icon: HeartHandshake },
    { id: 'more', label: ex.navMore, icon: Menu },
  ];

  // Calendar is a dedicated toggle utility — never falsely highlight More when open
  const isRouteUnderMore = !['home', 'quran', 'hadith', 'dua', 'calendar'].includes(route);
  const isCalendarActive = route === 'calendar';

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 h-12 sm:h-14 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-1.5 sm:gap-2 text-start cursor-pointer min-w-0 min-h-[40px]"
        >
          <img src="./icon.svg" alt="" className="w-5 h-5 sm:w-6 sm:h-6 rounded-md shrink-0" aria-hidden="true" />
          <span className="text-sm sm:text-base md:text-lg font-bold tracking-tight text-emerald-800 dark:text-emerald-400 truncate max-w-[116px] sm:max-w-none">
            {t.appName}
          </span>
        </button>

        {/* Desktop 5-item navigation */}
        <nav aria-label="Primary Desktop" className="hidden md:flex items-center gap-1">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === 'more' ? isRouteUnderMore : route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right utilities */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('settings', 'location')}
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors max-w-[136px] cursor-pointer"
            title={t.activeLocation}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{activeLocation.name}</span>
          </button>

          {/* Compact Accessible Language Switcher */}
          <label className="relative inline-flex items-center min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-1.5 sm:px-2 gap-1 text-slate-700 dark:text-slate-200 cursor-pointer">
            <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              aria-label={t.selectLanguage}
              className="bg-transparent text-[11px] font-semibold focus:outline-none cursor-pointer pr-0.5 max-w-[60px] sm:max-w-[78px]"
            >
              {SEO_LANGUAGES.map((code) => (
                <option key={code} value={code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {LANG_NATIVE_LABELS[code]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={toggleCalendar}
            aria-pressed={isCalendarActive}
            aria-current={isCalendarActive ? 'page' : undefined}
            className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg transition-colors cursor-pointer ${
              isCalendarActive
                ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={t.navCalendar}
            aria-label={t.navCalendar}
          >
            <Calendar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setQiblaOpen(true)}
            className="inline-flex items-center justify-center gap-1 min-h-[36px] min-w-[36px] sm:px-2.5 rounded-lg text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer whitespace-nowrap"
            title={ex.qiblaCompass}
            aria-label={ex.qiblaCompass}
          >
            <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="hidden sm:inline">{ex.qiblaCompass}</span>
          </button>

          {!isOnline && (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 px-1.5 py-1 rounded-md whitespace-nowrap"
              title={ex.offline}
              aria-label={ex.offline}
            >
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{ex.offline}</span>
            </span>
          )}

          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>
        </div>
      </div>
    </header>
  );
};

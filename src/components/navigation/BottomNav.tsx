import React from 'react';
import { Home, BookOpen, ScrollText, HeartHandshake, Menu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PrimaryTab } from '../../types';

export const BottomNav: React.FC = () => {
  const { route, navigate, t, ex } = useApp();

  const items: Array<{ id: PrimaryTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'quran', label: ex.navQuran, icon: BookOpen },
    { id: 'hadith', label: t.navHadith, icon: ScrollText },
    { id: 'dua', label: ex.navDua, icon: HeartHandshake },
    { id: 'more', label: ex.navMore, icon: Menu },
  ];

  const isRouteUnderMore = ![
    'home',
    'quran',
    'hadith',
    'dua',
    'calendar',
  ].includes(route);

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-safe md:hidden"
    >
      <div className="flex items-stretch justify-around max-w-lg mx-auto h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === 'more' ? isRouteUnderMore : route === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25px]' : 'stroke-[1.75px]'}`} />
              <span className="text-[11px] font-medium whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

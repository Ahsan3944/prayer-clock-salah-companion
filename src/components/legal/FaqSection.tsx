import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, ArrowRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  FAQ_UI_LABELS,
  FaqCategoryId,
} from '../../data/faq-content';
import { appRouteToPublicSlug, buildPublicPath } from '../../seo/seo-config';
import { localizeDigits } from '../../services/prayer-service';
import { AppRoute } from '../../types';

export const FaqSection: React.FC = () => {
  const { language, accessibilityPrefs, navigate } = useApp();
  const labels = FAQ_UI_LABELS[language] || FAQ_UI_LABELS.en;
  const fmtNum = (n: number) => localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId | 'all'>('all');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([FAQ_ITEMS[0].id]));

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      const question = (item.question[language] || item.question.en).toLowerCase();
      const answer = (item.answer[language] || item.answer.en).toLowerCase();
      return (
        question.includes(q) ||
        answer.includes(q) ||
        item.question.en.toLowerCase().includes(q) ||
        item.answer.en.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory, language]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setOpenIds(new Set(filteredItems.map((i) => i.id)));
  const collapseAll = () => setOpenIds(new Set());

  const getHref = (route: AppRoute) => {
    const slug = appRouteToPublicSlug(route);
    return slug !== null ? buildPublicPath(language, slug) : `#/${route}`;
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(route, undefined, { scrollToTop: true });
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full ps-9 pe-9 py-2.5 min-h-[42px] rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute end-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Row */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="FAQ categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-emerald-700 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {labels.allCategories}
        </button>
        {FAQ_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {cat.label[language] || cat.label.en}
          </button>
        ))}
      </div>

      {/* Count + Expand/Collapse Controls */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          {fmtNum(filteredItems.length)} {labels.countSuffix}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={expandAll}
            className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {labels.expandAll}
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="font-semibold text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
          >
            {labels.collapseAll}
          </button>
        </div>
      </div>

      {/* Accessible Accordion List */}
      {filteredItems.length === 0 ? (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
          {labels.noResults}
        </p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {filteredItems.map((item) => {
            const isOpen = openIds.has(item.id);
            const panelId = `faq-panel-${item.id}`;
            const btnId = `faq-btn-${item.id}`;
            return (
              <div key={item.id} id={item.id} className="scroll-mt-20">
                <h2 className="m-0">
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-start font-semibold text-xs sm:text-sm text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <span>{item.question[language] || item.question.en}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-emerald-700 dark:text-emerald-400' : ''
                      }`}
                    />
                  </button>
                </h2>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="pb-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <p>{item.answer[language] || item.answer.en}</p>
                  {item.link && (
                    <a
                      href={getHref(item.link.route)}
                      onClick={(e) => handleLink(e, item.link!.route)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>{item.link.label[language] || item.link.label.en}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

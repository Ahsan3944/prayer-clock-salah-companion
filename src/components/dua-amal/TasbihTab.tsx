import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, History, Play, Repeat, Target, Vibrate } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DUA_LIBRARY } from '../../data/dua-library';
import { DuaAmalRecord, DuaEntry, SupportedLanguage, TasbihSession } from '../../types';
import { getAllTasbihSessions } from '../../services/storage';
import { localizeDigits } from '../../services/prayer-service';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { TasbihCounterModal } from './TasbihCounterModal';
import {
  SAVED_ORDER_EVENT,
  hasSavedEntry,
  readSavedOrder,
  toggleUnifiedSaved,
} from '../../services/storage/saved-order';

export interface TasbihPresetDef {
  id: string; // canonical saved ID: e.g. 'tasbih:method_596a'
  shortId: string;
  title: string;
  subtitle: string;
  items: DuaEntry[];
}

export function buildTasbihPresets(
  language: SupportedLanguage,
  fmtNum: (n: number | string) => string
): TasbihPresetDef[] {
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;

  const postSalah596a: DuaEntry[] = [
    'dua_tasbih_fatima_subhanallah',
    'dua_tasbih_fatima_alhamdulillah',
    'dua_tasbih_fatima_allahuakbar',
  ]
    .map((id) => DUA_LIBRARY.find((d) => d.id === id))
    .filter((d): d is DuaEntry => Boolean(d));

  const postSalah597a: DuaEntry[] = (() => {
    const sub = DUA_LIBRARY.find((d) => d.id === 'dua_tasbih_fatima_subhanallah');
    const hamd = DUA_LIBRARY.find((d) => d.id === 'dua_tasbih_fatima_alhamdulillah');
    const akb = DUA_LIBRARY.find((d) => d.id === 'dua_tasbih_fatima_allahuakbar');
    const end = DUA_LIBRARY.find((d) => d.id === 'dua_post_salah_concluding_597a');
    if (!sub || !hamd || !akb || !end) return [];
    return [
      sub,
      hamd,
      {
        ...akb,
        prescribedCount: 33,
        reference: 'Sahih Muslim 597a',
        sourceReference: 'Sahih Muslim 597a',
      },
      end,
    ];
  })();

  const morning100 = DUA_LIBRARY.find((d) => d.id === 'dua_morning_subhanallah_bihamdihi_100');
  const dailyIstighfar = DUA_LIBRARY.find((d) => d.id === 'dua_repentance_short');

  return [
    {
      id: 'tasbih:method_596a',
      shortId: 'method_596a',
      title: ds.methodVariantA,
      subtitle: `${fmtNum(33)} + ${fmtNum(33)} + ${fmtNum(34)} · Sahih Muslim 596a`,
      items: postSalah596a,
    },
    {
      id: 'tasbih:method_597a',
      shortId: 'method_597a',
      title: ds.methodVariantB,
      subtitle: `${fmtNum(33)} + ${fmtNum(33)} + ${fmtNum(33)} + ${fmtNum(1)} · Sahih Muslim 597a`,
      items: postSalah597a,
    },
    ...(morning100
      ? [
          {
            id: 'tasbih:morning_100',
            shortId: 'morning_100',
            title: morning100.title[language] || morning100.title.en,
            subtitle: `${fmtNum(100)}× · ${morning100.reference}`,
            items: [morning100],
          },
        ]
      : []),
    ...(dailyIstighfar
      ? [
          {
            id: 'tasbih:istighfar_70',
            shortId: 'istighfar_70',
            title: dailyIstighfar.title[language] || dailyIstighfar.title.en,
            subtitle: `${fmtNum(70)}× · ${dailyIstighfar.reference}`,
            items: [dailyIstighfar],
          },
        ]
      : []),
  ];
}

interface TasbihTabProps {
  initialPresetId?: string | null;
  onInitialPresetConsumed?: () => void;
}

export const TasbihTab: React.FC<TasbihTabProps> = ({
  initialPresetId,
  onInitialPresetConsumed,
}) => {
  const { language, prayerSettings, updatePrayerSettings, accessibilityPrefs } = useApp();
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [sessionItems, setSessionItems] = useState<DuaAmalRecord[] | null>(null);
  const [customTarget, setCustomTarget] = useState('33');
  const [recentSessions, setRecentSessions] = useState<TasbihSession[]>([]);
  const [savedOrderVersion, setSavedOrderVersion] = useState(0);

  useEffect(() => {
    const onUpdate = () => setSavedOrderVersion((v) => v + 1);
    window.addEventListener(SAVED_ORDER_EVENT, onUpdate);
    return () => window.removeEventListener(SAVED_ORDER_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    getAllTasbihSessions()
      .then((all) => setRecentSessions(all.slice(0, 6)))
      .catch(() => {});
  }, [sessionItems]);

  const presets = useMemo(
    () => buildTasbihPresets(language, fmtNum),
    [language, accessibilityPrefs.localizedNumerals]
  );

  useEffect(() => {
    if (!initialPresetId) return;
    const match = presets.find((p) => p.id === initialPresetId || p.shortId === initialPresetId);
    if (match) {
      setSessionItems(match.items);
    }
    onInitialPresetConsumed?.();
  }, [initialPresetId, presets, onInitialPresetConsumed]);

  const savedOrder = useMemo(() => {
    void savedOrderVersion;
    return readSavedOrder();
  }, [savedOrderVersion]);

  const handleOpenCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Math.max(1, Math.min(9999, parseInt(customTarget, 10) || 33));
    const customItem: DuaAmalRecord = {
      id: `custom_tasbih_${target}`,
      category: 'daily',
      title: {
        en: ds.customCountLabel,
        bn: ds.customCountLabel,
        hi: ds.customCountLabel,
        ur: ds.customCountLabel,
        ar: ds.customCountLabel,
      },
      arabicText: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
      transliteration: 'Open Dhikr',
      translations: {
        en: ds.tasbihSubtitle,
        bn: ds.tasbihSubtitle,
        hi: ds.tasbihSubtitle,
        ur: ds.tasbihSubtitle,
        ar: ds.tasbihSubtitle,
      },
      meaning: {
        en: ds.tasbihSubtitle,
        bn: ds.tasbihSubtitle,
        hi: ds.tasbihSubtitle,
        ur: ds.tasbihSubtitle,
        ar: ds.tasbihSubtitle,
      },
      sourceReference: 'General Dhikr',
      prescribedCount: target,
      verified: true,
    };
    setSessionItems([customItem]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{ds.tasbihTitle}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ds.tasbihSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => updatePrayerSettings({ vibrationEnabled: !prayerSettings.vibrationEnabled })}
          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer shrink-0 ${
            prayerSettings.vibrationEnabled
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
          }`}
        >
          <Vibrate className="w-3.5 h-3.5" />
          <span>{ds.vibrateToggle}</span>
        </button>
      </div>

      {/* Verified Presets */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          {ds.selectPresetLabel}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {presets.map((p) => {
            const isSaved = hasSavedEntry(savedOrder, p.id);
            return (
              <div
                key={p.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 flex items-center justify-between gap-2 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSessionItems(p.items)}
                  className="min-w-0 flex-1 text-start cursor-pointer"
                >
                  <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {p.subtitle}
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleUnifiedSaved(p.id, 'tasbih')}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? ds.removeSavedLabel : p.title}
                    className={`min-h-[36px] min-w-[36px] rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionItems(p.items)}
                    aria-label={p.title}
                    className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Counter */}
      <form
        onSubmit={handleOpenCustom}
        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
          <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{ds.customCountLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            max="9999"
            value={customTarget}
            onChange={(e) => setCustomTarget(e.target.value)}
            className="w-20 min-h-[40px] px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white"
            aria-label={ds.customCountLabel}
          />
          <button
            type="submit"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{ds.openFreeTasbih}</span>
          </button>
        </div>
      </form>

      {/* Recent Sessions */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          <History className="w-3.5 h-3.5" />
          <span>{ds.recentSessionsHeading}</span>
        </div>
        {recentSessions.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            {ds.noTasbihHistory}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {recentSessions.map((s) => (
              <div key={s.sessionId} className="px-4 py-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {s.items[0]?.title || s.sessionId}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(s.lastUpdatedAt).toLocaleDateString()}
                  </div>
                </div>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                  {fmtNum(s.items.reduce((sum, i) => sum + i.currentCount, 0))}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {sessionItems && (
        <TasbihCounterModal
          initialItem={null}
          allSessionItems={sessionItems}
          onClose={() => setSessionItems(null)}
        />
      )}
    </div>
  );
};

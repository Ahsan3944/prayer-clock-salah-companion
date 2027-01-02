import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  Compass,
  ExternalLink,
  HandCoins,
  Heart,
  HeartHandshake,
  Repeat,
  Shield,
  Sparkles,
  Sun,
  Users,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AMAL_THEMES,
  AmalExtraPracticeDef,
  AmalThemeId,
  getAmalExtraPracticeById,
} from '../../data/amal-categories';
import { getDuaById } from '../../data/dua-library';
import { hasAnyVerifiedAudioForDua } from '../../data/islamhouse-audio';
import { EDUCATION_UI_STRINGS } from '../../localization/education-strings';
import { DUA_UI_STRINGS } from '../../localization/dua-strings';
import { localizeDigits } from '../../services/prayer-service';
import { localizeHadithGrade } from '../../services/content/display-labels';
import { DuaAmalRecord } from '../../types';
import { VerifiedAudioPlayer } from '../common/VerifiedAudioPlayer';
import { CollapsibleNote } from '../common/CollapsibleNote';
import { TasbihCounterModal } from './TasbihCounterModal';
import {
  SAVED_ORDER_EVENT,
  hasSavedEntry,
  readSavedOrder,
  removeSavedEntry,
  toggleUnifiedSaved,
  writeSavedOrder,
} from '../../services/storage/saved-order';

interface AmalPanelProps {
  onBack?: () => void;
  onOpenDua: (duaId: string) => void;
  onOpenEducation?: () => void;
  onStartPostSalah?: () => void;
  isPrimaryTab?: boolean;
  selectedThemeId?: AmalThemeId | null;
  onSelectTheme?: (themeId: AmalThemeId | null) => void;
  initialPracticeId?: string | null;
  onInitialPracticeConsumed?: () => void;
}

const THEME_ICONS: Record<AmalThemeId, React.FC<{ className?: string }>> = {
  debt_relief: HandCoins,
  halal_livelihood: Compass,
  protection_hardship: Shield,
  dignity_steadfastness: Sparkles,
  seeking_forgiveness: Repeat,
  gratitude: Sun,
  family: Users,
  daily_dhikr: Heart,
};

export const AmalPanel: React.FC<AmalPanelProps> = ({
  onBack,
  onOpenDua,
  onOpenEducation,
  onStartPostSalah,
  isPrimaryTab = false,
  selectedThemeId: controlledThemeId,
  onSelectTheme,
  initialPracticeId,
  onInitialPracticeConsumed,
}) => {
  const { language, accessibilityPrefs, bookmarks, handleToggleBookmark } = useApp();
  const es = EDUCATION_UI_STRINGS[language] || EDUCATION_UI_STRINGS.en;
  const ds = DUA_UI_STRINGS[language] || DUA_UI_STRINGS.en;
  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  const [internalThemeId, setInternalThemeId] = useState<AmalThemeId | null>(null);
  const selectedThemeId = controlledThemeId !== undefined ? controlledThemeId : internalThemeId;
  const setSelectedThemeId = (next: AmalThemeId | null) => {
    if (onSelectTheme) {
      onSelectTheme(next);
    } else {
      setInternalThemeId(next);
    }
  };

  const [activePracticeId, setActivePracticeId] = useState<string | null>(null);
  const [counterSessionItems, setCounterSessionItems] = useState<DuaAmalRecord[] | null>(null);
  const [savedOrderVersion, setSavedOrderVersion] = useState(0);

  useEffect(() => {
    const onUpdate = () => setSavedOrderVersion((v) => v + 1);
    window.addEventListener(SAVED_ORDER_EVENT, onUpdate);
    return () => window.removeEventListener(SAVED_ORDER_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    if (!initialPracticeId) return;
    const practice = getAmalExtraPracticeById(initialPracticeId);
    if (practice) {
      setSelectedThemeId(practice.themeId);
      setActivePracticeId(practice.id);
    }
    onInitialPracticeConsumed?.();
  }, [initialPracticeId, onInitialPracticeConsumed]);

  const savedOrder = useMemo(() => {
    void savedOrderVersion;
    return readSavedOrder();
  }, [savedOrderVersion]);

  const selectedTheme = selectedThemeId
    ? AMAL_THEMES.find((th) => th.id === selectedThemeId) || null
    : null;
  const activePractice: AmalExtraPracticeDef | undefined = activePracticeId
    ? getAmalExtraPracticeById(activePracticeId)
    : undefined;

  const handleToggleExtraBookmark = (practiceId: string) => {
    toggleUnifiedSaved(practiceId, 'amal');
  };

  const handleToggleDuaBookmark = (e: React.MouseEvent, duaId: string) => {
    e.stopPropagation();
    const wasSaved = bookmarks.includes(duaId);
    handleToggleBookmark(duaId, 'dua');
    if (wasSaved) {
      writeSavedOrder(removeSavedEntry(readSavedOrder(), duaId));
    } else if (!hasSavedEntry(readSavedOrder(), duaId)) {
      toggleUnifiedSaved(duaId, 'dua');
    }
  };

  const handleLaunchPracticeTasbih = (practice: AmalExtraPracticeDef) => {
    const rec: DuaAmalRecord = {
      id: practice.id,
      category: 'daily',
      title: practice.title,
      arabicText: practice.arabicText,
      transliteration: practice.transliteration[language] || practice.transliteration.en,
      translations: practice.translation,
      meaning: practice.virtue,
      sourceReference: practice.reference,
      prescribedCount: practice.recommendedCount ?? null,
      verified: true,
    };
    setCounterSessionItems([rec]);
  };

  // Detailed card view for standalone authenticated Amal practice (e.g., Daily 100x Tawhid)
  if (activePractice) {
    const isSaved = hasSavedEntry(savedOrder, activePractice.id);
    return (
      <div className="space-y-3 animate-soft-fade">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActivePracticeId(null)}
            className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer tap-press"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{selectedTheme ? selectedTheme.title[language] || selectedTheme.title.en : es.amalAllThemes}</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleExtraBookmark(activePractice.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? es.savedLabel : es.saveLabel}
            className={`min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-emerald-800 text-white border-emerald-700'
                : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#35423e] dark:text-[#c7d3cf]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <article className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] space-y-4">
          <header className="space-y-2 pb-3 border-b border-[#ece7dc] dark:border-[#1d2b27]">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60">
                {localizeHadithGrade(activePractice.grade, language)}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70">
                {ds.optionalPracticeBadge}
              </span>
              {activePractice.recommendedCount && (
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                  {fmtNum(activePractice.recommendedCount)}×
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
              {activePractice.title[language] || activePractice.title.en}
            </h2>
            <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{activePractice.reference}</p>
          </header>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2.5">
            <p
              dir="rtl"
              lang="ar"
              className="font-amiri text-xl sm:text-2xl text-[#131b19] dark:text-[#eef2f0] leading-[2.2] text-end select-text"
            >
              {activePractice.arabicText}
            </p>
            {language !== 'ar' && (
              <p className="text-xs sm:text-sm font-medium italic text-emerald-700 dark:text-emerald-400">
                {activePractice.transliteration[language] || activePractice.transliteration.en}
              </p>
            )}
            <p className="text-sm text-[#131b19] dark:text-[#eef2f0] leading-relaxed select-text">
              {activePractice.translation[language] || activePractice.translation.en}
            </p>
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
            <p>
              <strong className="text-[#131b19] dark:text-[#eef2f0]">{ds.whenToRecite}: </strong>
              {activePractice.whenToRecite[language] || activePractice.whenToRecite.en}
            </p>
            <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50">
              <strong className="text-emerald-900 dark:text-emerald-300">{ds.virtueLabel}: </strong>
              {activePractice.virtue[language] || activePractice.virtue.en}
            </div>
            <p>
              <strong className="text-[#131b19] dark:text-[#eef2f0]">{ds.guidanceLabel}: </strong>
              {activePractice.actionNote[language] || activePractice.actionNote.en}
            </p>
          </div>

          {activePractice.verifiedAudio && activePractice.verifiedAudio.length > 0 && (
            <VerifiedAudioPlayer sources={activePractice.verifiedAudio} compact />
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleLaunchPracticeTasbih(activePractice)}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>{ds.countInTasbih}</span>
            </button>
            <a
              href={activePractice.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#131b19] dark:text-[#eef2f0] text-xs font-semibold hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{ds.openSourceLink}</span>
            </a>
          </div>

          <CollapsibleNote title={ds.optionalPracticeBadge}>
            <p>
              {activePractice.optionalNotice[language] || activePractice.optionalNotice.en}
            </p>
          </CollapsibleNote>
        </article>

        {counterSessionItems && (
          <TasbihCounterModal
            initialItem={null}
            allSessionItems={counterSessionItems}
            onClose={() => setCounterSessionItems(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-soft-fade">
      {/* Navigation row */}
      {(selectedTheme || (!isPrimaryTab && onBack)) && (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (selectedTheme) {
                setSelectedThemeId(null);
              } else if (onBack) {
                onBack();
              }
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer tap-press"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{selectedTheme ? es.amalAllThemes : es.amalBackLabel}</span>
          </button>
        </div>
      )}

      {!selectedTheme ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0]">
                {es.amalTitle}
              </h2>
              <p className="text-xs text-[#57635f] dark:text-[#9aa8a3]">{es.amalSubtitle}</p>
            </div>
            {(onStartPostSalah || onOpenEducation) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {onStartPostSalah && (
                  <button
                    type="button"
                    onClick={onStartPostSalah}
                    className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] text-xs font-semibold text-[#131b19] dark:text-[#eef2f0] inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-500"
                  >
                    <Repeat className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{ds.tabTasbih}</span>
                  </button>
                )}
                {onOpenEducation && (
                  <button
                    type="button"
                    onClick={onOpenEducation}
                    className="min-h-[36px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-500"
                  >
                    <span>{ds.browseAllDuasInEducation}</span>
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AMAL_THEMES.map((theme) => {
              const Icon = THEME_ICONS[theme.id] || Sparkles;
              const itemCount = theme.duaIds.length + (theme.extraPracticeIds?.length || 0);
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedThemeId(theme.id)}
                  className="w-full p-4 min-h-[82px] rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] hover:border-emerald-500/70 transition-colors cursor-pointer text-start flex items-center justify-between gap-3 tap-press"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                        {theme.title[language] || theme.title.en}
                      </h3>
                      <p className="text-[11.5px] text-[#57635f] dark:text-[#9aa8a3] leading-snug line-clamp-2">
                        {theme.description[language] || theme.description.en}
                      </p>
                      <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums pt-0.5">
                        {fmtNum(itemCount)} {ds.itemsCount}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#57635f] dark:text-[#9aa8a3] shrink-0 rtl:rotate-180" />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="px-0.5 space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-[#131b19] dark:text-[#eef2f0]">
              {selectedTheme.title[language] || selectedTheme.title.en}
            </h2>
            <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] leading-relaxed">
              {selectedTheme.description[language] || selectedTheme.description.en}
            </p>
            <p className="text-xs text-[#35423e] dark:text-[#c7d3cf] leading-relaxed pt-1">
              {selectedTheme.guidanceNote[language] || selectedTheme.guidanceNote.en}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] divide-y divide-[#ece7dc] dark:divide-[#1d2b27] overflow-hidden">
            {/* Standalone optional authenticated Amal practices (e.g., 100x Tawhid formula) */}
            {(selectedTheme.extraPracticeIds || []).map((practiceId) => {
              const practice = getAmalExtraPracticeById(practiceId);
              if (!practice) return null;
              const isSaved = hasSavedEntry(savedOrder, practice.id);
              return (
                <div
                  key={practice.id}
                  className="px-4 py-3.5 min-h-[62px] flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#13201d] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setActivePracticeId(practice.id)}
                    className="min-w-0 flex-1 text-start space-y-1 cursor-pointer"
                  >
                    <h3 className="text-sm font-semibold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                      {practice.title[language] || practice.title.en}
                    </h3>
                    <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {localizeHadithGrade(practice.grade, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{practice.reference}</span>
                      {practice.recommendedCount ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{fmtNum(practice.recommendedCount)}×</span>
                        </>
                      ) : null}
                      {practice.verifiedAudio?.length ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400">
                            <Volume2 className="w-3 h-3" />
                            <span>Audio</span>
                          </span>
                        </>
                      ) : null}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleExtraBookmark(practice.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? es.savedLabel : es.saveLabel}
                    className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border shrink-0 cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#57635f] dark:text-[#9aa8a3]'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePracticeId(practice.id)}
                    aria-label={practice.title[language] || practice.title.en}
                    className="p-1 text-[#57635f] dark:text-[#9aa8a3] shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              );
            })}

            {/* Canonical Dua links inside this Amal theme */}
            {selectedTheme.duaIds.map((id) => {
              const dua = getDuaById(id);
              if (!dua) return null;
              const isSaved = bookmarks.includes(id) || hasSavedEntry(savedOrder, id);
              const hasAudio = hasAnyVerifiedAudioForDua(id);
              return (
                <div
                  key={id}
                  className="px-4 py-3.5 min-h-[62px] flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#13201d] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDua(id)}
                    className="min-w-0 flex-1 text-start space-y-1 cursor-pointer"
                  >
                    <h3 className="text-sm font-semibold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                      {dua.title[language] || dua.title.en}
                    </h3>
                    <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {localizeHadithGrade(dua.grade, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{dua.reference}</span>
                      {dua.prescribedCount ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{fmtNum(dua.prescribedCount)}×</span>
                        </>
                      ) : null}
                      {hasAudio ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400">
                            <Volume2 className="w-3 h-3" />
                            <span>Audio</span>
                          </span>
                        </>
                      ) : null}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleToggleDuaBookmark(e, id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? es.savedLabel : es.saveLabel}
                    className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border shrink-0 cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-emerald-800 text-white border-emerald-700'
                        : 'bg-white dark:bg-[#0f1715] border-[#e6e1d6] dark:border-[#1d2b27] text-[#57635f] dark:text-[#9aa8a3]'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDua(id)}
                    aria-label={dua.title[language] || dua.title.en}
                    className="p-1 text-[#57635f] dark:text-[#9aa8a3] shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {counterSessionItems && (
        <TasbihCounterModal
          initialItem={null}
          allSessionItems={counterSessionItems}
          onClose={() => setCounterSessionItems(null)}
        />
      )}
    </div>
  );
};

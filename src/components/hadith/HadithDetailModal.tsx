import React from 'react';
import { useApp } from '../../context/AppContext';
import { HadithRecord } from '../../types';
import {
  resolveMultipleHadithReferences,
  resolvePrimaryHadithReference,
} from '../../services/content/hadith-references';
import { UI_LABELS } from '../../services/content/display-labels';
import { isTtsSupported } from '../../services/providers/quran-audio-adapter';
import { audioPlayer } from '../../services/audio/audio-player';
import { HadithBookReader } from './HadithBookReader';

interface HadithDetailModalProps {
  hadith: HadithRecord | null;
  allHadiths?: HadithRecord[];
  onSelectHadith?: (hadith: HadithRecord) => void;
  onClose: () => void;
}

/**
 * Curated Verified Hadith detail routed through the dedicated full-screen HadithBookReader.
 * Preserves component name and props so all existing callers work seamlessly.
 */
export const HadithDetailModal: React.FC<HadithDetailModalProps> = ({
  hadith,
  allHadiths,
  onSelectHadith,
  onClose,
}) => {
  const {
    language,
    t,
    ex,
    accessibilityPrefs,
    resolvedTheme,
    updateAccessibilityPrefs,
    bookmarks,
    handleToggleBookmark,
    notify,
    openReportModal,
  } = useApp();

  if (!hadith) return null;

  const list = allHadiths && allHadiths.length > 0 ? allHadiths : [hadith];
  const currentIdx = list.findIndex((h) => h.id === hadith.id);
  const canPrev = currentIdx > 0 && Boolean(onSelectHadith);
  const canNext = currentIdx >= 0 && currentIdx < list.length - 1 && Boolean(onSelectHadith);

  const isBookmarked = bookmarks.includes(hadith.id);
  const collectionName = hadith.collectionName[language] || hadith.collectionName.en;
  const chapter = hadith.chapterTitle[language] || hadith.chapterTitle.en;

  const primaryTranslation =
    language === 'ar'
      ? undefined
      : hadith.translations[language] || '';
  const showSecondaryEnglish =
    Boolean(hadith.translations.en) &&
    (language === 'bn' || language === 'hi' || language === 'ur');

  const primaryRef = resolvePrimaryHadithReference({
    collection: hadith.collection,
    hadithNumber: hadith.hadithNumber,
    reference: hadith.reference,
  });
  const allRefs = resolveMultipleHadithReferences(hadith.reference);
  const sourceLinks = (allRefs.length > 0 ? allRefs : [primaryRef])
    .filter((ref): ref is typeof ref & { url: string } => Boolean(ref.url))
    .map((ref) => ({ label: ref.referenceText, url: ref.url }));

  const primaryLabel =
    language === 'bn'
      ? t.bengaliTranslation
      : language === 'hi'
      ? t.hindiTranslation
      : language === 'ur'
      ? t.urduTranslation
      : t.englishTranslation;

  const labels = UI_LABELS[language] || UI_LABELS.en;
  const ttsText = primaryTranslation || hadith.translations.en || '';

  return (
    <HadithBookReader
      open
      language={language}
      useLocalDigits={accessibilityPrefs.localizedNumerals}
      resolvedTheme={resolvedTheme}
      onThemeChange={(mode) => updateAccessibilityPrefs({ theme: mode })}
      onClose={onClose}
      collectionLabel={collectionName}
      bookTitle={chapter}
      canonicalNumber={hadith.hadithNumber}
      heading={chapter}
      arabicText={hadith.arabicText}
      primaryTranslation={primaryTranslation}
      primaryTranslationLabel={primaryLabel}
      secondaryTranslation={showSecondaryEnglish ? hadith.translations.en : undefined}
      secondaryTranslationLabel={t.englishTranslation}
      translationUnavailableText={t.translationNotAvailable}
      grade={hadith.grading}
      narratorOrGrader={hadith.grader}
      referenceText={hadith.reference}
      sourceLinks={sourceLinks}
      isBookmarked={isBookmarked}
      onToggleBookmark={() => handleToggleBookmark(hadith.id, 'hadith')}
      onListen={
        isTtsSupported() && language !== 'ar' && ttsText
          ? () =>
              audioPlayer.playTrack(
                {
                  id: `hadith_tts_${hadith.id}_${language}`,
                  kind: 'tts_reading',
                  title: `${collectionName} #${hadith.hadithNumber}`,
                  subtitle: `${chapter} · ${labels.readAloud}`,
                  url: ttsText,
                  language,
                  sourceLabel: labels.syntheticTtsLabel,
                  provider: 'tts',
                  hadithId: hadith.id,
                  phase: 'tts',
                },
                labels.syntheticTtsNotice
              )
          : undefined
      }
      listenLabel={ex.deviceTtsNotice}
      onReport={() =>
        openReportModal({
          category: 'hadith_content',
          subject: `${collectionName} #${hadith.hadithNumber}`,
          contentRef: hadith.reference,
          provider: 'Curated Verified Collection',
        })
      }
      onNotify={notify}
      pageIndex={currentIdx >= 0 && list.length > 1 ? currentIdx : undefined}
      totalCount={list.length > 1 ? list.length : undefined}
      canPrev={canPrev}
      canNext={canNext}
      onPrev={() => {
        if (canPrev && onSelectHadith) onSelectHadith(list[currentIdx - 1]);
      }}
      onNext={() => {
        if (canNext && onSelectHadith) onSelectHadith(list[currentIdx + 1]);
      }}
      pageKey={`curated:${hadith.id}`}
    />
  );
};

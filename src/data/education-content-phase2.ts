import { StructuredEducationLesson, VerifiedAudioSource } from './education-types-phase2';
import { PHASE2_CORE_ARTICLES } from './education-articles-core';
import { PHASE2_LIFE_ARTICLES } from './education-articles-life';
import { PHASE2_RECITATIONS_AND_DAILY_LESSONS } from './education-salah-recitations';
import { PHASE2_PURDAH_AND_PURITY_LESSONS } from './education-articles-purdah-purity';
import { PHASE2_RAMADAN_AND_QURBANI_LESSONS } from './education-articles-ramadan-qurbani';
import { PHASE2_RIGHTS_AND_MUNAJAT_LESSONS } from './education-articles-rights-munajat';
import { KALIMA_AUDIO_SOURCES, PHASE2_EXTENDED_KALIMA_LESSONS } from './education-kalimas-audio';
import { PHASE2_ADHAN_TEACHING_LESSONS } from './education-articles-adhan';
import { PHASE2_JANAZA_LESSONS } from './education-articles-janaza';
import { getVerifiedAudioForStructuredLesson } from './islamhouse-audio';

export type {
  EducationStructuredSection,
  EducationTableData,
  StructuredEducationLesson,
  StructuredGradingKind,
  VerifiedAudioSource,
} from './education-types-phase2';

function withAudio(
  lesson: StructuredEducationLesson,
  extraAudio: VerifiedAudioSource[]
): StructuredEducationLesson {
  if (!extraAudio.length) return lesson;
  const existing = lesson.verifiedAudio || [];
  const merged = [...existing];
  for (const a of extraAudio) {
    if (!merged.some((m) => m.id === a.id)) merged.push(a);
  }
  return { ...lesson, verifiedAudio: merged };
}

const RAW_LESSONS: Record<string, StructuredEducationLesson> = {
  ...PHASE2_CORE_ARTICLES,
  ...PHASE2_LIFE_ARTICLES,
  ...PHASE2_RECITATIONS_AND_DAILY_LESSONS,
  ...PHASE2_PURDAH_AND_PURITY_LESSONS,
  ...PHASE2_RAMADAN_AND_QURBANI_LESSONS,
  ...PHASE2_RIGHTS_AND_MUNAJAT_LESSONS,
  ...PHASE2_EXTENDED_KALIMA_LESSONS,
  ...PHASE2_ADHAN_TEACHING_LESSONS,
  ...PHASE2_JANAZA_LESSONS,
};

export const PHASE2_STRUCTURED_LESSONS: Record<string, StructuredEducationLesson> = Object.fromEntries(
  Object.entries(RAW_LESSONS).map(([id, lesson]) => {
    const extra: VerifiedAudioSource[] = [...getVerifiedAudioForStructuredLesson(id)];
    if (id === 'kalima_1_tayyibah') extra.unshift(KALIMA_AUDIO_SOURCES[1]);
    if (id === 'kalima_2_shahadah') extra.unshift(KALIMA_AUDIO_SOURCES[2]);
    return [id, withAudio(lesson, extra)];
  })
);

export function getPhase2StructuredLesson(id: string): StructuredEducationLesson | undefined {
  return PHASE2_STRUCTURED_LESSONS[id];
}

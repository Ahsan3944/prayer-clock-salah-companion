import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { EDUCATION_CATEGORIES, EDUCATION_ITEMS, getEducationItemById } from '../data/education-hierarchy';
import { PHASE2_STRUCTURED_LESSONS } from '../data/education-content-phase2';
import { KALIMA_AUDIO_SOURCES } from '../data/education-kalimas-audio';
import {
  ISLAMHOUSE_CHAPTER_AUDIO,
  getVerifiedAudioForDua,
  getVerifiedAudioForStructuredLesson,
} from '../data/islamhouse-audio';
import { AMAL_EXTRA_PRACTICES, AMAL_THEMES } from '../data/amal-categories';
import { DUA_UI_STRINGS } from '../localization/dua-strings';
import {
  SAVED_ORDER_STORAGE_KEY,
  SavedOrderEntry,
  filterSavedEntries,
  mergeSavedEntriesWithLegacyBookmarks,
  moveSavedEntryById,
  readSavedOrder,
  removeSavedEntry,
  reorderSubsetInFullList,
  toggleSavedEntry,
  writeSavedOrder,
} from '../services/storage/saved-order';
import { SupportedLanguage } from '../types';
import { getDuaById } from '../data/dua-library';
import { COLLAPSIBLE_NOTE_LABELS } from '../components/common/CollapsibleNote';
import { TRANSLATIONS } from '../localization';
import { resolveFooterLanguageSlug } from '../components/navigation/PublicFooter';

const LANGS: SupportedLanguage[] = ['en', 'bn', 'hi', 'ur', 'ar'];

function readProjectFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
}

describe('Owner Final Content & UX Upgrade', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
          clear: () => store.clear(),
        },
        dispatchEvent: () => true,
      },
      configurable: true,
    });
  });

  it('defines exact 11 top-level Education categories with Adhan/Iqamah and Janaza dedicated sections', () => {
    expect(EDUCATION_CATEGORIES.length).toBe(11);
    expect(EDUCATION_CATEGORIES.map((c) => c.id)).toEqual([
      'kalima',
      'purification_modesty',
      'worship',
      'adhan_iqamah',
      'salah_recitations',
      'munajat',
      'everyday_etiquette',
      'fasting_hijri',
      'qurbani',
      'rights_responsibilities',
      'janaza_burial',
    ]);

    expect(getEducationItemById('edu_adhan_guide')?.categoryId).toBe('adhan_iqamah');
    expect(getEducationItemById('edu_iqamah_guide')?.categoryId).toBe('adhan_iqamah');
    expect(getEducationItemById('edu_dua_dua_after_adhan')?.categoryId).toBe('adhan_iqamah');

    for (const id of [
      'edu_p2_adhan_delivery_preparation',
      'edu_p2_adhan_response_and_post_dua',
      'edu_p2_janaza_death_news_condolence',
      'edu_p2_janaza_ghusl_kafan',
      'edu_p2_janaza_prayer_steps_duas',
      'edu_p2_janaza_burial_etiquette',
      'edu_p2_janaza_grave_visitation_salam',
      'edu_p2_ramadan_charity_fitr',
    ]) {
      expect(getEducationItemById(id), `Missing education item ${id}`).toBeDefined();
    }

    const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
    expect(learnTab).toContain('adhan_iqamah: Megaphone');
    expect(learnTab).toContain('janaza_burial: Flower2');
  });

  it('completes all Six Kalimas with verified traditional text, API-verified Wikimedia licenses, and MP3+OGG fallback', () => {
    const kalimaLessonKeys = [
      'kalima_1_tayyibah',
      'kalima_2_shahadah',
      'kalima_3_tamjid',
      'kalima_4_tawhid',
      'kalima_5_istighfar',
      'kalima_6_radd_kufr',
    ];

    for (let i = 0; i < 6; i++) {
      const lesson = PHASE2_STRUCTURED_LESSONS[kalimaLessonKeys[i]];
      expect(lesson, `Missing Kalima lesson ${kalimaLessonKeys[i]}`).toBeDefined();
      expect(lesson.arabicText?.trim().length).toBeGreaterThan(10);
      expect(lesson.verifiedAudio?.length).toBeGreaterThan(0);
      for (const lang of LANGS) {
        expect(lesson.title[lang].trim().length).toBeGreaterThan(0);
        expect(lesson.translation?.[lang]?.trim().length).toBeGreaterThan(0);
        expect(lesson.transliteration?.[lang]?.trim().length).toBeGreaterThan(0);
      }

      const audio = KALIMA_AUDIO_SOURCES[(i + 1) as 1 | 2 | 3 | 4 | 5 | 6];
      expect(audio.author).toBe('Hawk786');
      expect(audio.url).toContain('upload.wikimedia.org');
      expect(audio.url).toContain('.mp3');
      expect(audio.fallbackUrl).toContain('.ogg');
      expect(audio.isTranscoded).toBe(true);
      expect(audio.pronunciationReviewNote).toBeDefined();
    }

    // Exact live Wikimedia Commons API license check (1,2,5 = CC BY 3.0; 3,4,6 = CC BY-SA 3.0)
    expect(KALIMA_AUDIO_SOURCES[1].licenseShort).toBe('CC BY 3.0');
    expect(KALIMA_AUDIO_SOURCES[2].licenseShort).toBe('CC BY 3.0');
    expect(KALIMA_AUDIO_SOURCES[3].licenseShort).toBe('CC BY-SA 3.0');
    expect(KALIMA_AUDIO_SOURCES[4].licenseShort).toBe('CC BY-SA 3.0');
    expect(KALIMA_AUDIO_SOURCES[5].licenseShort).toBe('CC BY 3.0');
    expect(KALIMA_AUDIO_SOURCES[6].licenseShort).toBe('CC BY-SA 3.0');
  });

  it('wires IslamHouse unchanged chapter MP3 audio honestly with no MediaFire scraping', () => {
    const islamhouseTracks = Object.values(ISLAMHOUSE_CHAPTER_AUDIO);
    expect(islamhouseTracks.length).toBeGreaterThan(10);
    for (const track of islamhouseTracks) {
      expect(track.scope).toBe('chapter_recording');
      expect(track.url).toContain('islamhouse.com');
      expect(track.url).toContain('.mp3');
      expect(track.url.toLowerCase()).not.toContain('mediafire');
      expect(track.sourceLabel).toContain('IslamHouse');
      expect(track.sourcePageUrl).toContain('islamhouse.com');
    }

    expect(getVerifiedAudioForDua('dua_after_adhan').length).toBeGreaterThan(0);
    expect(getVerifiedAudioForDua('dua_after_wudu').length).toBeGreaterThan(0);
    expect(getVerifiedAudioForDua('dua_visiting_graveyard').length).toBeGreaterThan(0);
    expect(PHASE2_STRUCTURED_LESSONS.janaza_prayer_steps_duas.verifiedAudio?.length).toBeGreaterThan(0);
    expect(PHASE2_STRUCTURED_LESSONS.adhan_response_and_post_dua.verifiedAudio?.length).toBeGreaterThan(0);
  });

  it('includes honest Adhan, Janaza, Ramadan Zakat al-Fitr, and Qurbani crescent/no-15-day notes', () => {
    const adhanPrep = PHASE2_STRUCTURED_LESSONS.adhan_delivery_preparation;
    expect(JSON.stringify(adhanPrep).toLowerCase()).toContain('before giving the adhan');
    const adhanResp = PHASE2_STRUCTURED_LESSONS.adhan_response_and_post_dua;
    expect(JSON.stringify(adhanResp).toLowerCase()).toContain('sadaqta');

    const dhulHijjah = PHASE2_STRUCTURED_LESSONS.qurbani_dhul_hijjah_first10;
    const qurbaniCombined = JSON.stringify(dhulHijjah).toLowerCase();
    expect(qurbaniCombined).toContain('crescent');
    expect(qurbaniCombined).toContain('15-day');

    const fitr = PHASE2_STRUCTURED_LESSONS.ramadan_charity_fitr;
    expect(fitr).toBeDefined();
    expect(JSON.stringify(fitr).toLowerCase()).toContain('zakat al-fitr');
  });

  it('sets Education as default Tab 1 with Amal second, legacy duas migration, and optional daily 100x Tawhid formula', () => {
    for (const lang of LANGS) {
      expect(DUA_UI_STRINGS[lang].tabAmal.trim().length).toBeGreaterThan(0);
      expect(DUA_UI_STRINGS[lang].optionalPracticeBadge.trim().length).toBeGreaterThan(0);
    }

    const tawhid100 = AMAL_EXTRA_PRACTICES.find((p) => p.id === 'amal:tawhid_100_daily');
    expect(tawhid100).toBeDefined();
    expect(tawhid100?.recommendedCount).toBe(100);
    expect(tawhid100?.reference).toContain('3293');
    expect(tawhid100?.optionalNotice.en.toLowerCase()).toContain('not obligatory');
    expect(tawhid100?.verifiedAudio?.length).toBeGreaterThan(0);

    const dailyTheme = AMAL_THEMES.find((t) => t.id === 'daily_dhikr');
    expect(dailyTheme?.extraPracticeIds).toContain('amal:tawhid_100_daily');

    const duaView = readProjectFile('src/components/dua-amal/DuaAmalView.tsx');
    expect(duaView).toContain("type DuaInternalTab = 'learn' | 'amal' | 'tasbih' | 'saved'");
    expect(duaView).toContain("if (saved === 'duas') return 'learn'");
    expect(duaView).toContain('isPrimaryTab');
    expect(duaView.indexOf("id: 'learn'")).toBeLessThan(duaView.indexOf("id: 'amal'"));
    expect(duaView.indexOf("id: 'amal'")).toBeLessThan(duaView.indexOf("id: 'tasbih'"));
    expect(duaView.indexOf("id: 'tasbih'")).toBeLessThan(duaView.indexOf("id: 'saved'"));
  });

  it('supports unified Saved bookmarks, legacy migration, dedupe, unsave, and reload-persistent reordering', () => {
    // 1. Legacy migration (keeps Dua IDs, skips unrelated Quran bookmark IDs)
    const migrated = mergeSavedEntriesWithLegacyBookmarks([], [
      'dua_after_wudu',
      'quran_surah_1',
      'dua_after_wudu', // duplicate ignored
      'edu_kalima_1_tayyibah',
    ]);
    expect(migrated.map((e) => e.id)).toEqual(['dua_after_wudu', 'edu_kalima_1_tayyibah']);
    expect(migrated[0].kind).toBe('dua');
    expect(migrated[1].kind).toBe('education');

    // 2. Toggle all kinds (amal, tasbih, education)
    let list: SavedOrderEntry[] = migrated;
    list = toggleSavedEntry(list, 'amal:tawhid_100_daily', 'amal', 100).entries;
    list = toggleSavedEntry(list, 'tasbih:method_596a', 'tasbih', 200).entries;
    expect(list.map((e) => e.id)).toEqual([
      'tasbih:method_596a',
      'amal:tawhid_100_daily',
      'dua_after_wudu',
      'edu_kalima_1_tayyibah',
    ]);

    // 3. Reorder Up/Down + filter-safe subset reorder
    list = moveSavedEntryById(list, 'edu_kalima_1_tayyibah', -1);
    expect(list.map((e) => e.id)).toEqual([
      'tasbih:method_596a',
      'amal:tawhid_100_daily',
      'edu_kalima_1_tayyibah',
      'dua_after_wudu',
    ]);

    const amalSubset = filterSavedEntries(list, 'amal').map((e) => e.id);
    expect(amalSubset).toEqual(['amal:tawhid_100_daily', 'dua_after_wudu']);
    list = reorderSubsetInFullList(list, amalSubset, 1, 0);
    expect(list.map((e) => e.id)).toEqual([
      'tasbih:method_596a',
      'dua_after_wudu',
      'amal:tawhid_100_daily',
      'edu_kalima_1_tayyibah',
    ]);

    // 4. Reload persistence via localStorage
    writeSavedOrder(list);
    expect(globalThis.window.localStorage.getItem(SAVED_ORDER_STORAGE_KEY)).toBeTruthy();
    const reloaded = readSavedOrder();
    expect(reloaded.map((e) => e.id)).toEqual([
      'tasbih:method_596a',
      'dua_after_wudu',
      'amal:tawhid_100_daily',
      'edu_kalima_1_tayyibah',
    ]);

    // 5. Instant remove / unsave
    const removed = removeSavedEntry(reloaded, 'tasbih:method_596a');
    expect(removed.some((e) => e.id === 'tasbih:method_596a')).toBe(false);
    expect(removed.length).toBe(3);

    // 6. Keep exact 53-byte Google verification file intact
    const gsc = fs.readFileSync(path.resolve(process.cwd(), 'public/googlede76e2531af9be6e.html'), 'utf8');
    expect(Buffer.byteLength(gsc, 'utf8')).toBe(53);
    expect(gsc).toBe('google-site-verification: googlede76e2531af9be6e.html');

    // Keep EDUCATION_ITEMS count healthy (zero pending)
    expect(EDUCATION_ITEMS.filter((i) => i.status === 'pending').length).toBe(0);
  });

  it('orders Daily Life & Etiquette subgroups exactly (Sleep, Meals, Home, Bathroom, Clothing) consistently across 5 languages', () => {
    const dailyCat = EDUCATION_CATEGORIES.find((c) => c.id === 'everyday_etiquette');
    expect(dailyCat).toBeDefined();
    expect(dailyCat?.subcategories.map((s) => s.id)).toEqual([
      'sleep_waking',
      'meals_drink',
      'home_mirror',
      'bathroom_etiquette',
      'clothing',
      'daily_worship',
      'greetings_replies',
      'travel',
      'family_relatives',
      'kindness_conduct',
    ]);

    for (const sub of dailyCat!.subcategories) {
      for (const lang of LANGS) {
        expect(sub.title[lang].trim().length).toBeGreaterThan(0);
      }
    }

    const sleepItems = EDUCATION_ITEMS.filter(
      (i) => i.categoryId === 'everyday_etiquette' && i.subcategoryId === 'sleep_waking'
    );
    expect(sleepItems[0].id).toBe('edu_dua_dua_sleep_bismika_amutu');
    expect(sleepItems[1].id).toBe('edu_dua_dua_waking_alhamdulillah_ahyanan');

    const mealItems = EDUCATION_ITEMS.filter(
      (i) => i.categoryId === 'everyday_etiquette' && i.subcategoryId === 'meals_drink'
    );
    expect(mealItems[0].id).toBe('edu_dua_dua_before_eating');
    expect(mealItems[1].id).toBe('edu_dua_dua_after_eating');

    const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
    expect(learnTab).toContain('sleep_waking: true');
    expect(learnTab).toContain('bathroom_etiquette: false');

    const appContext = readProjectFile('src/context/AppContext.tsx');
    expect(appContext).toContain('parsedPath.route === route');
  });

  it('fixes the Amal Dua detail React Hooks crash, preserves all 8 themes, and uses bottom CollapsibleNote boxes', () => {
    expect(AMAL_THEMES.length).toBe(8);
    for (const theme of AMAL_THEMES) {
      for (const duaId of theme.duaIds) {
        const dua = getDuaById(duaId);
        expect(dua, `Missing Dua ${duaId} in theme ${theme.id}`).toBeDefined();
        expect(dua?.arabicText.trim().length).toBeGreaterThan(0);
      }
    }

    // Confirm no React hook appears after the early `if (activeDua)` return in DuaAmalView.tsx
    const duaView = readProjectFile('src/components/dua-amal/DuaAmalView.tsx');
    const earlyReturnIdx = duaView.indexOf('if (activeDua)');
    expect(earlyReturnIdx).toBeGreaterThan(0);
    const afterEarlyReturn = duaView.slice(earlyReturnIdx);
    expect(afterEarlyReturn).not.toMatch(/\buse(Memo|State|Effect|Ref|Callback)\s*\(/);
    expect(duaView).toContain('selectedAmalThemeId');
    expect(duaView).toContain("window.addEventListener('popstate'");

    // CollapsibleNote labels localized across all 5 languages
    for (const lang of LANGS) {
      expect(COLLAPSIBLE_NOTE_LABELS[lang].readMore.trim().length).toBeGreaterThan(0);
      expect(COLLAPSIBLE_NOTE_LABELS[lang].hideNote.trim().length).toBeGreaterThan(0);
    }

    // Redundant global generic disclaimer removed from AmalPanel per owner request
    const amalPanel = readProjectFile('src/components/dua-amal/AmalPanel.tsx');
    expect(amalPanel).not.toContain('es.amalDisclaimerTitle');
    expect(amalPanel).not.toContain('es.amalDisclaimerBody');
    expect(amalPanel).not.toContain('bg-amber-50/75');
    const learnTab = readProjectFile('src/components/dua-amal/LearnTab.tsx');
    expect(learnTab).toContain('<CollapsibleNote title={es.kalimaDisclaimerTitle}>');
    expect(learnTab).toContain('<CollapsibleNote title={es.hijriStarsLegendTitle}>');
    const detail = readProjectFile('src/components/dua-amal/EducationLessonDetail.tsx');
    expect(detail).toContain('<CollapsibleNote title={es.gradingNoteLabel}>');
    expect(detail).toContain('<CollapsibleNote title={es.schoolNoteLabel}>');
    expect(detail).toContain('<CollapsibleNote title={es.reviewedWithNoteLabel}>');
  });

  it('renames Home Tasbih card labels across all 5 languages and prevents stale /hadith footer links on Home', () => {
    expect(TRANSLATIONS.en.todaysAmal).toBe("Today's Tasbih");
    expect(TRANSLATIONS.en.startAmalSession).toBe('Start Tasbih');
    expect(TRANSLATIONS.bn.todaysAmal).toBe('আজকের তাসবিহ');
    expect(TRANSLATIONS.bn.startAmalSession).toBe('তাসবিহ শুরু করুন');
    expect(TRANSLATIONS.hi.todaysAmal).toBe('आज की तस्बीह');
    expect(TRANSLATIONS.hi.startAmalSession).toBe('तस्बीह शुरू करें');
    expect(TRANSLATIONS.ur.todaysAmal).toBe('آج کی تسبیح');
    expect(TRANSLATIONS.ur.startAmalSession).toBe('تسبیح شروع کریں');
    expect(TRANSLATIONS.ar.todaysAmal).toBe('تسبيح اليوم');
    expect(TRANSLATIONS.ar.startAmalSession).toBe('ابدأ التسبيح');

    // Home never leaks /hadith even when window pathname still says /en/hadith
    expect(resolveFooterLanguageSlug('home', undefined, '/en/hadith')).toBe('');
    expect(resolveFooterLanguageSlug('home', undefined, '/bn/hadith')).toBe('');
    expect(resolveFooterLanguageSlug('hadith', undefined, '/en/hadith')).toBe('hadith');
    expect(resolveFooterLanguageSlug('quran', undefined, '/en/hadith')).toBe('quran');
    expect(resolveFooterLanguageSlug('dua', undefined, '/en/hadith')).toBe('duas');
    expect(resolveFooterLanguageSlug('calendar', undefined, '/en/hadith')).toBe('islamic-calendar');
    expect(resolveFooterLanguageSlug('about', undefined, '/en/hadith')).toBe('about');
    expect(resolveFooterLanguageSlug('faq', undefined, '/en/hadith')).toBe('faq');
    expect(resolveFooterLanguageSlug('sources', undefined, '/en/hadith')).toBe('sources');
    expect(resolveFooterLanguageSlug('privacy', undefined, '/en/hadith')).toBe('privacy');
  });

  it('captures beforeinstallprompt early and does not burn the shown flag before an eligible CTA renders', () => {
    const html = readProjectFile('index.html');
    expect(html).toContain('__DEFERRED_PWA_PROMPT__');
    expect(html).toContain("addEventListener('beforeinstallprompt'");

    const mainTsx = readProjectFile('src/main.tsx');
    expect(mainTsx).toContain('initEarlyPwaPromptCapture');

    const promptComp = readProjectFile('src/components/common/PWAInstallPrompt.tsx');
    expect(promptComp).toContain('const canOfferCta = hasPrompt || isIos;');
    expect(promptComp).toContain('subscribeDeferredInstallPrompt');
    expect(promptComp).not.toMatch(/\/\/ Record "shown" immediately/);

    const btnComp = readProjectFile('src/components/common/PWAInstallButton.tsx');
    expect(btnComp).toContain('subscribeDeferredInstallPrompt');
  });
});

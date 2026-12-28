import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Mail, Save, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReportCategory } from '../../types';
import { APP_CONFIG } from '../../config/app-config';
import { saveReportDraft } from '../../services/storage';
import { copyTextSafely } from '../../services/content/clipboard';

const REPORT_CATEGORY_LABELS: Record<ReportCategory, Record<string, string>> = {
  prayer_time: {
    en: 'Prayer Time Calculation',
    bn: 'নামাজের সময় গণনা',
    hi: 'नमाज़ के समय की गणना',
    ur: 'نماز کے اوقات کا حساب',
    ar: 'حساب أوقات الصلاة',
  },
  qibla: {
    en: 'Qibla Compass / Sensor',
    bn: 'কিবলা কম্পাস / সেন্সর',
    hi: 'क़িবला कंपास / सेंसर',
    ur: 'قبلہ کمپاس / سینسر',
    ar: 'بوصلة القبلة / المستشعر',
  },
  calendar: {
    en: 'Hijri Date / Calendar',
    bn: 'হিজরি তারিখ / ক্যালেন্ডার',
    hi: 'हिजरी तारीख़ / कैलेंडर',
    ur: 'ہجری تاریخ / کیلنڈر',
    ar: 'التاريخ الهجري / التقويم',
  },
  quran_arabic: {
    en: 'Quran Arabic Text',
    bn: 'কোরআনের আরবি পাঠ',
    hi: 'क़ुरआन अरबी पाठ',
    ur: 'قرآن عربی متن',
    ar: 'نص القرآن العربي',
  },
  quran_translation: {
    en: 'Quran Translation / Footnote',
    bn: 'কোরআন অনুবাদ / টীকা',
    hi: 'क़ुरआन अनुवाद / टिप्पणी',
    ur: 'ترجمہ قرآن / حاشیہ',
    ar: 'ترجمة القرآن / الحواشي',
  },
  hadith_content: {
    en: 'Hadith Content',
    bn: 'হাদিসের বিষয়বস্তু',
    hi: 'हदीस सामग्री',
    ur: 'حدیث کا متن',
    ar: 'محتوى الحديث',
  },
  hadith_reference: {
    en: 'Hadith Reference / Link',
    bn: 'হাদিসের রেফারেন্স / লিংক',
    hi: 'हदीस संदर्भ / लिंक',
    ur: 'حدیث حوالہ / لنک',
    ar: 'مرجع الحديث / الرابط',
  },
  dua_text: {
    en: 'Dua / Adhkar / Source',
    bn: 'দোয়া / যিকর / সূত্র',
    hi: 'दुआ / अज़कार / स्रोत',
    ur: 'دعا / اذکار / حوالہ',
    ar: 'الدعاء / الأذكار / المصدر',
  },
  audio: {
    en: 'Audio Playback Issue',
    bn: 'অডিও প্লেব্যাক সমস্যা',
    hi: 'ऑडियो प्लेबैक समस्या',
    ur: 'آڈیو پلے بیک مسئلہ',
    ar: 'مشكلة تشغيل الصوت',
  },
  download_offline: {
    en: 'Downloads / Offline Storage',
    bn: 'ডাউনলোড / অফলাইন স্টোরেজ',
    hi: 'डाउनलोड / ऑफ़लाइन स्टोरेज',
    ur: 'ڈاؤن لوڈ / آف لائن اسٹوریج',
    ar: 'التنزيلات / التخزين دون اتصال',
  },
  language_ui: {
    en: 'App UI Translation',
    bn: 'অ্যাপের ভাষা ও অনুবাদ',
    hi: 'ऐप अनुवाद / भाषा',
    ur: 'ایپ کا ترجمہ / زبان',
    ar: 'ترجمة واجهة التطبيق',
  },
  accessibility: {
    en: 'Accessibility',
    bn: 'অ্যাক্সেসিবিলিটি',
    hi: 'सुगम्यता (Accessibility)',
    ur: 'رسائی (Accessibility)',
    ar: 'سهولة الوصول',
  },
  other: {
    en: 'Other Feedback / Bug',
    bn: 'অন্যান্য মতামত / সমস্যা',
    hi: 'अन्य सुझाव / समस्या',
    ur: 'دیگر رائے / مسئلہ',
    ar: 'ملاحظات أخرى / خطأ',
  },
};

const REPORT_CATEGORY_KEYS = Object.keys(REPORT_CATEGORY_LABELS) as ReportCategory[];

export const ReportModal: React.FC = () => {
  const {
    language,
    ex,
    t,
    reportContext,
    closeReportModal,
    notify,
    prayerSettings,
    activeLocation,
    route,
  } = useApp();

  const [category, setCategory] = useState<ReportCategory>('other');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultState, setResultState] = useState<'idle' | 'sent' | 'not_configured' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!reportContext) return;
    setCategory(reportContext.category || 'other');
    setSubject(reportContext.subject || '');
    setDescription('');
    setResultState('idle');
    setErrorMsg('');
  }, [reportContext]);

  useEffect(() => {
    if (!reportContext) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeReportModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportContext, closeReportModal]);

  if (!reportContext) return null;

  // Non-sensitive contextual metadata (NO exact GPS coordinates, bookmarks, or secrets)
  const buildReportSummary = () => {
    const lines = [
      `App: ${APP_CONFIG.appName} v${APP_CONFIG.version}`,
      `Category: ${category}`,
      `Subject: ${subject || '(none)'}`,
      `Language: ${language}`,
      `Route: ${route}`,
      `Timezone: ${activeLocation.timezone}`,
      `Prayer Method: ${prayerSettings.methodName} (${prayerSettings.asrSchool})`,
      reportContext.contentRef ? `Content Ref: ${reportContext.contentRef}` : '',
      reportContext.provider ? `Provider: ${reportContext.provider}` : '',
      contactEmail ? `Reply Email: ${contactEmail}` : '',
      '',
      description.trim(),
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSaveDraft = async () => {
    const now = Date.now();
    await saveReportDraft({
      id: `draft_${now}`,
      idempotencyKey: `idem_${now}_${Math.random().toString(36).slice(2, 8)}`,
      category,
      subject: subject.trim() || category,
      description: description.trim(),
      userEmail: contactEmail.trim() || undefined,
      appVersion: APP_CONFIG.version,
      language,
      contentRef: reportContext.contentRef,
      provider: reportContext.provider,
      createdAt: now,
      status: 'draft',
    });
    notify(ex.reportDraftSavedMsg, 'success');
  };

  const handleCopy = async () => {
    const res = await copyTextSafely(buildReportSummary());
    notify(res.ok ? ex.copiedSuccess : ex.copyFailed, res.ok ? 'success' : 'warning');
  };

  const mailtoSubject = `[Prayer Clock] [${category}] ${subject.trim() || 'User Report'}`.slice(0, 140);
  const mailtoBody = buildReportSummary().slice(0, 1800);
  const mailtoHref = `mailto:${APP_CONFIG.support.publicReportEmail}?subject=${encodeURIComponent(
    mailtoSubject
  )}&body=${encodeURIComponent(mailtoBody)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg(ex.reportDescription);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setResultState('idle');

    try {
      const response = await fetch(APP_CONFIG.apis.reportEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          subject: subject.trim().slice(0, 140),
          description: description.trim().slice(0, 4000),
          contactEmail: contactEmail.trim().slice(0, 160),
          metadata: {
            appVersion: APP_CONFIG.version,
            language,
            route,
            timezone: activeLocation.timezone,
            methodName: prayerSettings.methodName,
            asrSchool: prayerSettings.asrSchool,
            contentRef: reportContext.contentRef,
            provider: reportContext.provider,
          },
          idempotencyKey: `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.status === 503 || response.status === 404 || !contentType.includes('application/json')) {
        setResultState('not_configured');
        return;
      }

      const json = (await response.json()) as { status?: string; error?: string };
      if (response.ok && json.status === 'sent') {
        setResultState('sent');
        notify(ex.reportSentSuccessMsg, 'success');
      } else if (json.status === 'not_configured') {
        setResultState('not_configured');
      } else {
        setResultState('error');
        setErrorMsg(json.error || ex.errServerMsg);
      }
    } catch {
      // Static hosting (GitHub Pages) or offline — never claim sent!
      setResultState('not_configured');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ex.reportModalTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg max-h-[92vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {ex.reportModalTitle}
          </h2>
          <button
            type="button"
            onClick={closeReportModal}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
          {reportContext.contentRef && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-mono text-[11px] text-slate-600 dark:text-slate-300">
              {reportContext.provider ? `${reportContext.provider} · ` : ''}
              {reportContext.contentRef}
            </div>
          )}

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {ex.reportCategory}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ReportCategory)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
            >
              {REPORT_CATEGORY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {REPORT_CATEGORY_LABELS[key][language] || REPORT_CATEGORY_LABELS[key].en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {ex.reportSubject}
            </label>
            <input
              type="text"
              maxLength={140}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {ex.reportDescription}
            </label>
            <textarea
              required
              rows={4}
              maxLength={4000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {ex.reportEmailOptional}
            </label>
            <input
              type="email"
              maxLength={160}
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          {resultState === 'sent' && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{ex.reportSentSuccessMsg}</span>
            </div>
          )}

          {resultState === 'not_configured' && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ex.reportNotConfiguredMsg}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={mailtoHref}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-semibold"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{ex.reportOpenEmailDraft}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{ex.reportCopyText}</span>
                </button>
              </div>
            </div>
          )}

          {(resultState === 'error' || errorMsg) && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <a
              href={mailtoHref}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{ex.reportOpenEmailDraft}</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{ex.reportCopyText}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{ex.reportSaveDraft}</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? ex.loading : ex.reportSubmit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

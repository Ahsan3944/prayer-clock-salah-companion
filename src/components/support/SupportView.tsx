import React, { useEffect, useState } from 'react';
import { ArrowLeft, Copy, Flag, Mail, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { deleteReportDraft, getReportDrafts } from '../../services/storage';
import { ReportDraft } from '../../types';
import { copyTextSafely } from '../../services/content/clipboard';
import { APP_CONFIG } from '../../config/app-config';

export const SupportView: React.FC = () => {
  const { language, ex, navigate, openReportModal, reportContext, notify } = useApp();
  const [drafts, setDrafts] = useState<ReportDraft[]>([]);
  const [reportingConfigured, setReportingConfigured] = useState<boolean | null>(null);

  const loadDrafts = () => {
    getReportDrafts().then(setDrafts).catch(() => {});
  };

  useEffect(() => {
    loadDrafts();
  }, [reportContext]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/api/health', { cache: 'no-store', signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { reportingConfigured?: boolean } | null) => {
        if (!ctrl.signal.aborted && typeof data?.reportingConfigured === 'boolean') {
          setReportingConfigured(data.reportingConfigured);
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setReportingConfigured(false);
      });
    return () => ctrl.abort();
  }, []);

  const configuredNotice: Record<string, string> = {
    en: 'Direct report delivery is available on this server. You can also open your email app, copy the report text, or save a local draft.',
    bn: 'এই সার্ভারে সরাসরি রিপোর্ট পাঠানো সক্রিয় আছে। পাশাপাশি আপনি ইমেইল অ্যাপ খোলা, রিপোর্ট কপি করা বা লোকাল ড্রাফট সংরক্ষণ করতে পারেন।',
    hi: 'इस सर्वर पर सीधे रिपोर्ट भेजने की सुविधा उपलब्ध है। आप अपना ईमेल ऐप खोल सकते हैं, रिपोर्ट कॉपी कर सकते हैं या लोकल ड्राफ्ट सहेज सकते हैं।',
    ur: 'اس سرور پر براہ راست رپورٹ بھیجنے کی سہولت فعال ہے۔ آپ ای میل ایپ کھولنے، متن کاپی کرنے یا لوکل ڈرافٹ محفوظ کرنے کا انتخاب بھی کر سکتے ہیں۔',
    ar: 'خدمة إرسال البلاغات مباشرة متاحة على هذا الخادم، ويمكنك أيضاً فتح تطبيق البريد أو نسخ النص أو حفظ مسودة محلية.',
  };

  const noDraftsLabel: Record<string, string> = {
    en: 'No saved drafts yet.',
    bn: 'এখনো কোনো ড্রাফট সংরক্ষিত নেই।',
    hi: 'अभी कोई ड्राफ्ट सहेजा नहीं गया है।',
    ur: 'ابھی کوئی ڈرافٹ محفوظ نہیں ہے۔',
    ar: 'لا توجد مسودات محفوظة بعد.',
  };

  const handleDelete = async (id: string) => {
    await deleteReportDraft(id);
    loadDrafts();
    notify(ex.delete, 'info');
  };

  const handleCopyDraft = async (d: ReportDraft) => {
    const text = [
      `Category: ${d.category}`,
      `Subject: ${d.subject}`,
      d.contentRef ? `Ref: ${d.contentRef}` : '',
      '',
      d.description,
    ]
      .filter(Boolean)
      .join('\n');
    const res = await copyTextSafely(text);
    notify(res.ok ? ex.copiedSuccess : ex.copyFailed, res.ok ? 'success' : 'warning');
  };

  const buildDraftMailto = (d: ReportDraft) => {
    const body = [
      `Category: ${d.category}`,
      `Subject: ${d.subject}`,
      d.contentRef ? `Ref: ${d.contentRef}` : '',
      d.provider ? `Provider: ${d.provider}` : '',
      '',
      d.description,
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 1800);
    return `mailto:${APP_CONFIG.support.publicReportEmail}?subject=${encodeURIComponent(
      `[Prayer Clock] [${d.category}] ${d.subject}`.slice(0, 140)
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="w-full flex flex-col gap-5 pb-24">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('more')}
          className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer"
          aria-label={ex.previous}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{ex.supportTitle}</h1>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{ex.reportModalTitle}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {reportingConfigured === true
              ? configuredNotice[language] || configuredNotice.en
              : ex.reportNotConfiguredMsg}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openReportModal({ category: 'other' })}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          <Flag className="w-4 h-4" />
          <span>{ex.reportIssue}</span>
        </button>
      </div>

      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">{ex.reportSaveDraft}</h2>
        {drafts.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {noDraftsLabel[language] || noDraftsLabel.en}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {drafts.map((d) => (
              <div key={d.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {d.subject}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{d.description}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">
                    {d.category} · {new Date(d.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={buildDraftMailto(d)}
                    className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{ex.reportOpenEmailDraft}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyDraft(d)}
                    className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{ex.reportCopyText}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(d.id)}
                    className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label={ex.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

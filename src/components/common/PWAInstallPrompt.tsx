import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BeforeInstallPromptEvent,
  detectPwaInstallMode,
  isIOSSafariBrowser,
  isStandaloneMode,
  markPwaFlag,
  PWA_INSTALL_STRINGS,
  readPwaInstallFlags,
  shouldShowOneTimePwaPrompt,
} from '../../services/pwa/install-state';
import {
  clearDeferredInstallPrompt,
  getDeferredInstallPrompt,
  subscribeAppInstalled,
  subscribeDeferredInstallPrompt,
  wasAppInstalledEventFired,
} from '../../services/pwa/early-prompt';

/**
 * Compact, theme-aware, ONE-TIME Add to Home Screen prompt.
 * - Uses shared early-captured beforeinstallprompt (from index.html / main.tsx).
 * - Never burns the "shown" flag before an eligible CTA (prompt_ready or ios_safari) actually renders.
 * - Invokes .prompt() directly inside the user click gesture.
 * - Shows genuine iOS Safari Share -> Add to Home Screen instructions.
 * - Persists shown/dismissed/installed per browser in localStorage.
 */
export const PWAInstallPrompt: React.FC = () => {
  const { language } = useApp();
  const copy = PWA_INSTALL_STRINGS[language] || PWA_INSTALL_STRINGS.en;

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getDeferredInstallPrompt()
  );
  const [standalone, setStandalone] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const isStandalone = isStandaloneMode() || wasAppInstalledEventFired();
    const isIos = isIOSSafariBrowser(
      window.navigator.userAgent || '',
      window.navigator.maxTouchPoints || 0
    );
    setStandalone(isStandalone);
    setIosSafari(isIos);

    const initialPrompt = getDeferredInstallPrompt();
    if (initialPrompt) {
      setDeferredPrompt(initialPrompt);
    }

    const revealIfEligible = (hasPrompt: boolean) => {
      const flags = readPwaInstallFlags();
      const canOfferCta = hasPrompt || isIos;
      if (canOfferCta && shouldShowOneTimePwaPrompt({ flags, isStandalone })) {
        markPwaFlag('shown');
        setVisible(true);
      }
    };

    // Only show and record "shown" when an eligible install CTA actually exists
    revealIfEligible(Boolean(initialPrompt));

    const unsubscribePrompt = subscribeDeferredInstallPrompt((nextPrompt) => {
      setDeferredPrompt(nextPrompt);
      if (nextPrompt) {
        revealIfEligible(true);
      }
    });

    const unsubscribeInstalled = subscribeAppInstalled(() => {
      setStandalone(true);
      setDeferredPrompt(null);
      setVisible(false);
      setShowGuide(false);
    });

    return () => {
      unsubscribePrompt();
      unsubscribeInstalled();
    };
  }, []);

  if (standalone || (!visible && !showGuide)) {
    return null;
  }

  const mode = detectPwaInstallMode({
    isStandalone: standalone,
    hasDeferredPrompt: Boolean(deferredPrompt),
    isIOSSafari: iosSafari,
  });

  const handleDismiss = () => {
    markPwaFlag('dismissed');
    setVisible(false);
    setShowGuide(false);
  };

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || getDeferredInstallPrompt();
    if (!promptEvent) {
      setShowGuide(true);
      return;
    }
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        markPwaFlag('installed');
        setStandalone(true);
      } else {
        markPwaFlag('dismissed');
      }
      clearDeferredInstallPrompt();
      setDeferredPrompt(null);
      setVisible(false);
    } catch {
      markPwaFlag('dismissed');
      clearDeferredInstallPrompt();
      setDeferredPrompt(null);
      setVisible(false);
    }
  };

  const desc =
    mode === 'prompt_ready'
      ? copy.bannerDescPrompt
      : mode === 'ios_safari'
      ? copy.bannerDescIos
      : copy.bannerDescUnsupported;

  return (
    <>
      {visible && (
        <aside
          role="dialog"
          aria-label={copy.bannerTitle}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-5 inset-x-3 md:inset-x-auto md:end-5 z-40 max-w-md mx-auto md:mx-0 rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] shadow-lg p-3.5 sm:p-4 flex items-start gap-3 animate-soft-fade"
        >
          <img
            src="./pwa-192x192.png"
            alt=""
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl shrink-0"
          />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="space-y-0.5 pe-5">
              <h2 className="text-sm font-bold text-[#131b19] dark:text-[#eef2f0] leading-snug">
                {copy.bannerTitle}
              </h2>
              <p className="text-xs text-[#57635f] dark:text-[#9aa8a3] leading-relaxed">
                {desc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {mode === 'prompt_ready' ? (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="min-h-[36px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer tap-press"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{copy.installBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowGuide(true)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer tap-press"
                >
                  {mode === 'ios_safari' ? (
                    <Share className="w-3.5 h-3.5" />
                  ) : (
                    <Smartphone className="w-3.5 h-3.5" />
                  )}
                  <span>{copy.howToBtn}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[36px] px-3 rounded-xl border border-[#e6e1d6] dark:border-[#1d2b27] text-[#35423e] dark:text-[#c7d3cf] hover:bg-[#f4f0e8] dark:hover:bg-[#13201d] text-xs font-semibold cursor-pointer"
              >
                {copy.dismissBtn}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={copy.dismissBtn}
            className="absolute top-2.5 end-2.5 w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#57635f] dark:text-[#9aa8a3] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </aside>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.modalTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] p-5 shadow-2xl space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0]">
                {mode === 'ios_safari' ? copy.modalTitle : copy.unsupportedTitle}
              </h3>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label={copy.closeBtn}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#57635f] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mode === 'ios_safari' ? (
              <ol className="list-decimal ps-5 space-y-1.5 text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                <li>{copy.iosStep1}</li>
                <li>{copy.iosStep2}</li>
                <li>{copy.iosStep3}</li>
              </ol>
            ) : (
              <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
                {copy.unsupportedBody}
              </p>
            )}

            <button
              type="button"
              onClick={handleDismiss}
              className="w-full min-h-[42px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              {copy.closeBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

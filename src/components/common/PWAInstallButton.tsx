import React, { useEffect, useState } from 'react';
import { ChevronRight, Download, Share, Smartphone, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BeforeInstallPromptEvent,
  detectPwaInstallMode,
  isIOSSafariBrowser,
  isStandaloneMode,
  markPwaFlag,
  PWA_INSTALL_STRINGS,
} from '../../services/pwa/install-state';
import {
  clearDeferredInstallPrompt,
  getDeferredInstallPrompt,
  subscribeAppInstalled,
  subscribeDeferredInstallPrompt,
  wasAppInstalledEventFired,
} from '../../services/pwa/early-prompt';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'menu';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { language, t } = useApp();
  const copy = PWA_INSTALL_STRINGS[language] || PWA_INSTALL_STRINGS.en;

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getDeferredInstallPrompt()
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    setIsInstalled(isStandaloneMode() || wasAppInstalledEventFired());
    setIosSafari(
      isIOSSafariBrowser(window.navigator.userAgent || '', window.navigator.maxTouchPoints || 0)
    );
    const initial = getDeferredInstallPrompt();
    if (initial) {
      setDeferredPrompt(initial);
    }

    const unsubscribePrompt = subscribeDeferredInstallPrompt((nextPrompt) => {
      setDeferredPrompt(nextPrompt);
    });

    const unsubscribeInstalled = subscribeAppInstalled(() => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    });

    return () => {
      unsubscribePrompt();
      unsubscribeInstalled();
    };
  }, []);

  const mode = detectPwaInstallMode({
    isStandalone: isInstalled,
    hasDeferredPrompt: Boolean(deferredPrompt),
    isIOSSafari: iosSafari,
  });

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
        setIsInstalled(true);
      } else {
        markPwaFlag('dismissed');
      }
      clearDeferredInstallPrompt();
      setDeferredPrompt(null);
    } catch {
      setShowGuide(true);
    }
  };

  const renderGuideModal = () =>
    showGuide ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.modalTitle}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      >
        <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0f1715] border border-[#e6e1d6] dark:border-[#1d2b27] p-5 shadow-2xl space-y-3.5 text-start">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-[#131b19] dark:text-[#eef2f0]">
              {mode === 'ios_safari' ? copy.modalTitle : copy.unsupportedTitle}
            </h3>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label={copy.closeBtn}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#57635f] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {mode === 'standalone' ? (
            <p className="text-xs sm:text-sm text-[#35423e] dark:text-[#c7d3cf] leading-relaxed">
              {copy.installedStatus}
            </p>
          ) : mode === 'ios_safari' ? (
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
            onClick={() => setShowGuide(false)}
            className="w-full min-h-[42px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            {copy.closeBtn}
          </button>
        </div>
      </div>
    ) : null;

  // Full manual install/help row for More & Settings (works on ALL browsers including unsupported & iOS Safari)
  if (variant === 'menu') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full px-4 py-3.5 min-h-[54px] flex items-center justify-between gap-3 hover:bg-[#f4f0e8]/70 dark:hover:bg-[#13201d] tap-press cursor-pointer text-start"
        >
          <div className="flex items-center gap-3 min-w-0">
            {mode === 'ios_safari' ? (
              <Share className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            ) : mode === 'prompt_ready' ? (
              <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            ) : (
              <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-medium text-[#131b19] dark:text-[#eef2f0] truncate">
                {copy.manualMenuTitle}
              </div>
              <div className="text-[11px] text-[#57635f] dark:text-[#9aa8a3] truncate">
                {mode === 'standalone' ? copy.installedStatus : copy.manualMenuDesc}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
        </button>
        {renderGuideModal()}
      </>
    );
  }

  // Compact header button (hidden once installed)
  if (isInstalled) {
    return null;
  }

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-700 active:scale-95 rounded-lg transition-all shadow-sm whitespace-nowrap cursor-pointer"
        title={t.installApp}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{copy.installBtn}</span>
      </button>
    );
  }

  if (iosSafari) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#131b19] dark:text-[#eef2f0] border border-[#e6e1d6] dark:border-[#1d2b27] hover:bg-[#f4f0e8] dark:hover:bg-[#13201d] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
          <span>{copy.howToBtn}</span>
        </button>
        {renderGuideModal()}
      </>
    );
  }

  return null;
};

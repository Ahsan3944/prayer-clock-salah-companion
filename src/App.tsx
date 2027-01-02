import React, { Suspense, lazy, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/navigation/TopHeader';
import { BottomNav } from './components/navigation/BottomNav';
import { PublicFooter } from './components/navigation/PublicFooter';
import { HomeView } from './components/home/HomeView';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Toast } from './components/common/Toast';
import { MiniAudioPlayer } from './components/audio/MiniAudioPlayer';
import { DeferredReveal, RouteSkeleton } from './components/common/Skeletons';
import { PWAInstallPrompt } from './components/common/PWAInstallPrompt';

const loadQuranView = () =>
  import('./components/quran/QuranView').then((m) => ({ default: m.QuranView }));
const loadHadithView = () =>
  import('./components/hadith/HadithView').then((m) => ({ default: m.HadithView }));
const loadDuaAmalView = () =>
  import('./components/dua-amal/DuaAmalView').then((m) => ({ default: m.DuaAmalView }));
const loadMoreView = () =>
  import('./components/more/MoreView').then((m) => ({ default: m.MoreView }));
const loadSettingsView = () =>
  import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView }));

const QuranView = lazy(loadQuranView);
const HadithView = lazy(loadHadithView);
const DuaAmalView = lazy(loadDuaAmalView);
const MoreView = lazy(loadMoreView);
const CalendarView = lazy(() =>
  import('./components/calendar/CalendarView').then((m) => ({ default: m.CalendarView }))
);
const SettingsView = lazy(loadSettingsView);
const DownloadsView = lazy(() =>
  import('./components/downloads/DownloadsView').then((m) => ({ default: m.DownloadsView }))
);
const IslamicLibraryView = lazy(() =>
  import('./components/library/IslamicLibraryView').then((m) => ({ default: m.IslamicLibraryView }))
);
const SupportView = lazy(() =>
  import('./components/support/SupportView').then((m) => ({ default: m.SupportView }))
);
const InfoPages = lazy(() =>
  import('./components/legal/InfoPages').then((m) => ({ default: m.InfoPages }))
);
const QiblaCompassModal = lazy(() =>
  import('./components/qibla/QiblaCompassModal').then((m) => ({ default: m.QiblaCompassModal }))
);
const TasbihCounterModal = lazy(() =>
  import('./components/dua-amal/TasbihCounterModal').then((m) => ({ default: m.TasbihCounterModal }))
);
const ReportModal = lazy(() =>
  import('./components/support/ReportModal').then((m) => ({ default: m.ReportModal }))
);

const MainLayout: React.FC = () => {
  const {
    route,
    ex,
    qiblaOpen,
    setQiblaOpen,
    activeTasbihItem,
    closeTasbihSession,
    reportContext,
    toast,
    dismissToast,
  } = useApp();

  // Warm primary lazy route bundles during idle time on normal connections for instant tab switches
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') {
      return;
    }

    const prefetch = () => {
      void loadMoreView();
      void loadSettingsView();
      void loadQuranView();
      void loadHadithView();
      void loadDuaAmalView();
    };

    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;

    if (ric) {
      const id = ric(prefetch, { timeout: 2500 });
      return () => (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const renderContent = () => {
    switch (route) {
      case 'home':
        return <HomeView />;
      case 'quran':
        return <QuranView />;
      case 'hadith':
        return <HadithView />;
      case 'dua':
        return <DuaAmalView />;
      case 'more':
        return <MoreView />;
      case 'calendar':
        return <CalendarView />;
      case 'settings':
        return <SettingsView />;
      case 'downloads':
        return <DownloadsView />;
      case 'library':
        return <IslamicLibraryView />;
      case 'support':
        return <SupportView />;
      case 'privacy':
      case 'terms':
      case 'content-policy':
      case 'sources':
      case 'accessibility':
      case 'about':
      case 'faq':
      case 'whats-new':
        return <InfoPages route={route} />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex flex-col font-sans transition-colors antialiased">
      <TopHeader />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-5 py-2.5 sm:py-4 md:py-5">
        <ErrorBoundary
          sectionName={route}
          fallbackTitle={ex.errUnexpectedTitle}
          fallbackMessage={ex.errUnexpectedMsg}
          retryLabel={ex.retry}
        >
          <Suspense
            fallback={
              <DeferredReveal delayMs={60}>
                <RouteSkeleton route={route} />
              </DeferredReveal>
            }
          >
            <div key={route} className="animate-page-enter">
              {renderContent()}
            </div>
          </Suspense>
        </ErrorBoundary>
        <PublicFooter />
      </main>

      <BottomNav />
      <MiniAudioPlayer />
      <PWAInstallPrompt />
      <Toast toast={toast} onDismiss={dismissToast} />

      {qiblaOpen && (
        <Suspense fallback={null}>
          <QiblaCompassModal isOpen={qiblaOpen} onClose={() => setQiblaOpen(false)} />
        </Suspense>
      )}

      {activeTasbihItem && (
        <Suspense fallback={null}>
          <TasbihCounterModal
            initialItem={activeTasbihItem}
            onClose={closeTasbihSession}
          />
        </Suspense>
      )}

      {reportContext && (
        <Suspense fallback={null}>
          <ReportModal />
        </Suspense>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary sectionName="root">
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </ErrorBoundary>
  );
}

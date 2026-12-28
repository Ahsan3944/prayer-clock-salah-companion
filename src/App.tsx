import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/navigation/TopHeader';
import { BottomNav } from './components/navigation/BottomNav';
import { PublicFooter } from './components/navigation/PublicFooter';
import { HomeView } from './components/home/HomeView';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Toast } from './components/common/Toast';
import { MiniAudioPlayer } from './components/audio/MiniAudioPlayer';

const QuranView = lazy(() =>
  import('./components/quran/QuranView').then((m) => ({ default: m.QuranView }))
);
const HadithView = lazy(() =>
  import('./components/hadith/HadithView').then((m) => ({ default: m.HadithView }))
);
const DuaAmalView = lazy(() =>
  import('./components/dua-amal/DuaAmalView').then((m) => ({ default: m.DuaAmalView }))
);
const MoreView = lazy(() =>
  import('./components/more/MoreView').then((m) => ({ default: m.MoreView }))
);
const CalendarView = lazy(() =>
  import('./components/calendar/CalendarView').then((m) => ({ default: m.CalendarView }))
);
const SettingsView = lazy(() =>
  import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView }))
);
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

const RouteLoadingFallback: React.FC = () => (
  <div
    className="w-full py-12 flex flex-col gap-3 animate-pulse"
    aria-busy="true"
    aria-live="polite"
  >
    <div className="h-7 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
    <div className="h-28 w-full rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
    <div className="h-40 w-full rounded-2xl bg-slate-200/60 dark:bg-slate-800/50" />
  </div>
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors antialiased">
      <TopHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-4 py-2.5 sm:py-4 md:py-5">
        <ErrorBoundary
          sectionName={route}
          fallbackTitle={ex.errUnexpectedTitle}
          fallbackMessage={ex.errUnexpectedMsg}
          retryLabel={ex.retry}
        >
          <Suspense fallback={<RouteLoadingFallback />}>
            {renderContent()}
          </Suspense>
        </ErrorBoundary>
        <PublicFooter />
      </main>

      <BottomNav />
      <MiniAudioPlayer />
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

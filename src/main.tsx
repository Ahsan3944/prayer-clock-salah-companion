import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initEarlyPwaPromptCapture } from './services/pwa/early-prompt';

initEarlyPwaPromptCapture();

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration is optional; app continues normally without it.
    });
  });
}

declare global {
  interface Window {
    __PRAYER_CLOCK_READY__?: boolean;
    __PRAYER_CLOCK_BOOT_TIMER__?: number;
  }
}

const FRESH_LAUNCH_INTRO_MS = 2000;

function dismissAppSplash() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__PRAYER_CLOCK_READY__) return;
  window.__PRAYER_CLOCK_READY__ = true;

  if (window.__PRAYER_CLOCK_BOOT_TIMER__ !== undefined) {
    window.clearTimeout(window.__PRAYER_CLOCK_BOOT_TIMER__);
    window.__PRAYER_CLOCK_BOOT_TIMER__ = undefined;
  }

  const splash = document.getElementById('app-splash');
  if (!splash) return;

  const prefersReduced =
    document.documentElement.classList.contains('reduce-motion') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    splash.remove();
    return;
  }

  // Calm ~2s brand intro on fresh launch/full refresh only; measured from page load
  // so slower devices never wait an extra 2s after already taking >2s to boot.
  const elapsed =
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : FRESH_LAUNCH_INTRO_MS;
  const remainingWait = Math.max(0, FRESH_LAUNCH_INTRO_MS - elapsed);

  const runExit = () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        splash.classList.add('splash-exit');
        let removed = false;
        const cleanup = () => {
          if (removed) return;
          removed = true;
          splash.remove();
        };
        splash.addEventListener('transitionend', cleanup, { once: true });
        window.setTimeout(cleanup, 360);
      });
    });
  };

  if (remainingWait > 0) {
    window.setTimeout(runExit, remainingWait);
  } else {
    runExit();
  }
}

createRoot(document.getElementById('root')!).render(<App />);
dismissAppSplash();

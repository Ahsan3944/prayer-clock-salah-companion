import { BeforeInstallPromptEvent, markPwaFlag } from './install-state';

declare global {
  interface Window {
    __DEFERRED_PWA_PROMPT__?: BeforeInstallPromptEvent | null;
    __PWA_APP_INSTALLED__?: boolean;
  }
}

type PromptListener = (prompt: BeforeInstallPromptEvent | null) => void;
type InstalledListener = () => void;

const promptListeners = new Set<PromptListener>();
const installedListeners = new Set<InstalledListener>();
let initialized = false;

function notifyPrompt(prompt: BeforeInstallPromptEvent | null) {
  promptListeners.forEach((cb) => cb(prompt));
}

function notifyInstalled() {
  installedListeners.forEach((cb) => cb());
}

/**
 * Registers global beforeinstallprompt / appinstalled listeners once at module startup
 * and adopts any event already captured by the inline script in index.html.
 */
export function initEarlyPwaPromptCapture(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  if (window.__PWA_APP_INSTALLED__) {
    markPwaFlag('installed');
  }

  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    const promptEvent = event as BeforeInstallPromptEvent;
    window.__DEFERRED_PWA_PROMPT__ = promptEvent;
    notifyPrompt(promptEvent);
  });

  window.addEventListener('appinstalled', () => {
    window.__PWA_APP_INSTALLED__ = true;
    window.__DEFERRED_PWA_PROMPT__ = null;
    markPwaFlag('installed');
    notifyPrompt(null);
    notifyInstalled();
  });
}

export function getDeferredInstallPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return window.__DEFERRED_PWA_PROMPT__ || null;
}

export function clearDeferredInstallPrompt(): void {
  if (typeof window === 'undefined') return;
  window.__DEFERRED_PWA_PROMPT__ = null;
  notifyPrompt(null);
}

export function subscribeDeferredInstallPrompt(listener: PromptListener): () => void {
  initEarlyPwaPromptCapture();
  promptListeners.add(listener);
  return () => {
    promptListeners.delete(listener);
  };
}

export function subscribeAppInstalled(listener: InstalledListener): () => void {
  initEarlyPwaPromptCapture();
  installedListeners.add(listener);
  return () => {
    installedListeners.delete(listener);
  };
}

export function wasAppInstalledEventFired(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.__PWA_APP_INSTALLED__);
}

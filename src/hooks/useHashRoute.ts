import { useCallback, useEffect, useRef, useState } from 'react';
import { AppRoute } from '../types';
import { captureWindowScroll } from '../services/navigation/scroll-restoration';
import { parsePublicPath } from '../seo/seo-config';

export interface RouteEntry {
  route: AppRoute;
  param?: string;
}

const VALID_ROUTES = new Set<AppRoute>([
  'home',
  'quran',
  'hadith',
  'dua',
  'more',
  'calendar',
  'settings',
  'downloads',
  'library',
  'support',
  'privacy',
  'terms',
  'content-policy',
  'sources',
  'accessibility',
  'about',
  'faq',
  'whats-new',
]);

export function parseHashRoute(hash: string): RouteEntry {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { route: 'home' };
  const [rawRoute, rawParam] = cleaned.split('/');
  const route = VALID_ROUTES.has(rawRoute as AppRoute) ? (rawRoute as AppRoute) : 'home';
  return { route, param: rawParam ? decodeURIComponent(rawParam) : undefined };
}

export function buildHashUrl(route: AppRoute, param?: string): string {
  return param ? `#/${route}/${encodeURIComponent(param)}` : `#/${route}`;
}

export function buildRouteScrollKey(route: AppRoute, param?: string): string {
  return param ? `${route}:${param}` : route;
}

/**
 * Computes the next route when the Calendar utility shortcut is toggled.
 * Pure helper exported for regression tests.
 */
export function computeCalendarToggleTarget(
  current: RouteEntry,
  previousNonCalendar: RouteEntry | null
): { action: 'open_calendar' | 'close_calendar'; target: RouteEntry } {
  if (current.route === 'calendar') {
    const fallback =
      previousNonCalendar && previousNonCalendar.route !== 'calendar'
        ? previousNonCalendar
        : { route: 'home' as AppRoute };
    return { action: 'close_calendar', target: fallback };
  }
  return { action: 'open_calendar', target: { route: 'calendar' } };
}

export function useHashRoute() {
  const [state, setState] = useState<RouteEntry>(() => {
    if (typeof window === 'undefined') return { route: 'home' };
    if (window.location.hash && window.location.hash.length > 1) {
      return parseHashRoute(window.location.hash);
    }
    const parsedPath = parsePublicPath(window.location.pathname);
    if (parsedPath) {
      return { route: parsedPath.route, param: parsedPath.param };
    }
    return { route: 'home' };
  });

  const previousNonCalendarRef = useRef<RouteEntry | null>(
    state.route !== 'calendar' ? state : null
  );
  const currentRef = useRef<RouteEntry>(state);
  currentRef.current = state;

  // Deliberately manage scroll restoration so browser defaults never fight anchor restoration
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    const syncRoute = (next: RouteEntry) => {
      const prev = currentRef.current;
      if (prev.route !== next.route || prev.param !== next.param) {
        captureWindowScroll(buildRouteScrollKey(prev.route, prev.param), {
          anchorSelector: '[data-scroll-anchor="true"]',
        });
        if (prev.route !== 'calendar') {
          previousNonCalendarRef.current = prev;
        }
      }
      setState(next);
    };

    const onHashChange = () => {
      syncRoute(parseHashRoute(window.location.hash));
    };

    const onPopState = () => {
      if (window.location.hash && window.location.hash.length > 1) {
        syncRoute(parseHashRoute(window.location.hash));
        return;
      }
      const parsedPath = parsePublicPath(window.location.pathname);
      if (parsedPath) {
        syncRoute({ route: parsedPath.route, param: parsedPath.param });
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = useCallback(
    (route: AppRoute, param?: string, options?: { replace?: boolean; scrollToTop?: boolean }) => {
      const prev = currentRef.current;
      if (prev.route !== route || prev.param !== param) {
        captureWindowScroll(buildRouteScrollKey(prev.route, prev.param), {
          anchorSelector: '[data-scroll-anchor="true"]',
        });
        if (prev.route !== 'calendar') {
          previousNonCalendarRef.current = prev;
        }
      }

      const nextHash = buildHashUrl(route, param);
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        if (options?.replace && window.history?.replaceState) {
          window.history.replaceState(null, '', nextHash);
        } else {
          window.location.hash = nextHash;
        }
      }

      setState({ route, param });

      // Only scroll to top when explicitly requested (never unconditionally!)
      if (options?.scrollToTop && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  const toggleCalendar = useCallback(() => {
    const current = currentRef.current;
    const { action, target } = computeCalendarToggleTarget(
      current,
      previousNonCalendarRef.current
    );

    if (action === 'open_calendar') {
      // Save current view before opening Calendar (never stack duplicate Calendar entries)
      captureWindowScroll(buildRouteScrollKey(current.route, current.param), {
        anchorSelector: '[data-scroll-anchor="true"]',
      });
      previousNonCalendarRef.current = current;
      navigate('calendar', undefined, { replace: false, scrollToTop: true });
    } else {
      navigate(target.route, target.param, { replace: true, scrollToTop: false });
    }
  }, [navigate]);

  return {
    route: state.route,
    routeParam: state.param,
    previousRoute: previousNonCalendarRef.current,
    navigate,
    toggleCalendar,
  };
}

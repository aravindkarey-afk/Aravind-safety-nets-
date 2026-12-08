import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Google Analytics 4 measurement ID. Must match the `gtag('config', ...)`
 * call in index.html, where the shared gtag.js loader is installed.
 */
export const GA4_MEASUREMENT_ID = 'G-M3MV4B2YFT';

/**
 * Sends a GA4 `page_view` on every client-side route change.
 *
 * The initial page load is already recorded by the `gtag('config', ...)`
 * call in index.html, so the first render is skipped to avoid a duplicate
 * page_view. Subsequent navigations (this is a React Router SPA, so no full
 * page reload happens) are reported with the new path and document title.
 *
 * Must be rendered inside the router (RootLayout is) so `useLocation` works.
 */
export default function GaPageViewTracker() {
  const location = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof window.gtag !== 'function') return;
    window.gtag('config', GA4_MEASUREMENT_ID, {
      page_path: location.pathname + location.search,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}

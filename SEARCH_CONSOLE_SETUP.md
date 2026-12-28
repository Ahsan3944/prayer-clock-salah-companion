# Search Console & Webmaster Setup — Owner Guide

**Status:** `PENDING OWNER CONFIGURATION` (no external accounts were created or forms submitted automatically).

## 1. Environment Variables (Optional, Server-Side Only)

Set these in your production host environment only after you publish the site:

| Variable | Purpose | Notes |
| --- | --- | --- |
| `APP_PUBLIC_ORIGIN` | Overrides canonical origin (defaults to `https://prayer-clock-salah-companion.ai.studio`) | Rejects `localhost`, `127.0.0.1`, `ais-dev-*`, `ais-pre-*`, `*.run.app`, `*.local` automatically. |
| `VITE_PUBLIC_ORIGIN` | Client-side canonical fallback for dynamic meta sync | Public URL only — never put secrets here. |
| `GOOGLE_SITE_VERIFICATION` | Injects `<meta name="google-site-verification" content="...">` | Injected server-side only when non-empty. |
| `BING_SITE_VERIFICATION` | Injects `<meta name="msvalidate.01" content="...">` | Injected server-side only when non-empty. |

## 2. Google Search Console Steps

1. Open Google Search Console and add a property for `https://prayer-clock-salah-companion.ai.studio` (or your custom domain).
2. Choose **HTML tag** verification, copy only the `content="..."` token value, and set `GOOGLE_SITE_VERIFICATION` in your hosting environment.
3. Redeploy/restart the production server and verify the meta tag appears in the initial HTML source.
4. Click **Verify** in Google Search Console.
5. Submit `https://prayer-clock-salah-companion.ai.studio/sitemap.xml` under **Sitemaps**.
6. Inspect key URLs (`/en/`, `/bn/`, `/hi/`, `/ur/`, `/ar/`, `/en/about`, `/en/faq`, `/ar/prayer-times/makkah`) using **URL Inspection** to confirm `index, follow` and canonical selection.

## 3. Bing Webmaster Tools Steps

1. Sign in to Bing Webmaster Tools (can import from Google Search Console or verify manually).
2. If verifying manually, copy the `msvalidate.01` token into `BING_SITE_VERIFICATION`, restart production, and verify.
3. Submit `https://prayer-clock-salah-companion.ai.studio/sitemap.xml`.

## 4. Important Reminders

- Preview/development hosts (`ais-dev-*`, `ais-pre-*`, `localhost`, `*.run.app`) intentionally return `noindex, nofollow` and `Disallow: /` in `robots.txt` — do **not** submit preview URLs to search engines.
- Never paste API keys or private secrets into `VITE_*` variables.

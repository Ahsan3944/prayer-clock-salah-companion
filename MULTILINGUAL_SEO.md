# Multilingual SEO — Prayer Clock – Salah Companion

## 1. Supported Languages & Directionality

| Code | Native Name | HTML `dir` | OpenGraph Locale | URL Prefix |
| --- | --- | --- | --- | --- |
| `en` | English | `ltr` | `en_US` | `/en/` |
| `bn` | বাংলা | `ltr` | `bn_BD` | `/bn/` |
| `hi` | हिन्दी | `ltr` | `hi_IN` | `/hi/` |
| `ur` | اردو | `rtl` | `ur_PK` | `/ur/` |
| `ar` | العربية | `rtl` | `ar_AR` | `/ar/` |

## 2. Reciprocal `hreflang` Strategy

- Every indexable page emits **6** `<link rel="alternate" hreflang="...">` tags: `en`, `bn`, `hi`, `ur`, `ar`, and `x-default` (pointing to the English URL for the same route slug).
- The exact same 6 alternate links are emitted in `sitemap.xml` via `xmlns:xhtml="http://www.w3.org/1999/xhtml"`.
- Verified automatically across all 170 URLs in `src/__tests__/seo-readiness.test.ts`.

## 3. Canonical & Uniqueness Guarantees

- Every localized URL has a **self-referencing canonical** URL using `https://prayer-clock-salah-companion.ai.studio` (or owner-configured `APP_PUBLIC_ORIGIN`).
- Every title and description is unique within each language across all 34 slugs (`34 × 5 = 170` total URLs).
- Root alias `/` serves English SSR content with canonical pointing to `https://prayer-clock-salah-companion.ai.studio/en/`.

## 4. Language Switching & Crawlable Discovery

- `PublicFooter.tsx` renders standard `<a href>` links pointing to the equivalent localized path in all 5 languages so both users and crawlers can traverse every language variant directly.
- Arabic (`ar`) and Urdu (`ur`) pages emit `<html lang="ar" dir="rtl">` and `<html lang="ur" dir="rtl">` in the initial server response before JavaScript executes.

## 5. Content Integrity Note

- All religious Arabic texts and IslamHouse `2026-12-28` corrections remain unchanged.
- Translations of About (18 sections) and FAQ (35 questions) are honest, attribution-focused, and avoid fabricating awards, dates, or scholarly endorsements.

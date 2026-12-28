# Owner Setup Guide

**Updated**: 2026-12-28

## 1. Direct Email Reporting (`POST /api/reports`)
Supported provider: **`resend`** (server-side only — never prefix variables with `VITE_`).

Required server-side environment variables:
1. `REPORT_RECIPIENT_EMAIL` — destination inbox (e.g., `ultraopbiz@gmail.com`)
2. `REPORT_FROM_EMAIL` — `onboarding@resend.dev` (sandbox: delivers only to the email tied to your Resend account) or a verified domain sender (e.g., `noreply@yourdomain.com`)
3. `REPORT_EMAIL_PROVIDER=resend`
4. `REPORT_EMAIL_API_KEY` — your Resend API key

### Important Diagnosis Note (2026-12-28)
- Standalone agent shell commands report these four variables as unset because AI Studio injects Secrets directly into the **running server process**, not into bash shells.
- The **live running dev server** `GET /api/health` returned HTTP `200` `{"ok":true,"reportingConfigured":true}`.
- Before publishing, confirm these exact four variables are also configured in your **Production/Published** Secrets panel and that `REPORT_FROM_EMAIL` is authorized to send to `REPORT_RECIPIENT_EMAIL` in Resend.
- No real email was sent during verification.
- On static hosting (e.g., GitHub Pages) or if credentials are missing/invalid, `POST /api/reports` returns HTTP `503 { status: "not_configured" }` and the UI honestly offers **Open Email App** (`mailto:ultraopbiz@gmail.com`), **Copy Report Text**, and **Save Draft Locally**.

## 2. IslamHouse API Integration (Currently Disabled)
During live verification on `2026-12-28`, `https://api.islamhouse.com/v1/` still returned HTTP `404`.
Keep `APP_CONFIG.features.islamHouseEnabled = false` until official API documentation/key access and redistribution terms are confirmed.

## 3. Legal & Content Review Before Public Launch
- Review `src/components/legal/InfoPages.tsx` (`privacy`, `terms`, `content-policy`) and consider translating legal/FAQ body prose into `bn`, `hi`, `ur`, and `ar`.
- Review `44` verified Duas, `15` Learn lessons, and `8` pending items in `src/data/pending-review-manifest.ts` with qualified native-speaking reviewers.

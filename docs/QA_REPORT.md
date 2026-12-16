# IndustryHires — Phase 7 QA & Verification Report

**Date:** December 3, 2026  
**Scope:** End-to-end verification of the IndustryHires Master UI/UX Transformation across `industryhires-web-app` (Next.js `16.4.6`, React 19, Tailwind CSS v4) and `IndustryHires` (Express 5, Prisma, PostgreSQL).

---

## 1. Executive Summary

| Verification Gate | Status | Result |
| --- | --- | --- |
| Backend Typecheck / Build (`IndustryHires`) | **PASS** | `npm run lint` + `npm run build` clean (0 errors) |
| Backend Integration Tests (`Vitest`) | **PASS** | `5/5` test files, `18/18` tests passing against isolated `industryhires_test` DB |
| Frontend Typecheck & ESLint (`industryhires-web-app`) | **PASS** | `npm run typecheck` + `npm run lint` (0 errors, 0 warnings) |
| Frontend Production Build (`next build`) | **PASS** | `38/38` routes compiled & prerendered cleanly (`cacheComponents` + `reactCompiler`) |
| Playwright E2E Functional Suite (`--project=e2e`) | **PASS** | `15/15` end-to-end specs passing (including full cross-role release gate) |
| Playwright Responsive Suite (`--project=responsive`) | **PASS** | `4/4` tests passing across `375px`, `768px`, `1440px` (public + all portals) |
| Playwright WCAG 2.2 AA Accessibility (`--project=a11y`) | **PASS** | `5/5` tests passing — **0 Critical / 0 Serious** Axe violations in Light & Dark |
| Playwright Visual Regression (`--project=visual`) | **PASS** | `31/31` tests (`42` snapshots across `375/768/1440px` × Light/Dark) passing deterministically |
| Lighthouse CI Lab Audit (`lighthouserc.json`) | **PASS** | `5/5` public & auth routes passing all assertions (`99–100` Performance, `100` Accessibility, `100` SEO) |
| Client Bundle Secret Scan (`.next/static`) | **PASS** | `0` server-only secrets (`DATABASE_URL`, JWT secrets, R2 keys, Resend key, seed passwords) |

---

## 2. Test Isolation & Determinism Architecture

- **Database Isolation:** All backend tests and Playwright QA runs execute exclusively against the dedicated PostgreSQL database `industryhires_test` on `localhost:5433`. The deterministic seeder (`IndustryHires/scripts/seed-e2e.ts`) enforces a hard safety guard refusing to truncate or seed any database whose `DATABASE_URL` does not include `industryhires_test`.
- **Port Isolation:** Playwright boots an isolated production Next.js server on `http://localhost:3010` and a built test Express API on `http://127.0.0.1:5001` (`reuseExistingServer: false`), avoiding collisions with developer servers on `:3000` / `:5000`.
- **R2 Upload Mock Mode:** Under `NODE_ENV=test` + `E2E_MOCK_R2=1` (`IndustryHires/src/helper/r2.ts`), R2 presign/download endpoints emit deterministic `https://r2-mock.local/...` URLs and `%PDF-1.4` magic-byte buffers. Playwright intercepts `https://r2-mock.local/**` in browser contexts (`tests/e2e/fixtures/r2-mock.ts`), exercising the full presign → PUT → confirm → download → audit-log pipeline without touching Cloudflare R2 production buckets.

---

## 3. Functional E2E & Cross-Role Verification (`15/15` Passing)

| Spec File | Verified Journeys & Security Invariants |
| --- | --- |
| `public-navigation.spec.ts` | Daylight-default theme + dark toggle persistence across reloads, homepage hero/belts/featured roles, zero anonymous `403` responses on `/auth/refresh`, URL-synced `/jobs` search & belt filters + reload persistence + empty state, confidential agency client redaction on `/jobs/[id]`, graceful `404` for invalid job IDs. |
| `auth-and-rbac.spec.ts` | Invalid credential rejection, disabled account rejection, `?next=` post-login redirect preservation, logout cookie invalidation, candidate registration + duplicate email validation, invalid token handling on `/forgot-password`, `/reset-password`, and `/verify-email`, strict cross-role RBAC redirects across Candidate, Employer/Agency, and Admin portals. |
| `candidate-journey.spec.ts` | Profile & preferences save (`PATCH /candidate/profile` & `/preferences`) with persistence across reloads, resume client/server validation, R2 presign/PUT/confirm upload, set-primary, download, soft-delete, applications list and `/candidate/applications/[id]` timeline inspection. |
| `employer-agency-journey.spec.ts` | Unverified company R2 verification upload (`POST /organization/verification/presign` + submit) and blocked job submission, verified company draft edit → submit → pause + team member invitation & role management (`/org/members`), verified agency mandate confirmation gate before saving agency roles. |
| `admin-operations.spec.ts` | Admin dashboard queues, organization verification inspection & approval (`PENDING` → `VERIFIED`), job moderation approval (`PENDING_REVIEW` → `PUBLISHED`), candidate directory search (`/admin/candidates`), and audit log filter & inspection (`/admin/audit-logs`). |
| `release-lifecycle.spec.ts` | **Critical business-rule gate:** Candidate applies with explicit consent → Owning org is blocked (`404`) from viewing application or downloading resume before release → Admin records private internal note, saves structured rubric as `SHORTLISTED`, explicitly releases to owning org → Unrelated second verified org (`Gulfport Pigments`) still receives `404` on both application and resume → Owning org views released candidate **without** seeing private admin notes, downloads resume (logged), schedules interview, and records `SELECTED` outcome → Candidate sees full status timeline, interview details, and outcome → Admin audit log records both `APPLICATION_RELEASED` and `RESUME_DOWNLOAD_URL_ISSUED`. |

---

## 4. Responsive Layout Verification (`4/4` Passing)

Verified across `375×812` (mobile), `768×1024` (tablet), and `1440×900` (desktop) on all public routes and authenticated portals:

- `document.documentElement.scrollWidth <= window.innerWidth + 1` on every tested route.
- Mobile hamburger / slide-out drawer navigation and desktop sidebar visibility verified cleanly.
- All scroll-reveal sections (`FadeUp`) resolve cleanly to `opacity: 1` when scrolled into view.
- **Defect Caught & Fixed During QA:** `/candidate` exhibited minor horizontal overflow at `375px` due to grid children lacking `min-w-0`. Resolved by adding `min-w-0` on grid cards in `src/app/candidate/page.tsx` and `overflow-x-clip` on the outer shell in `src/components/app-shell.tsx`.

---

## 5. WCAG 2.2 AA Accessibility Audit (`5/5` Passing)

Audited via `@axe-core/playwright` with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` across all public routes, auth routes, and authenticated Candidate / Employer / Agency / Admin views in **both Light and Dark modes**, plus keyboard focus, skip-to-main-content link, modal `Escape` dismissal, and `prefers-reduced-motion: reduce`.

### Defects Caught & Resolved During QA

1. **WCAG 1.4.1 (`link-in-text-block`):** Added explicit `underline underline-offset-2` to inline prose links across `/how-screening-works`, `/register`, `/login`, `/forgot-password`, `/verify-email`, `/privacy`, and `/jobs/[id]/apply`.
2. **WCAG 1.4.3 (`color-contrast` in Dark Mode):**
   - Boosted dark `--accent` from `#5b7cfa` → `#93afff` (`--accent-hover: #acc2ff`, `--accent-soft: rgba(147, 175, 255, 0.13)`) so active navigation pills and status links exceed `5.7:1` even over translucent fills (previously `4.23:1`).
   - Boosted dark `--danger` from `#f87171` → `#fca5a5` (`--danger-soft: rgba(252, 165, 165, 0.13)`) so destructive ghost/soft buttons on dark cards exceed `6.2:1` (previously `4.19:1`).
3. **WCAG 2.5.3 (`label-content-name-mismatch`):** Updated user account menu `aria-label` in `src/components/app-shell.tsx` and `src/components/site-header.tsx` to include the visible email text (`User account menu: ${user.email}`).
4. **WCAG 4.1.2 (`aria-valid-attr-value` on Tabs):** Wrapped tab-controlled content regions in `<TabsContent value={...}>` across `/register`, `/candidate/applications`, `/org/jobs`, `/admin/organizations`, `/admin/jobs`, and `/admin/screening` so every active `role="tab"` `aria-controls` resolves to a mounted `role="tabpanel"`.

### Exception Register

- **Active Exceptions:** None (`0` Critical, `0` Serious violations remaining across all audited routes in both Light and Dark themes).

---

## 6. Visual Regression Matrix & Baseline Governance (`31/31` Passing)

- **Coverage:** `42` deterministic full-page PNG snapshots stored under `tests/e2e/__snapshots__/visual-regression.spec.ts/`:
  - Public & Auth (`/`, `/jobs`, `/employers`, `/how-screening-works`, `/login`) × `{light, dark}` × `{375px, 768px, 1440px}` (`30` baselines)
  - Authenticated Portals (`/candidate`, `/org`, `/admin/screening/[id]`) × `{light, dark}` × `{375px, 1440px}` (`12` baselines)
- **Determinism Controls:** Animations disabled (`animations: "disabled"`), `document.fonts.ready` awaited, seeded fixtures fixed, and dynamic timestamps masked via `[data-visual-mask]`.
- **Verification:** Re-running `npm run test:visual` without `--update-snapshots` passed `31/31` (`100%` deterministic match).
- **CI Baseline Governance Policy:**
  - The local baselines generated on Windows establish deterministic verification locally.
  - Before enabling blocking visual checks in GitHub Actions Linux runners (`.github/workflows/qa-pipeline.yml`), refresh baselines once inside the pinned `mcr.microsoft.com/playwright:v1.58.2-noble` Linux container to eliminate OS-level font rasterization drift.
  - **No-auto-approve policy:** CI must never run `--update-snapshots`; intentional design changes require explicit PR diff review of updated PNG baselines.

---

## 7. Lab Performance Benchmarks (Lighthouse CI)

> **Important Distinction:** The numbers below are **Lab measurements** collected via headless Chrome (`@lhci/cli`, desktop preset, local Windows 11 workstation against production `next start -p 3010` + built Express API `:5001`). They are **not** Real-User Field Data (CrUX / RUM); `INP` is approximated in lab via `Total Blocking Time (TBT)`. Real-user CWV monitoring should be enabled post-launch.

| Route | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | **99** | **100** | **96** | **100** | 267 ms | 897 ms | 10 ms | `0.0000` |
| `/jobs` | **99** | **100** | **96** | **100** | 222 ms | 860 ms | 9 ms | `0.0201` |
| `/employers` | **100** | **100** | **100** | **100** | 218 ms | 707 ms | 0 ms | `0.0000` |
| `/how-screening-works` | **100** | **100** | **100** | **100** | 219 ms | 708 ms | 0 ms | `0.0000` |
| `/login` | **100** | **100** | **100** | **100** | 219 ms | 766 ms | 8 ms | `0.0007` |

All 5 routes comfortably exceed every threshold in `lighthouserc.json` (`LCP <= 2500ms`, `TBT <= 200ms`, `CLS <= 0.1`, `Accessibility >= 95`).

---

## 8. Security & Data Integrity Checks

- **Cookie & Auth Hardening:** `httpOnly` + `SameSite` refresh token cookies, short-lived bearer access tokens, explicit `403` handling on unauthenticated refresh without polluting anonymous public pages, Next.js 16 `proxy.ts` edge route protection.
- **Cross-Tenant Isolation:** Verified via E2E that unreleased applications return `404` to the owning organization, released applications return `404` to unrelated organizations, and private `AdminScreeningNote` records are never exposed to non-admin roles.
- **Upload Integrity:** Server-side PDF/DOC/DOCX magic-byte verification enforced on resume confirmation (`IndustryHires/src/modules/candidates/candidates.service.ts`) alongside client-side type & size validation.
- **Client Bundle Secret Hygiene:** Verified `0` matches for `DATABASE_URL`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `R2_SECRET_ACCESS_KEY`, `RESEND_API_KEY`, and seed credentials across `.next/static/**`.

---

## 9. Production Launch Prerequisites (Operational Checklist)

Before switching from staging to live production traffic, complete these infrastructure items in `IndustryHires`:

1. **Malware Scanning:** Replace `StubMalwareScanner` with a production ClamAV / cloud AV integration in the resume & verification document upload pipeline.
2. **Transactional Email:** Provision a verified sending domain and `RESEND_API_KEY` for email verification, password reset, and interview/release notifications.
3. **Background Worker Deployment:** Run the email/notification worker process (`src/workers/email.worker.ts`) alongside the API service with Redis configured.
4. **Cloudflare R2 CORS & Bucket Policies:** Configure bucket CORS to allow `PUT` from the production web origin (`https://industryhires.in` or equivalent) and keep objects private (access strictly via short-lived presigned URLs).
5. **CI Visual Baselines:** Generate Linux PNG baselines inside the pinned Playwright Docker container for `.github/workflows/qa-pipeline.yml`.

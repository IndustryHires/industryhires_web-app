# Shift Board: public site design rules

The look and behaviour of every public page on IndustryHires. The idea is a plant-gate notice board: direct, practical, confident. **Jobs are the hero.**

Applies to everything in `src/app/(public)`. It does **not** apply to `/candidate`, `/org` or `/admin`.

## Fonts

- Anek Latin through `next/font`, set up in `src/lib/board.ts`.
- Headlines: heavy and condensed. Use `font-display` (weight 800, width 78%).
- Body: normal width, at least 16px. That means `text-base` or larger, never `text-sm` or `text-xs`.
- Check that ₹ displays well wherever pay is shown.

## Colours

| Name | Value | Use |
|---|---|---|
| White | `#FFFFFF` | Page background |
| Sign blue | `#0B4EA2` | Header, links, main buttons |
| Safety yellow | `#FFC20E` | Highlights, always with black text on it |
| Black | `#111111` | Text, strong rules, footer |

- Never put yellow text on white.
- Green, amber and red are for status only.
- Supporting tints (dark blue for hover, pale blue, greys) live in `src/app/(public)/board.css`. Don't add new ones in components.

## Shape

- Strong rules, table-like rows, square or 2–4px corners.
- No card grids, shadows, pills everywhere, or icons in tinted squares.

## Never use

- Cream backgrounds, serif headlines or terracotta.
- Small capitals above headings, or 01/02/03 numbering.
- Toy tank drawings or any "SLOT" image.
- An arrow after every link, or text joined with middle dots.

## Logo

The "H" gate mark in black and blue on yellow: `src/components/site-logo.tsx`. Dashboards keep `BrandMark`.

## Words

- Short, plain English that a plant operator understands at once.
- No developer terms (PENDING_REVIEW, READY, 404, signed URL, API) and no "Radical Transparency".
- Never invent jobs, employers, numbers, testimonials, photos or contact details. If something is missing, leave it out and say so.

## Homepage, in this order

1. Simple header with clear "Find jobs" and "For employers" routes.
2. Headline close to "Jobs in Gujarat's chemical estates", with search directly below.
3. Full-width job board: role, employer, estate, pay, and shift only if that field exists. Estate filters on top with real counts. On mobile, each row is a compact two-line entry with no sideways scrolling.
4. One screening strip that explains the process once.
5. One bold employer band with a registration link.
6. Footer.

The board must look intentional with 0, 3 or 20 jobs. Only show category shortcuts that return jobs. Aim for under 4,500px tall on mobile.

## Motion

- Use the installed `motion` package. Don't add GSAP.
- Signature: choosing an estate makes the job rows physically re-sort. Matching jobs move to the top and the rest dim. 300–450ms, no bounce.
- Otherwise only quick hover, press and focus feedback. No fade-up on scroll, parallax, counters or looping effects.
- Respect `prefers-reduced-motion`.
- Jobs must be visible without JavaScript.
- Keep it smooth on cheap Android phones.

## Keeping dashboards separate

- All values are set on the `.board` class in `src/app/(public)/board.css`. The `(public)` layout applies it.
- Don't change `globals.css` for public design work.
- Menus and panels that open outside the page layout (Sheet, DropdownMenu) need `boardClass` passed to them.
- Don't switch the design on with `:root` or `:has(.board)`. Next.js can keep a previous page hidden in the DOM, which would leak this design into a dashboard.

## Must not break

- Login, sessions, the `ih_csrf` cookie, `?next=` links and role-based access.
- Registration (`?role=`), password reset, email verification, job search and its URL filters, apply, and job posting.
- Privacy rules: consent wording, hidden unreleased candidates, confidential agency clients, private staff notes.
- Uploads, and the contact form opening the visitor's email app.
- Page titles, job structured data, canonical links, sitemap and robots.
- The `/api/v1` connection, installable app and service worker.
- Never weaken a test that checks behaviour. Update a test only when approved wording or visuals changed.

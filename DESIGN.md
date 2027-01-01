# Plant Grid: design rules for the whole site

The look and behaviour of every Vacenco page. Bento grids built from real black and white plant photos, big plain type and one yellow accent. Minimal, precise, confident.

There are three levels, all from the same parts:

1. **Homepage.** The full treatment, with real depth: tiles are thick plates that tilt and settle, and one steel part is shown like a product photo.
2. **Other public pages.** The same tiles, photos and type. Tiles below the first screen rise once. `/jobs`, forms and account pages do not move.
3. **Dashboards** (`/candidate`, `/org`, `/admin`). White panels on the grey canvas. No photos, no movement, nothing decorative. The person is here to finish a task.

## Where things live

| File | What |
|---|---|
| `src/app/globals.css` | Every colour, text size and corner. `.display`, `.panel`, `.well`, `.link` |
| `src/app/(public)/site.css` | Public tiles, buttons, headlines and page openings. Scoped to `.board` |
| `src/app/(public)/job-board.css` | The job search and cards, on the homepage and `/jobs` |
| `src/app/(public)/home.css` | Homepage only |
| `src/components/ui/` | Buttons, fields, panels, tables, dialogs. Used by dashboards, forms and the job pages |
| `src/components/public-page.tsx` | Header, content and footer for a public page |
| `src/components/marketing/blocks.tsx` | `Opening`, `TextTile`, `Features`, `Stages`, `Closing` |
| `src/lib/labels.ts` | Plain words for every code the API returns |

## Fonts

- Anek Latin through `next/font`, set up in `src/app/layout.tsx`.
- Headlines: `display` (weight 700, width 84%). Public pages add `page-title`, `section-title` or `tile-title` for size.
- Logo and footer headings: `font-display` (weight 800, width 78%).
- Body text is 17px. The smallest text on the site is 15px, for badges.
- Check that ₹ displays well wherever pay is shown.

## Colours

| Name | Value | Use |
|---|---|---|
| Grid | `#ECEEF0` | Page background and header. Cool grey, never cream |
| White | `#FFFFFF` | Tiles, panels, text on dark |
| Graphite | `#0C0D0F` | Dark tiles, the footer and the screening scene |
| Safety yellow | `#FFC20E` | The one accent. See below |
| Black | `#111111` | Text, main buttons, the current page in a menu |

- Safety yellow: one main action per screen, the homepage job count and gasket, and on the admin overview the number of things waiting. Black text on it. Never yellow text on white.
- Green, amber and red are for status only, through `StatusBadge` and `Notice`.

## Photos

- From Unsplash, all black and white with the same contrast, so they look like one shoot. Files and credits are in `public/images/plant/`.
- Never caption or describe a photo as a named site, a customer or a Vacenco worker. Most were taken elsewhere.
- Photos that only set the scene have an empty `alt`.
- Give each photo a whole tile. Put text on a photo only over a plain dark foot.

## Grid and tiles

- `Tile` in `src/components/tile.tsx`. Homepage areas are named in `home.css`, with a different layout for phones, tablets and desktops.
- One idea per tile. A tile is a photo, a number, a list or one action.
- Corners 24px on desktop and 18px on phones. Gaps 12px and 8px. Buttons are full pills.
- No shadows, borders or icons on tiles. Depth comes from real 3D movement only.

## Dashboards

- Every page starts with `PageHeader`: what it is, one line of help, and the main action on the right.
- Put the work first. Show what is waiting for this person, then lists, then totals.
- Each group of information is one `Panel`. Use `Facts` for label and value pairs, `DataTable` for lists (it becomes cards on phones), `FilterPills` for views.
- Show everything the API returns that the person is allowed to see. An empty value says "Not given", so missing information is visible.
- Never show a raw code such as `UNDER_SCREENING`. Add a label to `src/lib/labels.ts`. The audit log is the exception: it shows the label and the code.
- Say what will happen before an action that tells someone, shares details or cannot be undone.
- Say who can see a field when it is not obvious, for example the screening summary and outcome notes.
- Filters that people may share or link to are kept in the address.

## 3D

- **Plates.** The first grid opens as a tilted plane of thick plates and lies flat as you scroll. The pose is the `--t` value in `home.css` (1 tilted, 0 flat).
- **Steel joint.** `flange-scene.ts` (three.js) is built to real proportions: weld-neck flanges, gasket, studs and nuts, lit by studio softboxes. It closes as you scroll to show how screening works: your half, our check as the gasket, the employer's half.
- `joint.webp` is a render of the same model, used on phones, with reduced motion and without WebGL. Render it again if the model changes.
- Nothing floats, spins or bounces for decoration. If a 3D object could pass for a toy or an app icon, remove it.

## Never use

- Cream backgrounds, serif headlines or terracotta.
- Small capitals above headings, or 01/02/03 numbering. Plain "1." is fine for real steps and rules.
- Toy illustrations, glows, glass cards or gradient blobs. The only gradient allowed is the dark foot under text on a photo.
- Any "SLOT" image.
- An arrow after every link, or text joined with middle dots.

## Logo

The Vacenco logo, in one colour: black on light backgrounds, white on dark. The mark is the V of the name, a person with raised arms crossed by a swoosh; the arms are cut away around the swoosh so it reads as passing over them. The A has no crossbar and holds a solid triangle. Never recolour it; the site's only accent stays safety yellow.

- Header and footer: `src/components/site-logo.tsx` (inline SVG in the text colour).
- Files in `public/brand/`: `vacenco-logo.svg` and `.png` (full logo with refinery skyline and "Industrial talent network"), `vacenco-lockup.svg`, `vacenco-lockup-white.svg`, `vacenco-mark.svg`.
- App icons in `public/icons/` and `src/app/favicon.ico`: the mark on a white tile.

## Words

- Short, plain English that a plant operator understands at once.
- No developer terms (PENDING_REVIEW, READY, 404, signed URL, API) and no "Radical Transparency".
- Never invent jobs, employers, numbers, testimonials, photos or contact details. If something is missing, leave it out and say so.

## Homepage storyboard

Pace: big, calm, big, medium, quiet end.

1. **Opening.** Headline and a working search on the left, the tilted grid on the right. *On scroll:* the search clears out and the grid swings flat to fill the screen: plant crew photo, number of open jobs, the no-fee promise, create a profile.
2. **Job board. White, calm.** No animation: a search box, a searchable list of locations with real counts, and up to nine job cards. Searching looks through every open job. `/jobs` uses the same search and cards, plus filters. "Use my current location" picks the closest place in the browser from the list in `src/lib/near-me.ts`; the position is never sent anywhere. The small icons on the cards are the one exception to "no icons on tiles".
3. **Screening. Graphite, held for about one screen.** The steel joint closes while three numbered steps fill in.
4. **Hiring grid.** Company registration over a night photo, agency registration, and how employers are checked. Tiles rise out of depth and settle.
5. **Footer.** Plain, lined up with the grid.

The board must look intentional with 0, 3 or 20 jobs.

## Motion

Who animates what:

| Tool | Job |
|---|---|
| CSS | The headline reveal (it must not wait for JavaScript), the header hiding, hover, press and focus |
| `gsap` with `@gsap/react` and ScrollTrigger | Everything tied to scrolling, and tiles leaning toward the pointer. Homepage: `home-motion.tsx`. Other public pages: `page-motion.tsx` |
| `three` | Only the steel joint. Runs in a Web Worker so it can't hold up scrolling, loaded shortly before it is needed, drawn only when something changes |
| `lenis` | Smooth wheel scrolling on the homepage, mouse and trackpad only |

- Never animate one element with two tools. If both are needed, nest two elements.
- Every effect needs a purpose. After a big scene, go calm.
- Animate `transform`, `opacity` and `clip-path` only.
- Pin a scene for 2 screen heights at most.
- No preloader, custom cursor, blocked scrolling or endless loops.
- Below 1024px: no held scenes, no three.js, and only a slight tilt on the first grid.
- With `prefers-reduced-motion` or without JavaScript: all content is there and nothing is hidden or stuck. Only hide something for an animation from inside the script that will reveal it.
- Don't put public content inside `<Suspense>` or add a `loading.tsx` above it. Next hides that HTML until JavaScript runs. Job pages are the exception, because they load on request.
- Targets: 60fps, LCP under 2.5s, no layout shift. Lazy-load images below the hero.

## Must not break

- Login (it asks `/auth/csrf` for a token first), sessions, the `ih_csrf` cookie, `?next=` links and role-based access.
- Registration (`?role=`), password reset, email verification, job search and its URL filters, apply, and job posting.
- Privacy rules: consent wording, hidden unreleased candidates, confidential agency clients, private staff notes.
- Uploads, and the contact form opening the visitor's email app.
- Page titles, job structured data, canonical links, sitemap and robots.
- The `/api/v1` connection, installable app and service worker.
- Never weaken a test that checks behaviour. Update a test only when approved wording or visuals changed.

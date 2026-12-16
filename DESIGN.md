# Plant Grid: public site design rules

The look and behaviour of every public page on IndustryHires. Bento grids built from real black and white plant photos, big plain type and one yellow accent, with real depth: tiles are thick plates that tilt and settle, and one steel part is shown like a product photo. Minimal, precise, confident. **Jobs are still the point**: nothing delays them.

Applies to everything in `src/app/(public)`. It does **not** apply to `/candidate`, `/org` or `/admin`.

The homepage gets the full treatment. Other public pages use the same type and will move to this look later. Until then they keep the blue header. `/jobs` and all forms stay fast and calm.

## Fonts

- Anek Latin through `next/font`, set up in `src/lib/board.ts`.
- Homepage headlines: `display` (weight 700, width 84%) with `section-title` or `tile-title` for size.
- Other public pages: `font-display` (weight 800, width 78%).
- Body: normal width, at least 16px. Never `text-sm` or `text-xs`.
- Check that ₹ displays well wherever pay is shown.

## Colours

| Name | Value | Use |
|---|---|---|
| Grid | `#ECEEF0` | Homepage background and header. Cool grey, never cream |
| White | `#FFFFFF` | Tiles, job board, text on dark |
| Graphite | `#0C0D0F` | Dark tiles and the screening scene |
| Safety yellow | `#FFC20E` | The one accent. See below |
| Black | `#111111` | Text and main buttons |
| Sign blue | `#0B4EA2` | Other public pages only |

- Safety yellow: one main action per screen, plus the job count tile and the gasket. Black text on it. Never yellow text on white.
- Green, amber and red are for status only.
- Values live in `src/app/(public)/board.css`. The edge shades of the plates are in `home.css`.

## Photos

- From Unsplash, all black and white with the same contrast, so they look like one shoot. Files and credits are in `public/images/plant/`.
- Never caption or describe a photo as a Gujarat estate, a customer or an IndustryHires worker. Most were taken elsewhere.
- Photos that only set the scene have an empty `alt`.
- Give each photo a whole tile. Put text on a photo only over a plain dark foot.

## Grid and tiles

- `Tile` in `src/components/home/tile.tsx`. Areas are named in `home.css`, with a different layout for phones, tablets and desktops.
- One idea per tile. A tile is a photo, a number, a list or one action.
- Corners 24px on desktop and 18px on phones. Gaps 12px and 8px. Buttons are full pills.
- No shadows, borders or icons on tiles. Depth comes from real 3D movement only.

## 3D

- **Plates.** The first grid opens as a tilted plane of thick plates and lies flat as you scroll. The pose is the `--t` value in `home.css` (1 tilted, 0 flat).
- **Steel joint.** `flange-scene.ts` (three.js) is built to real proportions: weld-neck flanges, gasket, studs and nuts, lit by studio softboxes. It closes as you scroll to show how screening works: your half, our check as the gasket, the employer's half.
- `joint.webp` is a render of the same model, used on phones, with reduced motion and without WebGL. Render it again if the model changes.
- Nothing floats, spins or bounces for decoration. If a 3D object could pass for a toy or an app icon, remove it.

## Never use

- Cream backgrounds, serif headlines or terracotta.
- Small capitals above headings, or 01/02/03 numbering.
- Toy illustrations, glows, glass cards or gradient blobs. The only gradient allowed is the dark foot under text on a photo.
- Any "SLOT" image.
- An arrow after every link, or text joined with middle dots.

## Logo

The "H" gate mark in black and blue on yellow: `src/components/site-logo.tsx`. Dashboards keep `BrandMark`.

## Words

- Short, plain English that a plant operator understands at once.
- No developer terms (PENDING_REVIEW, READY, 404, signed URL, API) and no "Radical Transparency".
- Never invent jobs, employers, numbers, testimonials, photos or contact details. If something is missing, leave it out and say so.

## Homepage storyboard

Pace: big, calm, big, medium, quiet end.

1. **Opening.** Headline and a working search on the left, the tilted grid on the right. *On scroll:* the search clears out and the grid swings flat to fill the screen: worker photo, number of open jobs, estates with real counts, create a profile.
2. **Job board. White, calm.** Rows flip down once. Choosing an estate moves its jobs to the top and greys the rest.
3. **Screening. Graphite, held for about one screen.** The steel joint closes while three steps fill in.
4. **Hiring grid.** Company registration over a night photo, agency registration, and how employers are checked. Tiles rise out of depth and settle.
5. **Footer.** Plain, lined up with the grid.

The board must look intentional with 0, 3 or 20 jobs.

## Motion

Who animates what:

| Tool | Job |
|---|---|
| CSS | The headline reveal (it must not wait for JavaScript), the header hiding, hover, press and focus |
| `gsap` with `@gsap/react` and ScrollTrigger | Everything tied to scrolling, and tiles leaning toward the pointer |
| `three` | Only the steel joint. Runs in a Web Worker so it can't hold up scrolling, loaded shortly before it is needed, drawn only when something changes |
| `lenis` | Smooth wheel scrolling on the homepage, mouse and trackpad only |
| `motion` | Job rows re-sorting, nothing else |

- Never animate one element with two tools. If both are needed, nest two elements.
- Every effect needs a purpose. After a big scene, go calm.
- Animate `transform`, `opacity` and `clip-path` only.
- Pin a scene for 2 screen heights at most.
- No preloader, custom cursor, blocked scrolling or endless loops.
- Below 1024px: no held scenes, no three.js, and only a slight tilt on the first grid.
- With `prefers-reduced-motion` or without JavaScript: all content is there and nothing is hidden or stuck. Only hide something for an animation from inside the script that will reveal it.
- Don't put public content inside `<Suspense>` or add a `loading.tsx` above it. Next hides that HTML until JavaScript runs. Job pages are the exception, because they load on request.
- Job rows re-sort in 300–450ms with no bounce.
- Targets: 60fps, LCP under 2.5s, no layout shift. Lazy-load images below the hero.

## Keeping dashboards separate

- All values are set on the `.board` class in `src/app/(public)/board.css`. The `(public)` layout applies it.
- Don't change `globals.css` for public design work.
- Menus and panels that open outside the page layout (Sheet, DropdownMenu) need `boardClass` passed to them.
- Homepage styles live in `src/app/(public)/home.css`, also scoped to `.board`.
- Don't switch the design on with `:root` or `:has(.board)`. Next.js can keep a previous page hidden in the DOM, which would leak this design into a dashboard.

## Must not break

- Login, sessions, the `ih_csrf` cookie, `?next=` links and role-based access.
- Registration (`?role=`), password reset, email verification, job search and its URL filters, apply, and job posting.
- Privacy rules: consent wording, hidden unreleased candidates, confidential agency clients, private staff notes.
- Uploads, and the contact form opening the visitor's email app.
- Page titles, job structured data, canonical links, sitemap and robots.
- The `/api/v1` connection, installable app and service worker.
- Never weaken a test that checks behaviour. Update a test only when approved wording or visuals changed.

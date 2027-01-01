"""Vacenco logo generator, black and white. Writes mark, icons, lockups, brand.svg and preview.html into the given folder."""
import sys
from pathlib import Path

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)

INK, PAPER = "#111111", "#FFFFFF"
SWOOSH = "M2 46Q29 41.5 62 15.5 33 47 2 46z"
GAP = 3.4  # width of the cut around the swoosh where it crosses the V


def mark(ink=INK):
    """64x64. A V that is also a person (two arms and a head), crossed by a swoosh.
    One colour: the arms are cut away around the swoosh so it reads as passing over them."""
    return f"""
  <defs><mask id="vacenco-gap" maskUnits="userSpaceOnUse" x="-8" y="-8" width="80" height="80">
    <rect x="-8" y="-8" width="80" height="80" fill="#fff"/>
    <path d="{SWOOSH}" fill="#000" stroke="#000" stroke-width="{GAP}" stroke-linejoin="round"/>
  </mask></defs>
  <g fill="{ink}" mask="url(#vacenco-gap)">
    <path d="M5 11h14.5L36.5 50 32 59z"/>
    <path d="M32 59 51.5 10H59L35.5 59z"/>
  </g>
  <circle cx="37" cy="14.5" r="6.5" fill="{ink}"/>
  <path d="{SWOOSH}" fill="{ink}"/>"""


def letters(x0, ink=INK):
    """ACENCO, cap height 40 (y 12..52), stroke 9. Returns (svg, right edge)."""
    s, parts = 9, []
    # A: no crossbar, a solid triangle in the counter.
    x = x0
    parts.append(f'<path d="M{x} 52 {x+22} 12 {x+44} 52H{x+33.5}L{x+22} 31 {x+10.5} 52z" fill="{ink}"/>')
    parts.append(f'<path d="M{x+22} 37.5 {x+29} 52H{x+15}z" fill="{ink}"/>')
    x += 44 - 1  # the C tucks under the slope of the A, so the name reads as one word

    def c_letter(x):
        cx, r = x + 20, 20 - s / 2
        # opening on the right, from -42deg to +42deg
        import math
        a = math.radians(42)
        sx, sy = cx + r * math.cos(a), 32 - r * math.sin(a)
        ex, ey = cx + r * math.cos(a), 32 + r * math.sin(a)
        parts.append(
            f'<path d="M{sx:.2f} {sy:.2f}A{r} {r} 0 1 0 {ex:.2f} {ey:.2f}" fill="none" stroke="{ink}" stroke-width="{s}"/>'
        )
        return x + 20 + r * math.cos(a) + s / 2 * math.sin(a)

    x = c_letter(x) + 8
    # E
    parts.append(
        f'<path d="M{x:.2f} 12h30v{s}h-{30-s}v{(40-3*s)/2+0:.2f}h{26-s}v{s}h-{26-s}v{(40-3*s)/2:.2f}h{30-s}v{s}h-30z" fill="{ink}"/>'
    )
    x += 30 + 8
    # N
    parts.append(
        f'<path d="M{x:.2f} 52V12h{s}l{38-2*s} {40-12}V12h{s}v40h-{s}L{x+s:.2f} 24v28z" fill="{ink}"/>'
    )
    x += 38 + 8
    x = c_letter(x) + 8
    # O
    parts.append(f'<circle cx="{x+20:.2f}" cy="32" r="{20-s/2}" fill="none" stroke="{ink}" stroke-width="{s}"/>')
    x += 40
    return "\n  ".join(parts), x


def skyline(x0, x1, B, ink=INK):
    """A refinery standing on a pipe rack, with an arc sweeping up underneath."""
    g = []
    def column(x, w, h):
        g.append(f'<rect x="{x0+x}" y="{B-h}" width="{w}" height="{h}" rx="{w/2}"/>')
        for f in (0.3, 0.62):
            g.append(f'<rect x="{x0+x-1.6}" y="{B-h*f:.1f}" width="{w+3.2}" height="1.8"/>')
    def stack(x, w, h):
        g.append(f'<path d="M{x0+x} {B}V{B-h}h{w}V{B}z"/>')
        g.append(f'<rect x="{x0+x-0.8}" y="{B-h-1.6}" width="{w+1.6}" height="1.6"/>')
    def tank(x, w, h):
        g.append(f'<path d="M{x0+x} {B}V{B-h+4}Q{x0+x+w/2} {B-h-3} {x0+x+w} {B-h+4}V{B}z"/>')
    def sphere(x, r):
        g.append(f'<circle cx="{x0+x+r}" cy="{B-r-5}" r="{r}"/>')
        g.append(f'<path d="M{x0+x+1.5} {B}l1.6-6h1.6l-1.6 6zM{x0+x+2*r-1.5} {B}l-1.6-6h-1.6l1.6 6z"/>')
    tank(6, 19, 13)
    column(30, 5, 31)
    stack(40, 2.6, 40)
    sphere(47, 7.5)
    column(66, 7, 50)
    column(78, 5, 36)
    stack(88, 2.6, 27)
    tank(96, 30, 21)
    stack(131, 2.4, 22)
    tank(137, 15, 11)
    g.append(f'<rect x="{x0+2}" y="{B-3.5}" width="{x1-x0-4}" height="3.5"/>')
    mid = (x0 + x1) / 2
    arc = (f'<path d="M{x0-48} {B+9}Q{mid} {B-4} {x1+4} {B+4}'
           f'Q{mid} {B+2} {x0-48} {B+9}z" fill="{ink}"/>')
    return f'<g fill="{ink}">{"".join(g)}</g>\n  {arc}'


def svg(vb, body, title):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}">\n  <title>{title}</title>{body}\n</svg>\n'


# Mark alone
(out / "mark.svg").write_text(svg("0 0 64 64", mark(), "Vacenco"), encoding="utf-8")

icon = f'\n  <rect width="64" height="64" rx="14" fill="#FFFFFF"/>\n  <g transform="translate(0 -1.5)">{mark()}</g>'
(out / "icon.svg").write_text(svg("0 0 64 64", icon, "Vacenco"), encoding="utf-8")

# Apple touch icon (mark at 90%) and Android maskable icon (mark at 68%, inside the safe zone), on white.
for name, t in (("apple", "translate(3.2 2) scale(0.9)"), ("maskable", "translate(10.2 8.6) scale(0.68)")):
    body = f'\n  <rect width="64" height="64" fill="#FFFFFF"/>\n  <g transform="{t}">{mark()}</g>'
    (out / f"{name}.svg").write_text(svg("0 0 64 64", body, "Vacenco"), encoding="utf-8")

# Lockup: the mark is the V of VACENCO. Mark tip sits just under the baseline.
let, right = letters(47)
lock_w = right + 2
(out / "lockup.svg").write_text(svg(f"0 4 {lock_w:.0f} 58", mark() + "\n  " + let, "Vacenco"), encoding="utf-8")
let_w, _ = letters(47, ink=PAPER)
(out / "lockup-white.svg").write_text(svg(f"0 4 {lock_w:.0f} 58", mark(ink=PAPER) + "\n  " + let_w, "Vacenco"), encoding="utf-8")

# Full brand: skyline above ENCO, tagline below.
brand = (
    f'\n  <g transform="translate(0 54)">{mark()}\n  {let}</g>\n  '
    + skyline(152, right, 56)
    + f'\n  <g fill="{INK}"><rect x="2" y="128" width="22" height="2"/><rect x="{right-22:.0f}" y="128" width="22" height="2"/></g>'
    + f'\n  <text x="{(right+2)/2:.1f}" y="133.5" text-anchor="middle" fill="{INK}" font-family="\'Anek Latin\', \'Segoe UI\', Arial, sans-serif" font-weight="600" font-size="12.5" letter-spacing="3.1">INDUSTRIAL TALENT NETWORK</text>'
)
(out / "brand.svg").write_text(svg(f"0 0 {lock_w:.0f} 142", brand, "Vacenco, industrial talent network"), encoding="utf-8")

(out / "preview.html").write_text(
    """<!doctype html><body style="margin:0;padding:32px;background:#fff;font-family:sans-serif">
<img src="brand.svg" style="width:820px;display:block">
<div style="display:flex;gap:40px;align-items:center;margin-top:40px">
<img src="mark.svg" style="width:180px"><img src="icon.svg" style="width:64px;background:#ddd"><img src="icon.svg" style="width:32px"><img src="icon.svg" style="width:16px"><span style="background:#222;padding:8px"><img src="icon.svg" style="width:32px"></span>
</div>
<div style="background:#eceef0;padding:14px 20px;margin-top:30px;width:780px"><img src="lockup.svg" style="height:34px"></div>
<div style="background:#0c0d0f;padding:14px 20px;margin-top:10px;width:780px"><img src="lockup-white.svg" style="height:34px"></div>
</body>""",
    encoding="utf-8",
)
print("lockup width", lock_w)

# Vacenco logo sources

`make_logo.py` draws every logo SVG from one set of shapes (no fonts, except the tagline in the full logo).

```sh
python scripts/brand/make_logo.py <out-dir>     # mark, icon, lockups, full logo, preview.html
node scripts/brand/raster.cjs . <out-dir>       # PNG icons and the full-logo PNG (uses Playwright)
```

The maskable and Apple icons (`maskable.svg`, `apple.svg`) are the mark on a white square at 68% and 90%.
Copy the results to `public/brand/`, `public/icons/` and `src/app/favicon.ico`, and keep the paths in
`src/components/site-logo.tsx` in step with `lockup.svg`.

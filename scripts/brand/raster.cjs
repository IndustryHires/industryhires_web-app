const { chromium } = require(process.argv[2] + '/node_modules/playwright');
const dir = process.argv[3].replace(/\\/g, '/');
const jobs = [['icon.svg', 512, 512, 'icon-512.png'], ['icon.svg', 192, 192, 'icon-192.png'], ['icon.svg', 48, 48, 'fav-48.png'], ['icon.svg', 32, 32, 'fav-32.png'], ['icon.svg', 16, 16, 'fav-16.png'],
  ['apple.svg', 180, 180, 'apple-touch-icon.png'], ['maskable.svg', 512, 512, 'icon-maskable-512.png'], ['brand.svg', 1204, 568, 'vacenco-logo.png']];
(async () => {
  const b = await chromium.launch();
  for (const [src, w, h, out] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`file:///${dir}/${src}`);
    await p.screenshot({ path: `${dir}/${out}`, omitBackground: true });
    await p.close();
  }
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

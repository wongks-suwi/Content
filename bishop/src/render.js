const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FPS = 24, DUR = 105;
(async () => {
  const outDir = process.argv[2];
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null; // preview times
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const url = 'file://' + path.resolve(__dirname, 'title.html');
  const total = Math.round(FPS * DUR);
  const jobs = only ? only.map((t, i) => ({ idx: i, t })) : Array.from({ length: total }, (_, i) => ({ idx: i, t: i / FPS }));
  const workers = only ? 1 : 3;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(url); await page.evaluate(() => window.READY);
    for (let k = w; k < jobs.length; k += workers) {
      const { idx, t } = jobs[k];
      await page.evaluate(t => window.draw(t), t);
      const name = only ? `p_${String(t).replace('.', '_')}.png` : `f_${String(idx).padStart(5, '0')}.png`;
      await page.screenshot({ path: path.join(outDir, name) });
    }
  }));
  await browser.close();
})();

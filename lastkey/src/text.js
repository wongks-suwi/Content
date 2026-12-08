// Renders transparent 1280x720 text layers with Chromium (proper Thai shaping).
const { chromium } = require('playwright');
const path = require('path');
const A = path.resolve(__dirname, '../assets');
const CREAM = '#efe4c9', INK = '#1b1714', RED = '#d23a22', GOLD = '#e2a52a';
const css = `
@font-face{font-family:NT;font-weight:900;src:url(file://${A}/noto-sans-thai-thai-900-normal.woff2)}
@font-face{font-family:NT;font-weight:700;src:url(file://${A}/noto-sans-thai-thai-700-normal.woff2)}
html,body{margin:0;background:transparent}
.c{position:absolute;font-family:'Inter Display','Inter',NT,sans-serif;font-weight:900;white-space:nowrap;line-height:1}
.t{font-family:NT,'Inter Display',sans-serif;font-weight:700}`;
const layers = {
  t_the:  `<div class=c style="left:700px;top:150px;font-size:96px;color:${INK};letter-spacing:6px">THE</div>`,
  t_last: `<div class=c style="left:696px;top:236px;font-size:150px;color:${INK};letter-spacing:2px">LAST</div>`,
  t_key:  `<div class=c style="left:696px;top:378px;font-size:150px;color:${RED};letter-spacing:2px">KEY</div>`,
  t_ep:   `<div class=c style="left:704px;top:545px;font-size:34px;color:${INK};letter-spacing:5px">EP.01</div>
           <div class="c t" style="left:704px;top:596px;font-size:40px;color:${INK}">ประตูที่ไม่มีอยู่จริง</div>
           <div style="position:absolute;left:704px;top:535px;width:470px;height:4px;background:${GOLD}"></div>`,
  e_the:  `<div class=c style="left:0;width:1280px;text-align:center;top:190px;font-size:140px;color:${RED};letter-spacing:6px">THE END</div>
           <div class=c style="left:0;width:1280px;text-align:center;top:350px;font-size:34px;color:${CREAM};letter-spacing:9px">EP.01</div>
           <div style="position:absolute;left:540px;top:410px;width:200px;height:4px;background:${GOLD}"></div>`,
  e_q:    `<div class="c t" style="left:0;width:1280px;text-align:center;top:458px;font-size:44px;color:${CREAM};line-height:1.3">แล้วคุณคิดว่า... ใครกันแน่ที่อยู่หลังประตู?</div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  for (const [k, html] of Object.entries(layers)) {
    await p.setContent(`<style>${css}</style>${html}`); await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.resolve(__dirname, `../assets/${k}.png`), omitBackground: true });
  }
  await b.close();
})();

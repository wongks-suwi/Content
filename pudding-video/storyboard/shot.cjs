const { chromium } = require('playwright-core');
(async()=>{const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const p = await b.newPage({ viewport: { width: 1900, height: 1500 }, deviceScaleFactor: 1 });
await p.goto('file:///home/user/Content/pudding-video/storyboard/storyboard.html'); await p.waitForTimeout(2500); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'storyboard.jpg', type: 'jpeg', quality: 90, fullPage: true }); await b.close();
})();

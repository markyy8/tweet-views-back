// Renders the 440x280 small promo tile for the Chrome Web Store.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const icon = 'data:image/svg+xml;base64,' + readFileSync('assets/icon.svg').toString('base64');
const html = `<!doctype html><style>*{margin:0;box-sizing:border-box}
body{width:440px;height:280px;background:radial-gradient(420px 260px at 50% 0%,#15283a 0%,#05080b 75%);font-family:"Segoe UI",system-ui,sans-serif;
color:#e7e9ea;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
img{width:84px;height:84px;border-radius:20px;box-shadow:0 10px 30px rgba(29,155,240,.4)}
h1{font-size:34px;font-weight:800;letter-spacing:-.5px}p{font-size:17px;color:#8b98a5}</style>
<img src="${icon}"><h1>Tweet Views Back</h1><p>View counts are back in your X timeline</p>`;
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const pg = await b.newPage({ viewport: { width: 440, height: 280 } });
await pg.setContent(html); await pg.waitForTimeout(200);
await pg.screenshot({ path: 'assets/store/tile-440x280.png', omitBackground: false });
await b.close();

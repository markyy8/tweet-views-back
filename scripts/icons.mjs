// Renders assets/icon.svg to the PNG sizes the extension and the stores need.
// Usage: node scripts/icons.mjs   (needs Microsoft Edge or Chrome installed)
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';

const svg = readFileSync('assets/icon.svg', 'utf8');
mkdirSync('extension/icons', { recursive: true });

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
for (const size of [16, 32, 48, 128]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`
  );
  await page.screenshot({ path: `extension/icons/icon${size}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
console.log('Icons written to extension/icons/');

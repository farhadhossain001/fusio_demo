import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// usage: node scripts/shot.mjs <url> <outDir> <width> <height> <scrollY,scrollY,...> [waitMs]
const [url, outDir, W = '1728', H = '1000', scrolls = '0', waitMs = '2500'] = process.argv.slice(2);
const width = Number(W);
const height = Number(H);
fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=' + width + ',' + height, '--autoplay-policy=no-user-gesture-required'],
  defaultViewport: { width, height, deviceScaleFactor: 1 },
});

const page = await browser.newPage();
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`));

const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });

// If a loading overlay exists, wait until it is gone (or max 75s).
const hasLoader = await page.evaluate(() => !!document.querySelector('.z-\\[10000\\]')).catch(() => false);
if (hasLoader) {
  await page
    .waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 })
    .catch(() => logs.push('[harness] loader never disappeared'));
}
const loadMs = Date.now() - t0;
await new Promise((r) => setTimeout(r, Number(waitMs)));

const targets = String(scrolls)
  .split(',')
  .map((s) => Number(s));

for (let i = 0; i < targets.length; i++) {
  const y = targets[i];
  await page.evaluate((yy) => {
    window.scrollTo(0, yy);
  }, y);
  await new Promise((r) => setTimeout(r, 2600));
  const actual = await page.evaluate(() => Math.round(window.scrollY));
  const file = path.join(outDir, `y${String(y).padStart(5, '0')}.png`);
  await page.screenshot({ path: file });
  logs.push(`[shot] requested=${y} actual=${actual} -> ${file}`);
}

fs.writeFileSync(path.join(outDir, 'log.txt'), `loadMs=${loadMs}\n` + logs.join('\n'));
console.log(`loadMs=${loadMs}`);
console.log(logs.slice(-40).join('\n'));

await browser.close();

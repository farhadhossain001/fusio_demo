import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/';
const sel = process.argv[3] || '.altcm-fixed';
const W = 1728, H = 1000;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 4000));
const out = await page.evaluate((sel) => {
  const els = [...document.querySelectorAll(sel)];
  return els.map((e) => ({ cls: e.className, html: e.outerHTML.slice(0, 4000), cs: (({ position, bottom, right, width, backgroundColor, zIndex, opacity, transform }) => ({ position, bottom, right, width, backgroundColor, zIndex, opacity, transform }))(getComputedStyle(e)) }));
}, sel);
console.log(JSON.stringify(out, null, 1).slice(0, 12000));
await browser.close();

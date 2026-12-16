import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/';
const needle = process.argv[3] || 'Perfect for demanding';
const scrollTo = Number(process.argv[4] || 900);
const W = 1728, H = 1000;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => logs.push('[harness] loader timeout'));
await new Promise((r) => setTimeout(r, 3000));

await page.evaluate((y) => window.scrollTo(0, y), scrollTo);
for (const wait of [1500, 2500, 3500]) {
  await new Promise((r) => setTimeout(r, wait === 1500 ? 1500 : 1000));
  const st = await page.evaluate((needle) => {
    const h2 = [...document.querySelectorAll('h2,h1')].find((x) => x.textContent.includes(needle));
    if (!h2) return null;
    const cs = getComputedStyle(h2);
    const dump = (el, depth) => {
      if (depth > 3) return null;
      const c = getComputedStyle(el);
      return {
        tag: el.tagName,
        cls: String(el.className).slice(0, 90),
        op: c.opacity,
        tr: c.transform,
        h: Math.round(el.getBoundingClientRect().height),
        w: Math.round(el.getBoundingClientRect().width),
        top: Math.round(el.getBoundingClientRect().top),
        overflow: c.overflow,
        display: c.display,
        kids: [...el.children].slice(0, 6).map((k) => dump(k, depth + 1)),
      };
    };
    return { outer: h2.outerHTML.slice(0, 300), tree: dump(h2, 0) };
  }, needle);
  console.log('=== after', wait, '===');
  console.log(JSON.stringify(st));
}
// measure rAF fps
const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const loop = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(loop); else res(n); }; requestAnimationFrame(loop); }));
console.log('rAF fps', fps);
await browser.close();

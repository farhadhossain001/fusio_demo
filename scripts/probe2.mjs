import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'http://localhost:5173/';
const W = Number(process.argv[3] || 1728);
const H = Number(process.argv[4] || 1000);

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

// 1) cookie banner computed position
console.log('COOKIE', JSON.stringify(await page.evaluate(() => {
  const el = document.querySelector('.shadow-2xl');
  if (!el) return null;
  const cs = getComputedStyle(el);
  const chain = [];
  let e = el;
  while (e && e !== document.documentElement) { const c = getComputedStyle(e); chain.push({ tag: e.tagName, cls: String(e.className).slice(0, 80), pos: c.position, tr: c.transform, filter: c.filter, contain: c.contain, willChange: c.willChange }); e = e.parentElement; }
  return { pos: cs.position, bottom: cs.bottom, right: cs.right, zIndex: cs.zIndex, chain };
})));

// 2) scroll to 900 and sample reveal state over time
await page.evaluate(() => window.scrollTo(0, 900));
for (const ms of [50, 300, 800, 1600, 2600]) {
  await new Promise((r) => setTimeout(r, ms === 50 ? 50 : ms - [50, 300, 800, 1600, 2600][[50, 300, 800, 1600, 2600].indexOf(ms) - 1]));
  const st = await page.evaluate(() => {
    const h2 = [...document.querySelectorAll('h2')].find((x) => x.textContent.includes('Perfect for demanding'));
    if (!h2) return null;
    const cs = getComputedStyle(h2);
    const lines = [...h2.querySelectorAll('.split-child')].map((l) => ({ op: getComputedStyle(l).opacity, tr: getComputedStyle(l).transform }));
    const parents = [...h2.querySelectorAll('.split-parent, .mask-text-h3')].length;
    return { scrollY: Math.round(scrollY), h2op: cs.opacity, h2tr: cs.transform, lines, parents, html: h2.className, outer: h2.outerHTML.slice(0, 400) };
  });
  console.log('T' + ms, JSON.stringify(st));
}
console.log('--- errs ---');
console.log(logs.filter((l) => /error|pageerror|harness/i.test(l)).slice(0, 20).join('\n'));
await browser.close();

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
page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`));
page.on('response', (r) => {
  if (r.status() >= 400) logs.push(`[http ${r.status()}] ${r.url()}`);
});

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => logs.push('[harness] loader timeout'));
await new Promise((r) => setTimeout(r, 3000));

const info = await page.evaluate(() => {
  const cookieBanner = document.querySelector('.fixed.bottom-7, [class*="bottom-7"]');
  const canvases = [...document.querySelectorAll('canvas')].map((c) => ({
    w: c.width,
    h: c.height,
    rect: c.getBoundingClientRect().toJSON(),
  }));
  const h = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { text: (el.textContent || '').slice(0, 50), opacity: cs.opacity, display: cs.display, transform: cs.transform, cls: el.className };
  };
  return {
    cookie: document.cookie,
    innerW: innerWidth,
    innerH: innerHeight,
    scrollY: scrollY,
    bodyH: document.body.scrollHeight,
    canvases,
    cookieBanner: cookieBanner ? { cls: cookieBanner.className, rect: cookieBanner.getBoundingClientRect().toJSON(), cs: getComputedStyle(cookieBanner).cssText.slice(0, 0) } : null,
    cookieBannerCount: document.querySelectorAll('.shadow-2xl').length,
    h2s: [...document.querySelectorAll('h2')].slice(0, 8).map((x) => ({ t: x.textContent.slice(0, 30), op: getComputedStyle(x).opacity, tr: getComputedStyle(x).transform })),
    htmlClass: document.documentElement.className,
  };
});
console.log(JSON.stringify(info, null, 1));
console.log('--- logs (errors/req) ---');
console.log(logs.filter((l) => /error|reqfail|http |pageerror|harness/i.test(l)).slice(0, 30).join('\n'));
await browser.close();

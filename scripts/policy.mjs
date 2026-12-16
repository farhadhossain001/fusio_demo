import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/?policy=privacy';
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
await new Promise((r) => setTimeout(r, 4500));
const out = await page.evaluate(() => {
  const drawer = document.querySelector('.fixed.inset-0.z-40');
  const pick = (el, props) => {
    if (!el) return null;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const o = { rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    for (const p of props) o[p] = c[p];
    return o;
  };
  const lg = document.querySelector('.body-lg-lighter');
  const inner = drawer?.querySelector('.overflow-y-auto');
  return {
    url: location.href,
    drawerHTML: drawer ? drawer.outerHTML.slice(0, 1800) : null,
    overlay: pick(drawer?.children[0], ['opacity', 'backgroundColor', 'transitionDuration']),
    panel: pick(drawer?.children[1], ['transform', 'width', 'maxWidth', 'backgroundColor', 'transitionDuration', 'zIndex']),
    scroll: pick(inner, ['overflowY', 'padding', 'position']),
    close: pick(inner?.querySelector('.fixed.right-4'), ['position', 'top', 'right', 'zIndex']),
    h2: pick(lg?.querySelector('h2'), ['fontFamily', 'fontSize', 'lineHeight', 'color', 'marginBottom', 'fontWeight']),
    p: pick(lg?.querySelector('p'), ['fontFamily', 'fontSize', 'lineHeight', 'color', 'marginBottom', 'fontWeight']),
    h2all: [...(lg?.querySelectorAll('h2') || [])].slice(0, 3).map((h) => h.className),
    pall: [...(lg?.querySelectorAll('p') || [])].slice(0, 6).map((h) => h.className),
    lgCls: lg?.className,
    lgStyle: pick(lg, ['fontFamily', 'fontSize', 'lineHeight', 'color']),
    html: lg ? lg.innerHTML.slice(0, 1200) : null,
  };
});
console.log(JSON.stringify(out, null, 1).slice(0, 14000));
await browser.close();

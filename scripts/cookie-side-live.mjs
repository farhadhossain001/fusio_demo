import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/?cookies=true';
const W = 1728, H = 1000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await wait(4500);
const out = await page.evaluate(() => {
  const all = [...document.querySelectorAll('div')];
  const side = all.find((d) => String(d.className).includes('altcm-w-3/4'));
  const overlay = all.find((d) => String(d.className).includes('altcm-inset-0') && String(d.className).includes('altcm-fixed'));
  const cs = (el) => {
    if (!el) return null;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { cls: el.className, pos: c.position, w: c.width, maxW: c.maxWidth, transform: c.transform, opacity: c.opacity, transition: c.transition, dur: c.transitionDuration, bg: c.backgroundColor, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, display: c.display, vis: c.visibility };
  };
  const wrap = side?.parentElement;
  const wrapParent = wrap?.parentElement;
  return {
    url: location.href,
    side: cs(side),
    sideWrap: cs(wrap),
    wrapParent: cs(wrapParent),
    overlay: cs(overlay),
    overlayParent: cs(overlay?.parentElement),
    bodyStyle: document.body.getAttribute('style'),
    bodyOverflow: getComputedStyle(document.body).overflow,
    bodyPadR: getComputedStyle(document.body).paddingRight,
    innerPatch: getComputedStyle(document.body).getPropertyValue('--removed-body-scroll-bar-size'),
    allAltcmFixed: all.filter((d) => String(d.className).includes('altcm-fixed')).map((d) => ({ cls: d.className, rect: d.getBoundingClientRect().toJSON() })),
    nestedInsideSide: side ? { parentChain: (() => { const a = []; let e = side; for (let i = 0; i < 4 && e; i++) { a.push({ tag: e.tagName, cls: String(e.className).slice(0, 120) }); e = e.parentElement; } return a; })() } : null,
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();

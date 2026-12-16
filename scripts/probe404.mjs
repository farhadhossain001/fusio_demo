import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1728,1000'],
  defaultViewport: { width: 1728, height: 1000, deviceScaleFactor: 1 },
});
const page = await browser.newPage();

// --- 404 page ---
await page.goto('https://experience.fusio.hr/cookie-policy', { waitUntil: 'domcontentloaded', timeout: 120000 });
await wait(4000);
const d404 = await page.evaluate(() => {
  const de = document.documentElement, b = document.body;
  const err = [...document.querySelectorAll('div')].find((d) => String(d.getAttribute('style') || '').includes('100vh'));
  const cs = (el) => { const c = getComputedStyle(el); return { bg: c.backgroundColor, color: c.color, pos: c.position, h: c.height, w: c.width, ov: c.overflow, mt: c.marginTop }; };
  return {
    html: cs(de), body: cs(b), bodyStyleAttr: b.getAttribute('style'),
    err: err ? { rect: err.getBoundingClientRect().toJSON(), cs: cs(err), pos: getComputedStyle(err).position } : null,
    errParent: err?.parentElement ? { cls: err.parentElement.className, id: err.parentElement.id } : null,
    scrollH: document.documentElement.scrollHeight,
    footer: document.querySelector('.relative.pb-8.pt-20')?.getBoundingClientRect().toJSON(),
    header: document.querySelector('.fixed.inset-x-0.top-0')?.getBoundingClientRect().toJSON(),
    cookie: document.querySelector('.altcm-shadow-2xl')?.getBoundingClientRect().toJSON(),
    title: document.title, lang: de.lang, hasSplineCanvas: !!document.querySelector('canvas'),
    htmlCls: de.className,
  };
});
console.log('404:', JSON.stringify(d404, null, 1));

// click "Use of cookies" from home & observe what happens (full reload or SPA nav?)
const p2 = await browser.newPage();
const navs = [];
p2.on('framenavigated', (f) => { if (f === p2.mainFrame()) navs.push(f.url()); });
await p2.goto('https://experience.fusio.hr/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await wait(5000);
await p2.evaluate(() => window.__marker = 123);
const link = await p2.evaluate(() => {
  const a = document.querySelector('.altcm-shadow-2xl a');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, href: a.getAttribute('href'), html: a.outerHTML.slice(0, 200) };
});
console.log('link', JSON.stringify(link));
if (link) {
  await p2.mouse.click(link.x, link.y);
  await wait(2500);
  console.log('after click:', JSON.stringify(await p2.evaluate(() => ({ url: location.href, marker: window.__marker, title: document.title, err: !!document.querySelector('.next-error-h1'), scrollY: window.scrollY, cookie: !!document.querySelector('.altcm-shadow-2xl') }))));
  console.log('navs', JSON.stringify(navs));
}

// --- /hr page ---
const p3 = await browser.newPage();
await p3.goto('https://experience.fusio.hr/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await wait(4500);
await p3.evaluate(() => window.__marker = 456);
const hr = await p3.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === '/hr');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, html: a.outerHTML };
});
console.log('hr link', JSON.stringify(hr));
await p3.mouse.click(hr.x, hr.y);
await wait(2500);
console.log('after hr click:', JSON.stringify(await p3.evaluate(() => ({ url: location.href, marker: window.__marker, title: document.title, lang: document.documentElement.lang, h1: document.body.innerText.slice(0, 80), nav: [...document.querySelectorAll('.fixed.inset-x-0.top-0 p')].slice(0, 4).map((p) => p.textContent), scrollY: window.scrollY, metaDesc: document.querySelector('meta[name=description]')?.content }))));
console.log('hr navs', JSON.stringify(navs));
await browser.close();

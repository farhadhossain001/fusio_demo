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
const reqs = [];
page.on('request', (r) => { if (r.isNavigationRequest()) reqs.push('NAV ' + r.method() + ' ' + r.url()); });
page.on('framenavigated', (f) => { if (f === page.mainFrame()) reqs.push('FRAME ' + f.url()); });
await page.goto('https://experience.fusio.hr/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 120000 }).catch(() => console.log('loader wait timeout'));
await wait(3500);
await page.evaluate(() => { window.__marker = 123; });
const link = await page.evaluate(() => {
  const a = document.querySelector('.altcm-shadow-2xl a');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  const top = document.elementFromPoint(x, y);
  return { x, y, hit: top ? top.tagName + '.' + String(top.className).slice(0, 80) : null, inLink: a.contains(top), href: a.getAttribute('href'), bannerOp: getComputedStyle(document.querySelector('.altcm-shadow-2xl')).opacity };
});
console.log('link', JSON.stringify(link));
await page.mouse.click(link.x, link.y);
await wait(5000);
console.log('after click:', JSON.stringify(await page.evaluate(() => ({ url: location.href, title: document.title, err: !!document.querySelector('.next-error-h1'), banner: !!document.querySelector('.altcm-shadow-2xl'), z: !!document.querySelector('.z-\\[10000\\]'), canvas: !!document.querySelector('canvas'), root: document.getElementById('__next')?.children.length, marker: window.__marker, scrollY: window.scrollY, htmlCls: document.documentElement.className }))));
console.log('reqs', JSON.stringify(reqs, null, 1));
await page.screenshot({ path: 'D:/portfollio/_rea/shots/live/404b.png' });

// Now test the language link on the /hr route: load /hr directly and inspect
const p2 = await browser.newPage();
await p2.goto('https://experience.fusio.hr/hr', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p2.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 120000 }).catch(() => {});
await wait(3000);
const hr = await p2.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === '/' || x.getAttribute('href') === '/hr');
  return { url: location.href, title: document.title, lang: document.documentElement.lang, link: a ? { href: a.getAttribute('href'), text: a.textContent } : null, cookie: document.querySelector('.altcm-shadow-2xl') ? document.querySelector('.altcm-shadow-2xl').innerText.slice(0, 200) : null, cookieCls: document.querySelector('.altcm-shadow-2xl')?.className };
});
console.log('HR page:', JSON.stringify(hr, null, 1));
await p2.close();

// click the "privacy" footer link from home — does it push query without navigation?
const p3 = await browser.newPage();
await p3.goto('https://experience.fusio.hr/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p3.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 120000 }).catch(() => {});
await wait(2500);
await p3.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); window.__marker = 777; });
await wait(1200);
const pl = await p3.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Privacy policy');
  if (!b) return null;
  const r = b.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, rect: r.toJSON() };
});
console.log('privacy btn', JSON.stringify(pl));
if (pl) {
  await p3.mouse.click(pl.x, pl.y);
  await wait(2500);
  console.log('after privacy click:', JSON.stringify(await p3.evaluate(() => ({ url: location.href, marker: window.__marker, drawer: !!document.querySelector('.body-lg-lighter'), policyUrl: location.pathname + location.search, bodyStyle: document.body.getAttribute('style'), bodyOverflow: getComputedStyle(document.body).overflow, bodyPadR: getComputedStyle(document.body).paddingRight, htmlOverflow: getComputedStyle(document.documentElement).overflow, drawerLine: [...document.querySelectorAll('.px-28')].map((d) => d.getBoundingClientRect().toJSON()), closeBtn: [...document.querySelectorAll('.fixed.right-4.top-4')].map((d) => ({ rect: d.getBoundingClientRect().toJSON(), cs: (({ position, top, right, zIndex, transition, opacity }) => ({ position, top, right, zIndex }))(getComputedStyle(d)) })) }))));
}
await browser.close();

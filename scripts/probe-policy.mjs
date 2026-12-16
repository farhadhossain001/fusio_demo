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
page.on('framenavigated', (f) => { if (f === page.mainFrame()) reqs.push('FRAME ' + f.url()); });
await page.goto('https://experience.fusio.hr/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 120000 }).catch(() => {});
await wait(2500);
await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); window.__marker = 777; });
await wait(1500);
const info = await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Privacy policy');
  const r = b.getBoundingClientRect();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  return { x, y, hit: hit ? hit.tagName + '.' + hit.className : null, inBtn: b.contains(hit), scrollY: window.scrollY, innerH: window.innerHeight, scrollH: document.documentElement.scrollHeight };
});
console.log('info', JSON.stringify(info));
// do a real click sequence
await page.mouse.move(info.x, info.y);
await page.mouse.down();
await page.mouse.up();
await wait(600);
console.log('after 600ms:', JSON.stringify(await page.evaluate(() => ({ url: location.pathname + location.search, marker: window.__marker, drawer: !!document.querySelector('.body-lg-lighter'), bgDarker: [...document.querySelectorAll('.bg-darker')].length, z40: [...document.querySelectorAll('.z-40')].map((e) => e.className) }))));
await wait(2500);
console.log('after 3s:', JSON.stringify(await page.evaluate(() => ({ url: location.pathname + location.search, marker: window.__marker, drawer: !!document.querySelector('.body-lg-lighter'), fixedIns: [...document.querySelectorAll('div.fixed.inset-0.z-40')].length, scrollY: window.scrollY, closeImgs: [...document.querySelectorAll('img[alt=Close]')].map((i) => i.parentElement.parentElement.className) }))));
console.log('reqs', JSON.stringify(reqs));
await page.screenshot({ path: 'D:/portfollio/_rea/shots/live/privacy-click.png' });
await browser.close();

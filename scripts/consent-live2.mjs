import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/';
const W = 1728, H = 1000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const cdp = await page.createCDPSession();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await wait(4500);

const clickText = async (text) => {
  const box = await page.evaluate((text) => {
    const all = [...document.querySelectorAll('div,button,a')].filter((d) => d.textContent.trim().toLowerCase() === text.toLowerCase());
    const el = all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.width < 700; }).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, text);
  if (!box) { console.log('NOT FOUND', text); return; }
  await page.mouse.click(box.x, box.y);
};

console.log('cookies before:', JSON.stringify((await cdp.send('Network.getAllCookies')).cookies.map((c) => ({ name: c.name, value: c.value, path: c.path, expires: Math.round((c.expires - Date.now() / 1000) / 86400) + 'd', domain: c.domain }))));

// Click allow all
await clickText('allow all cookies');
await wait(300);
console.log('banner class @300ms:', await page.evaluate(() => document.querySelector('.altcm-shadow-2xl')?.className || null));
await wait(1200);
console.log('banner @1500ms:', await page.evaluate(() => { const b = document.querySelector('.altcm-shadow-2xl'); return b ? { cls: b.className, op: getComputedStyle(b).opacity } : null; }));
console.log('cookies after allow:', JSON.stringify((await cdp.send('Network.getAllCookies')).cookies.map((c) => ({ name: c.name, value: c.value, path: c.path, expires: Math.round((c.expires - Date.now() / 1000) / 86400) + 'd', domain: c.domain }))));

// clear cookies & reload; open manage, toggle analytics ON, save
await cdp.send('Network.clearBrowserCookies');
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await wait(4500);
await clickText('manage settings');
await wait(900);
console.log('url after manage:', await page.evaluate(() => location.pathname + location.search));
await page.evaluate(() => {
  const els = [...document.querySelectorAll('.altcm-cursor-pointer')].filter((d) => String(d.className).includes('altcm-rounded-3xl'));
  els[1]?.click();
});
await wait(400);
console.log('toggle after click:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.altcm-cursor-pointer')].filter((d) => String(d.className).includes('altcm-rounded-3xl')).map((e) => ({ inner: e.innerHTML.slice(0, 200), childStyle: e.firstElementChild?.getAttribute('style') })))));
await clickText('save settings');
await wait(200);
console.log('side @200ms:', await page.evaluate(() => { const d = [...document.querySelectorAll('div')].find((d) => String(d.className).includes('altcm-w-3/4')); const w = d?.parentElement; return { sideCls: d?.className, wrapCls: w?.className, sideTr: d ? getComputedStyle(d).transform : null, wrapOp: w ? getComputedStyle(w).opacity : null }; }));
await wait(1200);
console.log('side @1400ms:', await page.evaluate(() => { const d = [...document.querySelectorAll('div')].find((d) => String(d.className).includes('altcm-w-3/4')); const w = d?.parentElement; return { sideExists: !!d, wrapCls: w?.className, bodyOverflow: document.body.style.overflow, url: location.pathname + location.search }; }));
console.log('cookies after save:', JSON.stringify((await cdp.send('Network.getAllCookies')).cookies.map((c) => ({ name: c.name, value: c.value, path: c.path, expires: Math.round((c.expires - Date.now() / 1000) / 86400) + 'd' }))));

// Now open footer cookie policy drawer and click settings
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await wait(1500);
await clickText('cookies');
await wait(1500);
console.log('url after footer cookies:', await page.evaluate(() => location.pathname + location.search));
const settingsBtn = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /^settings$/i.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0).map((b) => b.getBoundingClientRect().toJSON()));
console.log('settings btn rects:', JSON.stringify(settingsBtn));
await browser.close();

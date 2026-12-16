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
const cdp = await page.createCDPSession();
await page.goto('https://experience.fusio.hr/?cookies=true', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 120000 }).catch(() => {});
await wait(3000);

const state = () => page.evaluate(() => {
  const all = [...document.querySelectorAll('div')];
  const side = all.find((d) => String(d.className).includes('altcm-w-3/4'));
  const wrap = side?.parentElement;
  const overlay = wrap?.firstElementChild;
  return {
    url: location.pathname + location.search,
    cookie: document.cookie,
    wrap: wrap ? { cls: wrap.className, op: getComputedStyle(wrap).opacity } : null,
    side: side ? { cls: side.className, tr: getComputedStyle(side).transform, rect: side.getBoundingClientRect().toJSON() } : null,
    overlay: overlay ? { cls: overlay.className, bg: getComputedStyle(overlay).backgroundColor, op: getComputedStyle(overlay).opacity } : null,
    bodyOverflow: document.body.style.overflow,
    rows: [...document.querySelectorAll('.altcm-mb-10')].map((r) => ({ html: r.outerHTML.slice(0, 1500) })),
    toggles: [...document.querySelectorAll('.altcm-rounded-3xl')].map((t) => ({ bg: getComputedStyle(t).backgroundColor, knob: t.firstElementChild ? { cls: t.firstElementChild.className, tr: getComputedStyle(t.firstElementChild).transform } : null })),
    banner: document.querySelector('.altcm-shadow-2xl')?.className || null,
    saveBtn: [...document.querySelectorAll('button')].filter((b) => /save settings/i.test(b.textContent)).map((b) => ({ rect: b.getBoundingClientRect().toJSON(), cls: b.className })),
  };
});

const s0 = await state();
console.log('INITIAL', JSON.stringify(s0, null, 1).slice(0, 6000));

// click the first row header (chevron + title)
const row = await page.evaluate(() => {
  const el = [...document.querySelectorAll('.altcm-cursor-pointer.altcm-select-none')][0];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
console.log('row0', JSON.stringify(row));
if (row) { await page.mouse.click(row.x, row.y); await wait(600); console.log('AFTER ROW0 CLICK', JSON.stringify((await state()).rows, null, 1).slice(0, 5000)); }

// toggle analytics
const tg = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.altcm-rounded-3xl')];
  const el = els[1];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, count: els.length };
});
console.log('toggle', JSON.stringify(tg));
if (tg) { await page.mouse.click(tg.x, tg.y); await wait(500); console.log('TOGGLES AFTER CLICK', JSON.stringify((await state()).toggles)); }

// click overlay at left side
await page.mouse.click(40, 40);
await wait(700);
const so = await state();
console.log('AFTER OVERLAY CLICK url=', so.url, 'side=', !!so.side);

// click save button
const sb = await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((b) => /save settings/i.test(b.textContent));
  if (!b) return null;
  const r = b.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
console.log('saveBtn', JSON.stringify(sb));
if (sb) {
  await page.mouse.click(sb.x, sb.y);
  await wait(120);
  console.log('t+120ms', JSON.stringify(await state()).slice(0, 900));
  await wait(300);
  console.log('t+420ms', JSON.stringify(await state()).slice(0, 900));
  await wait(600);
  console.log('t+1020ms', JSON.stringify(await state()).slice(0, 900));
  await wait(800);
  console.log('t+1820ms', JSON.stringify(await state()).slice(0, 900));
}
console.log('cookies', JSON.stringify((await cdp.send('Network.getAllCookies')).cookies.map((c) => ({ name: c.name, value: c.value, days: Math.round((c.expires - Date.now() / 1000) / 86400) }))));
await browser.close();

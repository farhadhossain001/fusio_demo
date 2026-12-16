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
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await wait(4000);

const dump = async (label) => {
  const d = await page.evaluate(() => {
    const banner = document.querySelector('.altcm-fixed, .altcm-shadow-2xl');
    const overlays = [...document.querySelectorAll('div')].filter((d) => String(d.className).includes('altcm-inset-0'));
    const sides = [...document.querySelectorAll('div')].filter((d) => String(d.className).includes('altcm-w-3/4'));
    const side = sides.find((d) => d.getBoundingClientRect().width > 0);
    const bodyCs = getComputedStyle(document.body);
    return {
      url: location.pathname + location.search,
      cookie: document.cookie,
      banner: banner ? banner.className : null,
      side: side ? { cls: side.className, tr: getComputedStyle(side).transform, rect: side.getBoundingClientRect().toJSON(), bg: getComputedStyle(side).backgroundColor } : null,
      overlayCount: overlays.length,
      overlay: overlays[0] ? { cls: overlays[0].className, op: getComputedStyle(overlays[0]).opacity } : null,
      body: { overflow: bodyCs.overflow, paddingRight: bodyCs.paddingRight, style: document.body.getAttribute('style') },
      html: { overflow: getComputedStyle(document.documentElement).overflow, style: document.documentElement.getAttribute('style') },
    };
  });
  console.log('### ' + label + '\n' + JSON.stringify(d));
};

const clickText = async (text, sel = 'div,button,a') => {
  const box = await page.evaluate((text, sel) => {
    const all = [...document.querySelectorAll(sel)].filter((d) => d.textContent.trim().toLowerCase() === text.toLowerCase() && d.children.length === 0 || (d.textContent.trim().toLowerCase() === text.toLowerCase() && d.getBoundingClientRect().width > 0 && d.getBoundingClientRect().width < 700));
    const el = all.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, cls: el.className };
  }, text, sel);
  if (!box) { console.log('NOT FOUND text=' + text); return null; }
  console.log('clicking', text, JSON.stringify(box));
  await page.mouse.click(box.x, box.y);
  return box;
};

await dump('initial');

await clickText('manage settings');
await wait(1500);
await dump('after manage click');
console.log('SIDEBAR HTML:', JSON.stringify(await page.evaluate(() => {
  const sides = [...document.querySelectorAll('div')].filter((d) => String(d.className).includes('altcm-w-3/4') && d.getBoundingClientRect().width > 0);
  return sides[0] ? sides[0].outerHTML.slice(0, 5500) : null;
})).slice(0, 5800));

// toggle second (analytics)
await page.evaluate(() => {
  const els = [...document.querySelectorAll('.altcm-cursor-pointer')].filter((d) => String(d.className).includes('altcm-rounded-3xl'));
  els[1]?.click();
});
await wait(500);

// save
await clickText('save settings', 'button,div');
await wait(1800);
await dump('after save');

// reload
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !document.querySelector('.z-\\[10000\\]'), { timeout: 90000 }).catch(() => {});
await wait(3500);
await dump('after reload');
await browser.close();

import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'https://experience.fusio.hr/?policy=cookies';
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
  const lg = document.querySelector('.body-lg-lighter');
  const cs = (el) => { if (!el) return null; const c = getComputedStyle(el); return { fontFamily: c.fontFamily, fontSize: c.fontSize, lineHeight: c.lineHeight, color: c.color, marginBottom: c.marginBottom, marginTop: c.marginTop, listStyleType: c.listStyleType, listStylePosition: c.listStylePosition, paddingLeft: c.paddingLeft, fontWeight: c.fontWeight, textDecoration: c.textDecorationLine }; };
  const lists = [...(lg?.querySelectorAll('ul,ol') || [])].map((l) => ({ tag: l.tagName, cls: l.className, ...cs(l), html: l.outerHTML.slice(0, 200) }));
  const blocks = [...(lg?.children[0]?.children || [])].slice(0, 14).map((el) => ({ tag: el.tagName, cls: el.className, text: el.textContent.slice(0, 40), mb: getComputedStyle(el).marginBottom }));
  const strongs = [...(lg?.querySelectorAll('strong') || [])].slice(0, 3).map((s) => ({ cls: s.className, fw: getComputedStyle(s).fontWeight }));
  const links = [...(lg?.querySelectorAll('a') || [])].slice(0, 4).map((a) => ({ cls: a.className, href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), td: getComputedStyle(a).textDecorationLine, parentCls: a.parentElement.className }));
  return { lg: cs(lg), lists, blocks, strongs, links, cookieBtn: !!document.querySelector('.body-lg-lighter')?.parentElement?.querySelector('button') };
});
console.log(JSON.stringify(out, null, 1));
// find the "settings" button in cookie policy drawer
const btn = await page.evaluate(() => {
  const bs = [...document.querySelectorAll('button')].filter((b) => /settings/i.test(b.textContent) && b.getBoundingClientRect().width > 0);
  return bs.map((b) => ({ text: b.textContent, cls: b.className, rect: b.getBoundingClientRect().toJSON() }));
});
console.log('BUTTONS', JSON.stringify(btn));
await browser.close();

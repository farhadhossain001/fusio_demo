import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1728,1000'],
  defaultViewport: { width: 1728, height: 1000, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.goto('https://experience.fusio.hr/?policy=privacy', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise((r) => setTimeout(r, 5000));
const out = await page.evaluate(() => {
  const lg = document.querySelector('.body-lg-lighter');
  const inner = lg?.firstElementChild;
  const kids = [...(inner?.children || [])];
  const last = kids[kids.length - 1];
  const classes = kids.map((k) => k.tagName + '.' + k.className);
  const links = [...lg.querySelectorAll('a')].map((a) => ({ html: a.parentElement.outerHTML.slice(0, 260), attrs: [...a.attributes].map((x) => x.name + '=' + x.value) }));
  const all = [...new Set([...lg.querySelectorAll('*')].map((e) => e.tagName + '.' + e.className))];
  return { childCount: kids.length, classes, lastHTML: last?.outerHTML.slice(-260), links: links.slice(0, 3), all, innerHTML: inner?.outerHTML.slice(-300) };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();

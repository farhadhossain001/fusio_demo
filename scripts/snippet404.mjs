import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1728,1000'],
  defaultViewport: { width: 1728, height: 1000, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.goto('https://experience.fusio.hr/cookie-policy', { waitUntil: 'networkidle2', timeout: 120000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 3000));
const out = await page.evaluate(() => {
  const err = [...document.querySelectorAll('div')].find((d) => d.textContent.includes('This page could not be found') && d.children.length <= 2 && d.getBoundingClientRect().width > 0);
  const h1 = document.querySelector('.next-error-h1');
  const chain = [];
  let e = h1;
  for (let i = 0; i < 6 && e; i++) { chain.push({ tag: e.tagName, id: e.id, cls: e.className, style: e.getAttribute('style') }); e = e.parentElement; }
  const styles = [...document.querySelectorAll('style, link[rel=stylesheet]')].map((s) => s.getAttribute('data-n-href') || s.getAttribute('href') || (s.textContent || '').slice(0, 80));
  const bodyChildren = [...document.body.children].map((c) => ({ tag: c.tagName, id: c.id, cls: String(c.className).slice(0, 80) }));
  const nextChildren = [...(document.getElementById('__next')?.children || [])].map((c) => ({ tag: c.tagName, cls: String(c.className).slice(0, 140), text: c.textContent.slice(0, 60) }));
  const visibleErr = [...document.querySelectorAll('h1,h2')].filter((h) => /404|could not be found/i.test(h.textContent)).map((h) => ({ tag: h.tagName, cls: h.className, html: h.outerHTML.slice(0, 300), rect: h.getBoundingClientRect().toJSON() }));
  return { errHTML: err ? err.outerHTML.slice(0, 1200) : null, chain, styles, bodyChildren, nextChildren, visibleErr, title: document.title, url: location.href };
});
console.log(JSON.stringify(out, null, 1));
await page.screenshot({ path: 'D:/portfollio/_rea/shots/live/404.png' });
await browser.close();

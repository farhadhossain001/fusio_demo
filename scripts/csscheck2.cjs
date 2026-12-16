const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'src/styles/site.css'), 'utf8');
const src = fs.readFileSync(path.join(root, 'src/components/CookieConsent.jsx'), 'utf8');

const classes = new Set();
const add = (s) => s.split(/\s+/).forEach((c) => { c = c.trim(); if (c && !/[${}]/.test(c)) classes.add(c); });
for (const m of src.matchAll(/className="([^"]+)"/g)) add(m[1]);
for (const m of src.matchAll(/className=\{`([^`]+)`\}/g)) add(m[1].replace(/\$\{[^}]*\}/g, ' '));
for (const m of src.matchAll(/'([^']+)'/g)) { if (/altcm-|underline|lowercase|rounded|text-|bg-/.test(m[1])) add(m[1]); }

const esc = (c) => c.replace(/([.*+?^${}()|[\]\\])/g, '\\$1');
const missing = [];
for (const c of classes) {
  const re = new RegExp('\\.' + esc(c) + '(?=[{,:\\s])');
  const reEsc = new RegExp('\\.' + esc(esc(c)) + '(?=[{,:\\s])');
  if (!re.test(css) && !reEsc.test(css)) missing.push(c);
}
console.log('total', classes.size);
console.log('MISSING:', missing.join(' '));

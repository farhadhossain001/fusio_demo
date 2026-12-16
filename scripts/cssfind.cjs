const fs = require('fs');
const path = require('path');
const css = fs.readFileSync(path.join(__dirname, '../src/styles/site.css'), 'utf8');
for (const t of process.argv.slice(2)) {
  const esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('\\' + '.' + esc + '(?=[{,:\\s])', 'g');
  const m = css.match(re);
  const idx = css.indexOf('.' + t);
  console.log(t.padEnd(22), 'defs:', m ? m.length : 0, 'firstIdx:', idx, idx >= 0 ? css.slice(idx, idx + 90) : '');
}

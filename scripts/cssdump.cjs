const fs = require('fs');
const css = fs.readFileSync(__dirname + '/../src/styles/site.css', 'utf8');
for (const sel of process.argv.slice(2)) {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('\\.' + esc + '(?=[{,:\\s])[^{]*\\{[^}]*\\}', 'g');
  const m = css.match(re);
  console.log(sel.padEnd(34), m ? m.join(' ') : 'MISSING');
}

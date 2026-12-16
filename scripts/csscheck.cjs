const fs = require('fs');
const path = require('path');
const css = fs.readFileSync(path.join(__dirname, '../src/styles/site.css'), 'utf8');
const targets = process.argv.slice(2);
for (const t of targets) {
  const i = css.indexOf(t);
  console.log(t.padEnd(40), i >= 0 ? 'OK' : 'MISSING');
}

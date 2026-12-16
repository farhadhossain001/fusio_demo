const fs = require('fs');
const css = fs.readFileSync(__dirname + '/../src/styles/site.css', 'utf8');
const re = /[^{}]*altcm[^{}]*\{[^}]*\}/g;
const m = css.match(re) || [];
console.log('count', m.length);
console.log(m.join('\n'));

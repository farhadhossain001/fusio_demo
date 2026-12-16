const fs = require('fs');
const css = fs.readFileSync(__dirname + '/../src/styles/site.css', 'utf8');
const names = [
  'altcm-translate-x-\\[10px\\]',
  'altcm--translate-y-1\\/2',
  'altcm-top-1\\/2',
  'altcm-left-1',
  'altcm-size-3\\.5',
  'altcm-w-8',
  'altcm-h-5',
  'last\\:altcm-mb-0',
  'altcm-w-3\\/4',
  'altcm-max-w-\\[400px\\]',
  'altcm-max-w-\\[500px\\]',
  'altcm-w-1\\/2',
  'altcm-w-11\\/12',
  'md\\:altcm-w-full',
  'md\\:altcm-max-w-none',
  'md\\:altcm-bottom-0',
  'md\\:altcm-inset-x-0',
  'md\\:altcm-text-center',
  'md\\:altcm-w-11\\/12',
  '!underline',
  '\\!underline',
  '\\!altcm-opacity-100',
  '\\!altcm-translate-x-0',
  'altcm-translate-x-full',
  'altcm-duration-500',
  'altcm-transition',
  'altcm-translate-x-\\[10px\\]',
];
for (const n of names) {
  const i = css.indexOf('.' + n);
  console.log((i >= 0 ? 'OK  ' : 'MISS') + ' ' + n.replace(/\\\\/g, '\\') + (i >= 0 ? '  => ' + css.slice(i, i + 90).split('}')[0] + '}' : ''));
}
// regex search for any translate-x-10 / size-3.5 / mb-0 of altcm
for (const re of [/altcm-[^{},]*10px[^{},]*\{[^}]*\}/g, /altcm-[^{},]*size-3[^{},]*\{[^}]*\}/g, /altcm-[^{},]*mb-0[^{},]*\{[^}]*\}/g]) {
  console.log('RE', re, JSON.stringify((css.match(re) || []).slice(0, 3)));
}

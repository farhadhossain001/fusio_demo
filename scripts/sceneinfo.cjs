const fs = require('fs');
const b = fs.readFileSync(__dirname + '/../public/media/scene.splinecode');
console.log('len', b.length);
console.log('head', b.slice(0, 80).toString('utf8').replace(/[^\x20-\x7e]/g, '.'));
const s = b.toString('latin1');
// Scene format: JSON header block near start
const head = b.slice(0, 40000).toString('utf8');
const m = head.match(/\{.*\}/s);
console.log('json-ish head:', head.slice(0, 1500).replace(/[^\x20-\x7e]/g, '.'));
for (const k of ['animations', 'events', 'camera', 'Fridge', 'fridge', 'rotate', 'Orbit', 'objects', 'layers', 'scene']) {
  console.log(k, s.indexOf(k));
}
// try parse JSON chunk: find first '{' and last '}' in first 200KB
const start = b.indexOf(Buffer.from('{"'));
console.log('start {', start);
if (start >= 0) {
  // attempt to decode with TextDecoder from start up to some boundary
  for (const end of [start + 39000, start + 90000, start + 190000, start + 390000]) {
    try {
      const txt = new TextDecoder('utf-8', { fatal: true }).decode(b.slice(start, end));
      console.log('decoded', end, 'len', txt.length, txt.slice(0, 300));
    } catch (e) { console.log('fail', end, e.message.slice(0, 60)); }
  }
}

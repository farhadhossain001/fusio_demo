const fs = require('fs');
const b = fs.readFileSync(__dirname + '/../public/media/scene.splinecode');
const which = process.argv[2] || 'all';
function show(from, to) {
  const chunk = b.slice(from, to);
  const text = chunk.toString('latin1').replace(/[^\x20-\x7e]+/g, ' | ');
  console.log(`--- ${from}-${to} ---`);
  console.log(text.slice(0, 6000));
}
if (which === 'head') show(3900, 6600);
if (which === 'events') show(132000, 139000);
if (which === 'anim') show(145000, 147500);
if (which === 'all') { show(3900, 6600); show(132000, 139000); show(145000, 147500); }

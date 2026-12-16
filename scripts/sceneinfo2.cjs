const fs = require('fs');
const b = fs.readFileSync(__dirname + '/../public/media/scene.splinecode');
const s = b.toString('latin1');
for (const k of ['scroll', 'Scroll', 'mouseDown', 'mouseMove', 'pointerDown', 'keyDown', 'trigger', 'event', 'action', 'state', 'Look At', 'lookAt', 'Follow', 'transition', 'duration', 'loop', 'pingpong', 'continuous']) {
  console.log(k.padEnd(12), 'first', s.indexOf(k), 'count~', (s.match(new RegExp(k, 'g')) || []).length);
}

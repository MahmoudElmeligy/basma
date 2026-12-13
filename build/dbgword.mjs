import { shapeWord, cleanName } from '../public/js/identity.js';
import { GLYPHS } from '../public/js/glyphs.js';

const G = GLYPHS.fonts.kufi.glyphs;
const text = 'البلد';
const chars = [...cleanName(text)];
console.log('chars', chars);
let total = 0;
const run = [];
const JOIN = { '\u0627': 'R', '\u0644': 'D', '\u0628': 'D', '\u062F': 'R' };
for (let i = 0; i < chars.length; i++) {
  const c = chars[i];
  const prev = i > 0 ? chars[i - 1] : null;
  const next = i + 1 < chars.length ? chars[i + 1] : null;
  const isJoinable = (x) => JOIN[x] === 'D' || JOIN[x] === 'R';
  const joinPrev = !!prev && JOIN[prev] === 'D' && isJoinable(c);
  const joinNext = !!next && JOIN[c] === 'D' && isJoinable(next);
  const form = joinPrev ? (joinNext ? 'med' : 'fin') : (joinNext ? 'ini' : 'iso');
  const g = G[c + '|' + form] || G[c + '|iso'];
  console.log(c, 'form', form, 'w', g ? g.w : 'none');
  run.push({ c, form, g, cum: total });
  total += g ? g.w : 0;
}
console.log('total', total);
for (const r of run) console.log(r.c, r.form, 'x=', total - r.cum - r.g.w, 'adv', r.g.w, 'bbox', r.g.b);
const sh = shapeWord(text, 'kufi');
console.log('bbox', sh.bbox, 'w', sh.w);

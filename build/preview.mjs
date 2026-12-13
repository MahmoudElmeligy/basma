import { identityFor, buildMark, markSVG, lockupSVG, nameSVG, PALETTES, PAIRS, CONSTRUCTIONS, SHAPES, tones } from '../public/js/identity.js';
import fs from 'fs';

const NAMES = [
  ['مطعم البلد','restaurant'],
  ['عيادة النور','clinic'],
  ['حلاق البرنس','beauty'],
  ['قهوة الساحة','restaurant'],
  ['صيدلية الشفا','clinic'],
  ['بوتيك ليلى','retail'],
  ['أستوديو نُقطة','studio'],
  ['جيم حديد','fitness'],
  ['حلويات أم كلثوم','sweets'],
  ['عطور الشرق','perfume'],
];

let rows = '';
for (const [name, cat] of NAMES) {
  const id = identityFor({ name, categoryKey: cat, seed: 7 });
  const p = PALETTES[id.paletteKey];
  rows += `<div class="card" style="background:${p.bg};color:${p.ink}">
    <div class="big">${markSVG(id,{size:120})}</div>
    <div class="lk">${lockupSVG(id,{scale:0.62})}</div>
    <div class="nm">${nameSVG(id,{height:44})}</div>
    <div class="meta">${name} · ${id.paletteKey} · ${id.pairKey} · ${id.construction} · ${id.shapeKey}</div>
  </div>`;
}

// matrix of constructions for one letter
const base = identityFor({ name: 'مطعم البلد', categoryKey: 'restaurant', seed: 11 });
let matrix = '';
for (const c of CONSTRUCTIONS) for (const s of SHAPES) {
  const id = { ...base, construction: c, shapeKey: s };
  const p = PALETTES[id.paletteKey];
  matrix += `<div class="m" style="background:${p.bg}">${markSVG(id,{size:110})}<span style="color:${p.ink}">${c}/${s}</span></div>`;
}

const html = `<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><style>
body{font-family:system-ui,sans-serif;background:#eee;margin:0;padding:20px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.card{padding:22px;border-radius:14px;display:flex;flex-direction:column;gap:14px;align-items:flex-start}
.lk,.nm{display:flex;align-items:center}
.meta{font-size:11px;opacity:.55;font-family:ui-monospace,monospace;direction:ltr}
.matrix{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-top:24px}
.m{padding:12px;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10px}
h1{font-family:system-ui;font-size:18px}
</style><body><h1>بَصْمة — identity preview</h1><div class="grid">${rows}</div><h1>constructions</h1><div class="matrix">${matrix}</div></body></html>`;
fs.writeFileSync('/tmp/preview.html', html);
console.log('written', html.length);

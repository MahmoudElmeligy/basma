import { identityFor, markSVG, lockupSVG, nameSVG, PALETTES, CONSTRUCTIONS, SHAPES } from '../public/js/identity.js';
import fs from 'fs';

const names = ['مطعم البلد', 'قهوة الساحة', 'حلاق البرنس', 'عيادة النور', 'بوتيك ليلى', 'أستوديو نُقطة', 'عطور الشرق', 'حلويات أم كلثوم', 'جيم حديد', 'صيدلية الشفا', 'بقالة الحاج سيد', 'كافيه ٢٧'];
let out = '';
for (const name of names) {
  for (const c of CONSTRUCTIONS) {
    for (const s of ['circle', 'squircle', 'arch']) {
      const id = { ...identityFor({ name, categoryKey: 'restaurant', seed: 5 }), construction: c, shapeKey: s, paletteKey: 'clay', pairKey: 'kufi', fontKey: 'kufi' };
      out += '<div class="m" style="background:' + PALETTES[id.paletteKey].bg + '">' + markSVG(id, { size: 150 }) + '<span>' + name + ' · ' + c + ' · ' + s + '</span></div>';
    }
  }
}
const html = '<!doctype html><html dir="rtl"><meta charset="utf-8"><style>body{margin:0;padding:10px;background:#ddd;font-family:system-ui}' +
  '.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}' +
  '.m{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border-radius:8px}' +
  '.m span{font-size:9px;opacity:.5;direction:ltr}' +
  '</style><body><div class="grid">' + out + '</div></body></html>';
fs.writeFileSync('/tmp/detail.html', html);
console.log('cells', names.length * 15);

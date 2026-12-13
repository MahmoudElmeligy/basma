import { shapeWord } from '../public/js/identity.js';
import fs from 'fs';
import path from 'path';

const words = ['قهوة البلد', 'مطعم البلد', 'عيادة النور', 'حلاق البرنس', 'بوتيك ليلى', 'حلويات أم كلثوم'];
const fontFile = {
  kufi: 'kufi.woff2', alexandria: 'alexandria.woff2', amiri: 'amiri.woff2', readex: 'readex.woff2', almarai: 'almarai-700.woff2',
};
let cells = '';
for (const w of words) {
  for (const f of ['kufi', 'alexandria', 'amiri']) {
    const sh = shapeWord(w, f);
    const [x0, y0, x1, y1] = sh.bbox;
    const s = 60 / (y1 - y0);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="620" height="110" viewBox="0 0 620 110"><g transform="translate(' + (-x0 * s + 10) + ' ' + (-y0 * s + 10) + ') scale(' + s + ')"><path d="' + sh.d + '" fill="#111"/></g></svg>';
    cells += '<div class="row"><div class="lbl">' + f + '</div><div>' + svg + '</div></div>';
  }
  cells += '<div class="row"><div class="lbl">html</div><div class="txt" data-f="kufi">' + w + '</div></div>';
}
const base = path.resolve('public/fonts');
const faces = Object.entries(fontFile).map(([k, f]) => {
  const weight = k === 'kufi' ? '600' : '700';
  return '@font-face{font-family:F' + k + ';src:url(' + base + '/' + f + ') format("woff2");font-weight:' + weight + '}';
}).join('\n');
const html = '<!doctype html><meta charset="utf-8"><style>\n' + faces + '\n' +
  'body{font-family:system-ui;background:#fff;margin:0;padding:12px}' +
  '.row{display:flex;align-items:center;gap:10px;border-bottom:1px solid #eee}' +
  '.lbl{width:90px;font-size:11px;color:#666;font-family:monospace}' +
  '.txt{font-family:Fkufi;font-weight:600;font-size:52px}' +
  '</style><body>' + cells + '</body>';
fs.writeFileSync('/tmp/word.html', html);
console.log('ok', html.length);

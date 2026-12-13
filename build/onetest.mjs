import { shapeWord } from '../public/js/identity.js';
import fs from 'fs';

const w = 'البلد';
const sh = shapeWord(w, 'kufi');
const [x0, y0, x1, y1] = sh.bbox;
const s = 160 / (y1 - y0);
const W = Math.ceil((x1 - x0) * s) + 40;
const H = 220;
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' +
  '<g transform="translate(' + (-x0 * s + 20) + ' ' + (-y0 * s + 20) + ') scale(' + s + ')"><path d="' + sh.d + '" fill="#111"/></g></svg>';
const html = '<!doctype html><meta charset="utf-8"><style>' +
  '@font-face{font-family:K;src:url(' + process.cwd() + '/public/fonts/kufi.woff2) format("woff2");font-weight:600}' +
  'body{margin:0;padding:16px;background:#fff;font-family:system-ui}' +
  '.h{font-family:K;font-weight:600;font-size:160px;line-height:1.2}' +
  '.l{font:11px monospace;color:#888}' +
  '</style><body><div class="l">path (mine)</div><div>' + svg + '</div><div class="l">html (reference)</div><div class="h">' + w + '</div></body>';
fs.writeFileSync('/tmp/one.html', html);
console.log('ok', W, H, 'bbox', sh.bbox);

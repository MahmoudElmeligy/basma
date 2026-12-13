import { markSVG, lockupSVG } from '../public/js/identity.js';
import fs from 'fs';

const brand = { name: 'بَصْمة', paletteKey: 'safety', fontKey: 'alexandria', construction: 'solid', shapeKey: 'squircle' };
const mark = markSVG(brand, { size: 64 });
const favicon = markSVG(brand, { size: 32 });
fs.mkdirSync('public/img', { recursive: true });
fs.writeFileSync('public/img/basma-mark.svg', mark);
fs.writeFileSync('public/favicon.svg', favicon);
console.log('mark bytes', mark.length);

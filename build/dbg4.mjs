import { shapeWord } from '../public/js/identity.js';
import { GLYPHS } from '../public/js/glyphs.js';

const sh = shapeWord('البلد', 'kufi');
console.log('d head', sh.d.slice(0, 300));
const nums = sh.d.match(/-?\d*\.?\d+/g).slice(0, 12);
console.log('first nums', nums);
const g = GLYPHS.fonts.kufi.glyphs['ا|iso'];
console.log('alef raw', g.d.slice(0, 120));

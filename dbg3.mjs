import { GLYPHS } from './src/shared/glyphs.js';
const G = GLYPHS.fonts.kufi.glyphs;
for (const k of ['ق|iso','ق|ini','ق|fin','ه|iso','ه|ini','ه|fin','ه|med','و|iso','ة|iso','ا|iso','ل|ini','ب|fin','ح|iso','ل|iso'])
  console.log(k.padEnd(8), G[k] ? 'w=' + String(G[k].w).padStart(4) + ' b=' + JSON.stringify(G[k].b) : 'MISSING');

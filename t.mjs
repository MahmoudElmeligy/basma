import fontkit from 'fontkit';
const f = fontkit.openSync('build/fonts/Alexandria[wght].ttf');
console.log('name', f.familyName, 'glyphs', f.numGlyphs, 'variations', !!f.variationAxes, Object.keys(f.variationAxes||{}));
const inst = f.variationAxes && f.variationAxes.wght ? f.getVariation({wght:700}) : f;
console.log('inst ok', !!inst);
for (const s of ['ب','بب','ببب','دب','لا','بلا','قهوة']) {
  const r = inst.layout(s);
  console.log(JSON.stringify(s), r.glyphs.map(g=>g.id).join(','), 'adv', r.positions.map(p=>Math.round(p.xAdvance)).join(','));
}
const g = inst.layout('ب').glyphs[0];
const p = g.path;
console.log('bbox', JSON.stringify(p.bbox));
console.log('svg', p.toSVG().slice(0,120));
console.log('unitsPerEm', inst.unitsPerEm);

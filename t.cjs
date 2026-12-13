const fontkit = require('fontkit');
const f = fontkit.openSync('build/fonts/Alexandria[wght].ttf');
console.log('name', f.familyName, 'glyphs', f.numGlyphs, 'axes', JSON.stringify(f.variationAxes));
const inst = f.variationAxes && f.variationAxes.wght ? f.getVariation({wght:700}) : f;
console.log('inst', !!inst, 'upm', inst.unitsPerEm);
for (const s of ['ب','بب','ببب','دب','لا','بلا','قهوة','مطعم']) {
  const r = inst.layout(s);
  console.log(JSON.stringify(s), r.glyphs.map(g=>g.id).join(','), 'adv', r.positions.map(p=>Math.round(p.xAdvance)).join(','));
}
const g = inst.layout('ب').glyphs[0];
console.log('bbox', JSON.stringify(g.path.bbox));
console.log('svg', g.path.toSVG().slice(0,160));

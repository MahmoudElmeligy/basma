const fontkit=require('fontkit');
const f0=fontkit.openSync('build/fonts/NotoKufiArabic[wght].ttf');
console.log('upm',f0.unitsPerEm,'axes',JSON.stringify(f0.variationAxes));
const variants=[['static',f0],['var600',f0.getVariation({wght:600})]];
for (const [tag,font] of variants){
  for (const s of ['ب','بب','ببب']) {
    const r=font.layout(s);
    console.log(tag,JSON.stringify(s),'n=',r.glyphs.length, r.glyphs.map(g=>[g.id,Math.round(g.advanceWidth),JSON.stringify(g.bbox)]));
  }
}
const gid=f0.glyphForCodePoint(0x628);
console.log('cmap gid for ب', gid);
const g=f0.getGlyph(gid);
console.log('adv',g.advanceWidth,'bbox',JSON.stringify(g.bbox),'pathcmds',g.path.commands.length);

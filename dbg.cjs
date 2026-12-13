const fontkit=require('fontkit');
for (const [k,f,w] of [['alexandria','Alexandria[wght].ttf',700],['kufi','NotoKufiArabic[wght].ttf',600],['amiri','Amiri-Bold.ttf',null],['almarai','Almarai-Bold.ttf',null],['readex','ReadexPro[HEXP,wght].ttf',600]]) {
  const f0=fontkit.openSync('build/fonts/'+f);
  const font=(w&&f0.variationAxes&&f0.variationAxes.wght)?f0.getVariation({wght:w}):f0;
  const g=font.layout('ا').glyphs[0];
  console.log(k,'upm',font.unitsPerEm,'bbox',JSON.stringify(g.bbox),'cmd0',JSON.stringify(g.path.commands[0]));
}

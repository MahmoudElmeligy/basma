/* Build the glyph tables used by the identity engine.
   Shapes with HarfBuzz (real Arabic shaping, clusters, GPOS offsets) and turns each
   contextual form of each letter into one composed outline path. */
import * as hb from 'harfbuzzjs';
import fs from 'fs';
import path from 'path';

const FONTS = [
  { key: 'alexandria', file: 'static/alexandria-700.ttf' },
  { key: 'readex', file: 'static/readex-600.ttf' },
  { key: 'almarai', file: 'static/almarai-700.ttf' },
  { key: 'kufi', file: 'static/kufi-600.ttf' },
  { key: 'amiri', file: 'static/amiri-700.ttf' },
];

const AR = {
  '\u0621': 'U', '\u0622': 'R', '\u0623': 'R', '\u0624': 'R', '\u0625': 'R', '\u0626': 'D',
  '\u0627': 'R', '\u0628': 'D', '\u0629': 'R', '\u062A': 'D', '\u062B': 'D', '\u062C': 'D',
  '\u062D': 'D', '\u062E': 'D', '\u062F': 'R', '\u0630': 'R', '\u0631': 'R', '\u0632': 'R',
  '\u0633': 'D', '\u0634': 'D', '\u0635': 'D', '\u0636': 'D', '\u0637': 'D', '\u0638': 'D',
  '\u0639': 'D', '\u063A': 'D', '\u0641': 'D', '\u0642': 'D', '\u0643': 'D', '\u0644': 'D',
  '\u0645': 'D', '\u0646': 'D', '\u0647': 'D', '\u0648': 'R', '\u0649': 'D', '\u064A': 'D',
};
const LAM = '\u0644';
const PARTNER = '\u0628';
const ALEFS = ['\u0622', '\u0623', '\u0625', '\u0627'];
const ASCII = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-&.,';
const AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';

/* ---------- path helpers ---------- */

function parsePath(d) {
  // -> [{c:'M'|'L'|'Q'|'C'|'Z', a:[...]}]
  const out = [];
  const re = /([MLQCZ])|(-?\d*\.?\d+(?:e-?\d+)?)/g;
  let m, cur = null;
  while ((m = re.exec(d))) {
    if (m[1]) { cur = { c: m[1], a: [] }; out.push(cur); }
    else if (cur) cur.a.push(parseFloat(m[2]));
  }
  return out;
}

function bboxOf(segments) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const pt = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  let cx = 0, cy = 0;
  for (const s of segments) {
    const a = s.a;
    if (s.c === 'M' || s.c === 'L') { cx = a[0]; cy = a[1]; pt(cx, cy); }
    else if (s.c === 'Q') {
      for (let i = 1; i <= 8; i++) {
        const t = i / 8, u = 1 - t;
        pt(u * u * cx + 2 * u * t * a[0] + t * t * a[2], u * u * cy + 2 * u * t * a[1] + t * t * a[3]);
      }
      cx = a[2]; cy = a[3];
    } else if (s.c === 'C') {
      for (let i = 1; i <= 10; i++) {
        const t = i / 10, u = 1 - t;
        pt(u * u * u * cx + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t * t * t * a[4],
           u * u * u * cy + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t * t * t * a[5]);
      }
      cx = a[4]; cy = a[5];
    }
  }
  return [x0, y0, x1, y1];
}

const fmt = (n) => {
  const v = Math.round(n * 10) / 10;
  return String(v === -0 ? 0 : v);
};

function segmentsToPath(segs, s, tx, ty) {
  let d = '';
  for (const seg of segs) {
    d += seg.c;
    for (let i = 0; i < seg.a.length; i += 2) {
      d += fmt(seg.a[i] * s + tx) + ' ' + fmt(seg.a[i + 1] * s + ty) + ' ';
    }
  }
  return d.trim();
}

/* ---------- shaping ---------- */

function makeShaper(file) {
  const data = fs.readFileSync(path.join('build/fonts', file));
  const blob = new hb.Blob(data);
  const face = new hb.Face(blob);
  const font = new hb.Font(face);
  const upem = face.upem || 1000;

  const shape = (text) => {
    const buf = new hb.Buffer();
    buf.addText(text);
    buf.guessSegmentProperties();
    hb.shape(font, buf);
    const infos = buf.getGlyphInfos();
    const positions = buf.getGlyphPositions();
    return infos.map((info, i) => ({ gid: info.codepoint, cluster: info.cluster, ...positions[i] }));
  };

  const gpathCache = new Map();
  const glyphSegs = (gid) => {
    if (!gpathCache.has(gid)) {
      const d = font.glyphToPath(gid) || '';
      gpathCache.set(gid, d ? parsePath(d) : []);
    }
    return gpathCache.get(gid);
  };

  /* one composed cluster: all glyphs sharing a cluster value, at their real offsets */
  const cluster = (text, clusterIndex) => {
    const run = shape(text);
    const mine = run.filter((g) => g.cluster === clusterIndex);
    if (!mine.length) return null;
    // HarfBuzz emits the run in visual order; walk it to get relative placement
    const ordered = run;
    let pen = 0;
    const segs = [];
    let advance = 0;
    let penAtStart = null;
    for (const g of ordered) {
      const inside = g.cluster === clusterIndex;
      if (inside && penAtStart === null) penAtStart = pen;
      if (inside) {
        const dx = pen - penAtStart + (g.xOffset || 0);
        const dy = -(g.yOffset || 0);
        for (const seg of glyphSegs(g.gid)) {
          const a = [];
          for (let i = 0; i < seg.a.length; i += 2) a.push(seg.a[i] + dx, -seg.a[i + 1] + dy);
          segs.push({ c: seg.c, a });
        }
        advance += g.xAdvance || 0;
      }
      pen += g.xAdvance || 0;
    }
    if (!segs.length) return null;
    const k = 1000 / upem;
    const scaled = segs.map((s) => ({ c: s.c, a: s.a.map((v) => v * k) }));
    const b = bboxOf(scaled);
    return { segs: scaled, w: Math.round(advance * k), b };
  };

  return { shape, cluster, upem };
}

const result = { fonts: {} };

for (const F of FONTS) {
  const sh = makeShaper(F.file);
  const G = {};
  const add = (key, text, clusterIndex) => {
    const c = sh.cluster(text, clusterIndex);
    if (!c) return;
    G[key] = { d: segmentsToPath(c.segs, 1, 0, 0), w: c.w, b: c.b.map((n) => Math.round(n)) };
  };

  for (const [ch, type] of Object.entries(AR)) {
    add(ch + '|iso', ch, 0);
    if (type === 'R' || type === 'D') add(ch + '|fin', PARTNER + ch, 1);
    if (type === 'D') {
      add(ch + '|ini', ch + PARTNER, 0);
      add(ch + '|med', PARTNER + ch + PARTNER, 1);
    }
  }
  add(LAM + '|iso', LAM, 0);
  add(LAM + '|fin', PARTNER + LAM, 1);
  add(LAM + '|ini', LAM + PARTNER, 0);
  add(LAM + '|med', PARTNER + LAM + PARTNER, 1);
  for (const a of ALEFS) {
    add(LAM + a + '|iso', LAM + a, 0);
    add(LAM + a + '|fin', PARTNER + LAM + a, 1);
  }
  for (const ch of ASCII) add(ch + '|iso', ch, 0);
  for (const ch of AR_DIGITS) add(ch + '|iso', ch, 0);
  add(' |iso', ' ', 0);
  add('\u00A0|iso', ' ', 0);

  result.fonts[F.key] = { upm: 1000, glyphs: G };
  const missing = ['ب|ini', 'ب|med', 'م|fin', 'لا|iso'].filter((k) => !G[k]);
  console.log(F.key, 'glyphs', Object.keys(G).length, 'missing', missing.join(',') || 'none');
}

fs.writeFileSync('public/js/glyphs.js', 'export const GLYPHS = ' + JSON.stringify(result) + ';\n');
console.log('file bytes', fs.statSync('public/js/glyphs.js').size);

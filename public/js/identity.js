/* بَصْمة — identity engine.
   Pure, deterministic, no DOM: used by the Worker (server render) and the browser (live preview). */
import { GLYPHS } from './glyphs.js';

/* ------------------------------------------------------------------ colours */

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
export function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function tones(p) {
  return {
    muted: mix(p.ink, p.bg, 0.42),
    faint: mix(p.ink, p.bg, 0.66),
    line: mix(p.ink, p.bg, 0.86),
    tint: mix(p.primary, p.bg, 0.9),
    soft: mix(p.primary, p.bg, 0.72),
  };
}

/* ----------------------------------------------------------------- palettes */

export const PALETTES = {
  clay:     { label: 'طَمي',        bg: '#FBF5EC', ink: '#2A2019', primary: '#B4462F', accent: '#E2A13C', dark: false },
  olive:    { label: 'زيتون',       bg: '#F6F4EA', ink: '#1F2A1B', primary: '#46603A', accent: '#C08A3E', dark: false },
  coal:     { label: 'فحم',         bg: '#15120F', ink: '#F3EAE0', primary: '#DF5B33', accent: '#D3A961', dark: true },
  teal:     { label: 'شاي',         bg: '#FBFBF8', ink: '#16211F', primary: '#1E5D63', accent: '#C25B3A', dark: false },

  sugar:    { label: 'سُكّر',       bg: '#FFF9F1', ink: '#3A2418', primary: '#C0703F', accent: '#E9B8A0', dark: false },
  pistachio:{ label: 'فُستق',       bg: '#F8F5EA', ink: '#2B3220', primary: '#7C8B3A', accent: '#C9A227', dark: false },
  rose:     { label: 'ورد',         bg: '#FFF6F6', ink: '#3A1F26', primary: '#B3425C', accent: '#E9A0A8', dark: false },

  mint:     { label: 'نعناع',       bg: '#F5FAF7', ink: '#10302A', primary: '#1B7A69', accent: '#9BD0C2', dark: false },
  sky:      { label: 'سما',         bg: '#F4F9FC', ink: '#12293B', primary: '#1E5F8B', accent: '#8FC3DC', dark: false },
  night:    { label: 'ليل',         bg: '#0E1620', ink: '#EAF2F8', primary: '#4EA8C8', accent: '#7FD1B9', dark: true },

  iron:     { label: 'حديد',        bg: '#121212', ink: '#F2F2F0', primary: '#C9A227', accent: '#8A8A85', dark: true },
  ink:      { label: 'حِبر',        bg: '#16181C', ink: '#EDEDEA', primary: '#D8552F', accent: '#7A8288', dark: true },
  marble:   { label: 'رخام',        bg: '#F4F3EF', ink: '#1C1C1A', primary: '#1C1C1A', accent: '#B08D57', dark: false },

  linen:    { label: 'كتان',        bg: '#FBF7F1', ink: '#2C2620', primary: '#8A6A4F', accent: '#D9C6AE', dark: false },
  cocoa:    { label: 'كاكاو',       bg: '#2A1F1B', ink: '#F6EEE7', primary: '#C98B5A', accent: '#E6C79A', dark: true },
  fuchsia:  { label: 'فوشيا',       bg: '#FFF7FA', ink: '#33182B', primary: '#A8205C', accent: '#E88AAE', dark: false },

  safety:   { label: 'أمان',        bg: '#F7F7F4', ink: '#1D2320', primary: '#1F5E4C', accent: '#E3B23C', dark: false },
  volt:     { label: 'كهربا',       bg: '#FBFBF7', ink: '#1A1A1A', primary: '#E4572E', accent: '#1F3C88', dark: false },
  steel:    { label: 'صاج',         bg: '#EFF1F2', ink: '#1B2226', primary: '#34495E', accent: '#6C8EA4', dark: false },

  notebook: { label: 'كشكول',       bg: '#FFFDF6', ink: '#232A3D', primary: '#2E4A8B', accent: '#E0A458', dark: false },
  board:    { label: 'سبورة',       bg: '#1B2A25', ink: '#F2F5EF', primary: '#7FB069', accent: '#E9D8A6', dark: true },
  pencil:   { label: 'قلم',         bg: '#FAF8F3', ink: '#2B2B2B', primary: '#4A4E69', accent: '#C9ADA7', dark: false },

  acid:     { label: 'حمض',         bg: '#0F1113', ink: '#F5F5F2', primary: '#D6F03C', accent: '#5A5F63', dark: true },
  fire:     { label: 'نار',         bg: '#17100E', ink: '#F7EDE6', primary: '#E2542B', accent: '#F2B705', dark: true },
  sea:      { label: 'بحر',         bg: '#F4F7F9', ink: '#0E2233', primary: '#0E5A8A', accent: '#35C2C1', dark: false },

  lemon:    { label: 'ليمون',       bg: '#0B0B0B', ink: '#F4F4F0', primary: '#D8F25A', accent: '#9A9A92', dark: true },
  violet:   { label: 'بنفسج',       bg: '#F7F5FF', ink: '#1B1730', primary: '#5B3FD6', accent: '#B7A6F2', dark: false },
  stone:    { label: 'حجر',         bg: '#F2F0EC', ink: '#1A1A18', primary: '#2F2F2C', accent: '#E4572E', dark: false },

  amber:    { label: 'عنبر',        bg: '#FBF4E9', ink: '#2E2018', primary: '#9C6B2F', accent: '#D8B26A', dark: false },
  jasmine:  { label: 'ياسمين',      bg: '#FFFDF8', ink: '#2A2431', primary: '#6C5B7B', accent: '#C4A35A', dark: false },
  glass:    { label: 'زجاج',        bg: '#101418', ink: '#EDF1F4', primary: '#C0A16B', accent: '#6E8B9E', dark: true },

  greens:   { label: 'خضرة',        bg: '#F8FAF3', ink: '#1F2A16', primary: '#4B7F2A', accent: '#E0A83B', dark: false },
  crates:   { label: 'صناديق',      bg: '#FFF7E8', ink: '#33260F', primary: '#B5671F', accent: '#D9A441', dark: false },
};

/* --------------------------------------------------------------- type pairs */

export const PAIRS = {
  alex:   { label: 'الإسكندرية + IBM بلكس', display: { family: 'Alexandria', weight: 700, glyph: 'alexandria' }, body: { family: 'IBM Plex Sans Arabic', weight: 400, strong: 600 } },
  readex: { label: 'ريدكس + روبيك',         display: { family: 'Readex Pro', weight: 600, glyph: 'readex' },     body: { family: 'Rubik', weight: 400, strong: 600 } },
  almarai:{ label: 'المراعي + تجوال',       display: { family: 'Almarai', weight: 700, glyph: 'almarai' },      body: { family: 'Tajawal', weight: 400, strong: 700 } },
  kufi:   { label: 'كوفي + القاهرة',        display: { family: 'Noto Kufi Arabic', weight: 600, glyph: 'kufi' }, body: { family: 'Cairo', weight: 400, strong: 700 } },
  amiri:  { label: 'أميري + نسخ',           display: { family: 'Amiri', weight: 700, glyph: 'amiri' },          body: { family: 'Noto Naskh Arabic', weight: 400, strong: 700 } },
};

/* --------------------------------------------------------------- categories */

export const CATEGORIES = [
  { key: 'restaurant', label: 'مطعم أو كافيه',        palettes: ['clay', 'olive', 'coal', 'teal'],        pairs: ['kufi', 'readex', 'amiri'] },
  { key: 'sweets',     label: 'حلواني أو مخبز',       palettes: ['sugar', 'pistachio', 'rose'],           pairs: ['amiri', 'readex', 'almarai'] },
  { key: 'clinic',     label: 'عيادة أو صيدلية',      palettes: ['mint', 'sky', 'night'],                 pairs: ['alex', 'almarai', 'readex'] },
  { key: 'beauty',     label: 'حلاق أو كوافير',       palettes: ['iron', 'ink', 'marble'],                pairs: ['kufi', 'alex', 'amiri'] },
  { key: 'retail',     label: 'محل ملابس أو بوتيك',   palettes: ['linen', 'cocoa', 'fuchsia'],            pairs: ['readex', 'amiri', 'alex'] },
  { key: 'services',   label: 'خدمات وصيانة',         palettes: ['safety', 'volt', 'steel'],              pairs: ['almarai', 'alex', 'kufi'] },
  { key: 'education',  label: 'تعليم أو كورسات',      palettes: ['notebook', 'board', 'pencil'],          pairs: ['alex', 'almarai', 'kufi'] },
  { key: 'fitness',    label: 'جيم أو رياضة',         palettes: ['acid', 'fire', 'sea'],                  pairs: ['kufi', 'alex', 'readex'] },
  { key: 'studio',     label: 'استوديو أو وكالة',     palettes: ['lemon', 'violet', 'stone'],             pairs: ['alex', 'readex', 'kufi'] },
  { key: 'perfume',    label: 'عطور أو هدايا',        palettes: ['amber', 'jasmine', 'glass'],            pairs: ['amiri', 'readex', 'kufi'] },
  { key: 'grocery',    label: 'بقالة أو سوبرماركت',   palettes: ['greens', 'crates'],                     pairs: ['almarai', 'readex', 'kufi'] },
];

export const CITIES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'المنوفية', 'الغربية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح'];

export const CONSTRUCTIONS = ['solid', 'outline', 'split', 'bar', 'pair'];
export const CONSTRUCTION_LABELS = {
  solid: 'شكل مليان والحرف مفرّغ',
  outline: 'إطار والحرف مليان',
  split: 'الشكل مقسوم والحرف واصل بينهم',
  bar: 'حرف وشرطة',
  pair: 'أول حرفين متوصلين',
};
export const SHAPES = ['circle', 'squircle', 'arch'];
export const SHAPE_LABELS = { circle: 'دايرة', squircle: 'مربع مدوّر', arch: 'قوس' };

/* ------------------------------------------------------------ arabic shaping */

const JOIN = {
  '\u0621': 'U', '\u0622': 'R', '\u0623': 'R', '\u0624': 'R', '\u0625': 'R', '\u0626': 'D',
  '\u0627': 'R', '\u0628': 'D', '\u0629': 'R', '\u062A': 'D', '\u062B': 'D', '\u062C': 'D',
  '\u062D': 'D', '\u062E': 'D', '\u062F': 'R', '\u0630': 'R', '\u0631': 'R', '\u0632': 'R',
  '\u0633': 'D', '\u0634': 'D', '\u0635': 'D', '\u0636': 'D', '\u0637': 'D', '\u0638': 'D',
  '\u0639': 'D', '\u063A': 'D', '\u0641': 'D', '\u0642': 'D', '\u0643': 'D', '\u0644': 'D',
  '\u0645': 'D', '\u0646': 'D', '\u0647': 'D', '\u0648': 'R', '\u0649': 'D', '\u064A': 'D',
};
const LAM = '\u0644';
const ALEFS = new Set(['\u0622', '\u0623', '\u0625', '\u0627']);
const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function cleanName(s) {
  return String(s || '')
    .replace(MARKS, '')
    .replace(/[\u200B-\u200F\u202A-\u202E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
const isLetter = (c) => !!JOIN[c] || /[A-Za-z]/.test(c);
const isJoinable = (c) => JOIN[c] === 'D' || JOIN[c] === 'R';

export function markLetter(name) {
  const chars = [...cleanName(name)].filter((c) => isLetter(c) || /[0-9\u0660-\u0669]/.test(c));
  if (!chars.length) return null;
  let i = 0;
  if (chars.length > 3 && chars[0] === '\u0627' && chars[1] === LAM) i = 2;
  return chars[i] || null;
}
export function lastLetter(name) {
  const chars = [...cleanName(name)].filter((c) => isLetter(c));
  return chars.length ? chars[chars.length - 1] : null;
}
export function secondLetter(name) {
  const chars = [...cleanName(name)].filter((c) => isLetter(c));
  let i = 0;
  if (chars.length > 3 && chars[0] === '\u0627' && chars[1] === LAM) i = 2;
  return chars[i + 1] || null;
}

/* Rewrite a path produced by our own generator (absolute M/L/Q/C/Z) through a scale+translate. */
export function transformPath(d, s, tx, ty) {
  const num = (n) => {
    const v = Math.round(parseFloat(n) * s * 100) / 100;
    return String(v === -0 ? 0 : v);
  };
  let out = '';
  const re = /([MLQCZ])|(-?\d*\.?\d+)/g;
  let m;
  let isX = true;
  while ((m = re.exec(d))) {
    if (m[1]) { out += m[1]; isX = true; continue; }
    const v = parseFloat(m[2]);
    const val = parseFloat(num(v)) + (isX ? tx : ty);
    out += (Math.round(val * 100) / 100) + ' ';
    isX = !isX;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function glyph(fontKey, ch, form) {
  const f = GLYPHS.fonts[fontKey];
  if (!f) return null;
  return f.glyphs[ch + '|' + form] || f.glyphs[ch + '|iso'] || null;
}

/* Lay a word out in em units (1000 = em), y down, origin at baseline.
   Arabic runs right to left: the first character ends up at the right edge. */
export function shapeWord(text, fontKey) {
  const chars = [...cleanName(text)];
  const run = [];
  let total = 0;
  const push = (g) => {
    if (!g) return;
    run.push({ g, cum: total });
    total += g.w;
  };
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === ' ' || c === '\u00A0') { const sp = glyph(fontKey, ' ', 'iso'); total += sp ? sp.w : 300; continue; }
    const prev = i > 0 ? chars[i - 1] : null;
    const next = i + 1 < chars.length ? chars[i + 1] : null;
    const joinPrev = !!prev && JOIN[prev] === 'D' && isJoinable(c);
    if (c === LAM && next && ALEFS.has(next)) {
      const lig = glyph(fontKey, LAM + next, joinPrev ? 'fin' : 'iso');
      if (lig) { push(lig); i++; continue; }
    }
    const joinNext = !!next && JOIN[c] === 'D' && isJoinable(next);
    const form = joinPrev ? (joinNext ? 'med' : 'fin') : (joinNext ? 'ini' : 'iso');
    push(glyph(fontKey, c, form));
  }
  let d = '';
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const { g, cum } of run) {
    const x = total - cum - g.w;
    d += transformPath(g.d, 1, x, 0) + ' ';
    if (g.b) {
      minX = Math.min(minX, g.b[0] + x); maxX = Math.max(maxX, g.b[2] + x);
      minY = Math.min(minY, g.b[1]); maxY = Math.max(maxY, g.b[3]);
    }
  }
  if (!isFinite(minX)) return { d: '', w: total, bbox: [0, 0, 0, 0] };
  return { d: d.trim(), w: total, bbox: [minX, minY, maxX, maxY] };
}

/* Place a shaped word into a box. align: 'start' (right edge, RTL) or 'center'.
   The returned path starts at its own ink origin (0,0); callers translate it. */
export function fitWord(text, fontKey, box, opts = {}) {
  const sh = shapeWord(text, fontKey);
  const [x0, y0, x1, y1] = sh.bbox;
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  let s = Math.min(box.w / bw, box.h / bh);
  if (opts.maxScale) s = Math.min(s, opts.maxScale);
  const w = bw * s, h = bh * s;
  const left = opts.align === 'center' ? (box.w - w) / 2 : box.w - w;
  return { d: transformPath(sh.d, s, -x0 * s, -y0 * s), w, h, scale: s, left };
}

/* -------------------------------------------------------------------- shapes */

function circlePath(cx = 50, cy = 50, r = 46) {
  return `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;
}
function roundRectPath(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  return `M${x + rr} ${y}H${x + w - rr}A${rr} ${rr} 0 0 1 ${x + w} ${y + rr}V${y + h - rr}` +
    `A${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}H${x + rr}A${rr} ${rr} 0 0 1 ${x} ${y + h - rr}` +
    `V${y + rr}A${rr} ${rr} 0 0 1 ${x + rr} ${y}Z`;
}
function archPath(x, y, w, h, rt, rb) {
  const t = Math.min(rt, w / 2), b = Math.min(rb, w / 2, h - t);
  return `M${x} ${y + t}A${t} ${t} 0 0 1 ${x + t} ${y}H${x + w - t}A${t} ${t} 0 0 1 ${x + w} ${y + t}` +
    `V${y + h - b}A${b} ${b} 0 0 1 ${x + w - b} ${y + h}H${x + b}A${b} ${b} 0 0 1 ${x} ${y + h - b}Z`;
}
export function shapePath(key) {
  if (key === 'circle') return circlePath();
  if (key === 'arch') return archPath(7, 4, 86, 92, 43, 11);
  return roundRectPath(5, 5, 90, 90, 26);
}

/* ---------------------------------------------------------------------- mark */

const LETTER_BOX = {
  solid: { x: 17, y: 17, w: 66, h: 66 },
  outline: { x: 21, y: 21, w: 58, h: 58 },
  split: { x: 17, y: 17, w: 66, h: 66 },
  bar: { x: 15, y: 9, w: 70, h: 62 },
};

/* Returns { body: svg markup inside a 100x100 canvas, bbox: ink box, primary, shape } */
export function buildMark({ name, paletteKey, fontKey, construction, shapeKey }) {
  const m = buildMarkRaw({ name, paletteKey, fontKey, construction, shapeKey });
  return m;
}

function buildMarkRaw({ name, paletteKey, fontKey, construction, shapeKey }) {
  const p = PALETTES[paletteKey] || PALETTES.clay;
  const t = tones(p);
  const primary = p.primary;
  const shape = shapePath(shapeKey);

  if (construction === 'pair') {
    const a = markLetter(name), b = secondLetter(name);
    if (!a || !b) return buildMarkRaw({ name, paletteKey, fontKey, construction: 'bar', shapeKey });
    const sh = shapeWord(a + b, fontKey);
    if (!sh.d) return buildMarkRaw({ name, paletteKey, fontKey, construction: 'bar', shapeKey });
    const box = { x: 6, y: 6, w: 88, h: 88 };
    const f = fitShaped(sh, box);
    return { body: `<path d="${f}" fill="${primary}"/>`, bbox: inkOfShaped(sh, box), primary, shape };
  }

  const ch = markLetter(name);
  const g = ch ? glyph(fontKey, ch, 'iso') : null;

  if (construction === 'bar' || !g) {
    const f = g ? fitGlyph(g, LETTER_BOX.bar) : '';
    const inkW = g ? Math.min(70, Math.max(30, (g.b[2] - g.b[0]) * 0.05 * 1.3 + 26)) : 64;
    const bx = round(50 - inkW / 2);
    const lb = g ? inkOfGlyph(g, LETTER_BOX.bar) : [0, 0, 0, 0];
    return {
      body: `${f ? `<path d="${f}" fill="${primary}"/>` : ''}<rect x="${bx}" y="78" width="${round(inkW)}" height="8" rx="1" fill="${primary}"/>`,
      bbox: [Math.min(lb[0], bx), Math.min(lb[1], 78), Math.max(lb[2], bx + inkW), Math.max(lb[3], 86)],
      primary, shape,
    };
  }

  if (construction === 'outline') {
    const f = fitGlyph(g, LETTER_BOX.outline);
    return {
      body: `<path d="${shape}" fill="none" stroke="${primary}" stroke-width="7"/><path d="${f}" fill="${primary}"/>`,
      bbox: shapeBox(shapeKey), primary, shape,
    };
  }

  if (construction === 'split') {
    const f = fitGlyph(g, LETTER_BOX.split);
    // the cut follows the letter's optical centre, so the letter bridges it
    const bandY = 46;
    return {
      body:
        `<mask id="cut"><rect width="100" height="100" fill="#fff"/>` +
        `<rect x="-2" y="${bandY}" width="104" height="8" fill="#000"/></mask>` +
        `<path d="${shape}${f}" fill="${primary}" fill-rule="evenodd" mask="url(#cut)"/>`,
      bbox: shapeBox(shapeKey), primary, shape,
    };
  }

  // solid: letter knocked out of the shape
  const f = fitGlyph(g, LETTER_BOX.solid);
  return {
    body: `<path d="${shape}${f}" fill="${primary}" fill-rule="evenodd"/>`,
    bbox: shapeBox(shapeKey), primary, shape,
  };
}

function shapeBox(key) {
  if (key === 'circle') return [4, 4, 96, 96];
  if (key === 'arch') return [7, 4, 93, 96];
  return [5, 5, 95, 95];
}

function inkOfGlyph(g, box) {
  const [x0, y0, x1, y1] = g.b;
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  const s = Math.min(box.w / bw, box.h / bh);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const w = bw * s, h = bh * s;
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}

function inkOfShaped(sh, box) {
  const [x0, y0, x1, y1] = sh.bbox;
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  const s = Math.min(box.w / bw, box.h / bh);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const w = bw * s, h = bh * s;
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}

/* Scale a composed mark so its ink fills a consistent optical box. */
export function fitBody(mark) {
  const b = mark.bbox || [0, 0, 100, 100];
  const bw = Math.max(1, b[2] - b[0]), bh = Math.max(1, b[3] - b[1]);
  const target = 92;
  const s = Math.min(target / bw, target / bh, 2.2);
  const tx = 50 - (b[0] + b[2]) / 2 * s;
  const ty = 50 - (b[1] + b[3]) / 2 * s;
  return `<g transform="translate(${round(tx)} ${round(ty)}) scale(${round(s)})">${mark.body}</g>`;
}

function fitGlyph(g, box) {
  const [x0, y0, x1, y1] = g.b;
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  const s = Math.min(box.w / bw, box.h / bh);
  const tx = box.x + (box.w - bw * s) / 2 - x0 * s;
  const ty = box.y + (box.h - bh * s) / 2 - y0 * s;
  return transformPath(g.d, s, tx, ty);
}

function fitShaped(sh, box) {
  const [x0, y0, x1, y1] = sh.bbox;
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  const s = Math.min(box.w / bw, box.h / bh);
  const tx = box.x + (box.w - bw * s) / 2 - x0 * s;
  const ty = box.y + (box.h - bh * s) / 2 - y0 * s;
  return transformPath(sh.d, s, tx, ty);
}

/* ------------------------------------------------------- composed lockups */

export function markSVG(identity, opts = {}) {
  const body = fitBody(buildMark(identity));
  const size = opts.size || 100;
  const bg = opts.background ? `<rect width="100" height="100" fill="${PALETTES[identity.paletteKey].bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${esc(identity.name)}">${bg}${body}</svg>`;
}

/* mark + name, side by side (mark on the right in RTL) */
export function lockupSVG(identity, opts = {}) {
  const p = PALETTES[identity.paletteKey];
  const pair = PAIRS[identity.pairKey];
  const body = fitBody(buildMark(identity));
  const nameH = opts.nameH || 29;
  const name = fitWord(identity.name, pair.display.glyph, { x: 0, y: 0, w: opts.maxName || 260, h: nameH }, { align: 'start' });
  const gap = opts.gap || 18;
  const totalW = 100 + gap + name.w;
  const nameY = 50 - name.h / 2;
  const scale = opts.scale || 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${round(totalW)} 100" width="${round(totalW * scale)}" height="${round(100 * scale)}" role="img" aria-label="${esc(identity.name)}">` +
    `<g transform="translate(${round(totalW - 100)} 0)">${body}</g>` +
    `<g transform="translate(0 ${round(nameY)})"><path d="${name.d}" fill="${p.ink}"/></g>` +
    `</svg>`;
}

/* name only */
export function nameSVG(identity, opts = {}) {
  const p = PALETTES[identity.paletteKey];
  const pair = PAIRS[identity.pairKey];
  const box = { x: 0, y: 0, w: opts.maxWidth || 640, h: opts.height || 100 };
  const name = fitWord(identity.name, pair.display.glyph, box, { align: 'center' });
  const pad = 2;
  const w = round(name.w + pad * 2), h = round(name.h + pad * 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(identity.name)}">` +
    `<g transform="translate(${pad} ${pad})"><path d="${name.d}" fill="${p.ink}"/></g></svg>`;
}

function round(n) { return Math.round(n * 100) / 100; }
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export { esc };

/* ----------------------------------------------------------- the identity */

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function identityFor({ name, categoryKey, seed = 0, choices = {} }) {
  const cat = CATEGORIES.find((c) => c.key === categoryKey) || CATEGORIES[0];
  const rand = rng(hashSeed(cleanName(name) + '|' + cat.key + '|' + seed));
  const pick = (arr) => arr[Math.floor(rand() * arr.length) % arr.length];
  const paletteKey = choices.paletteKey || pick(cat.palettes);
  const pairKey = choices.pairKey || pick(cat.pairs);
  const construction = choices.construction || pick(CONSTRUCTIONS);
  const shapeKey = choices.shapeKey || pick(SHAPES);
  return {
    name: cleanName(name),
    categoryKey: cat.key,
    paletteKey,
    pairKey,
    fontKey: PAIRS[pairKey].display.glyph,
    construction,
    shapeKey,
    seed,
  };
}

export function identityFontsCSS(identity) {
  const pair = PAIRS[identity.pairKey];
  return { display: pair.display, body: pair.body };
}

/* A share card: the identity on one 1200x630 canvas, every glyph a path. */
export function boardSVG(identity, opts = {}) {
  const W = opts.w || 1200, H = opts.h || 630;
  const p = PALETTES[identity.paletteKey];
  const t = tones(p);
  const cat = CATEGORIES.find((c) => c.key === identity.categoryKey);
  const pair = PAIRS[identity.pairKey];
  const body = fitBody(buildMark(identity));
  const markSize = 236;
  const markX = W - 96 - markSize;
  const markY = (H - markSize) / 2 - 44;
  const nameW = markX - 96 - 56;
  const name = fitWord(identity.name, pair.display.glyph, { w: nameW, h: 122 }, { align: 'start' });
  const nameX = 96 + name.left;
  const nameY = 168;
  const sub = fitWord((cat ? cat.label : '') + ' · ' + (identity.city || 'مصر'), pair.display.glyph, { w: 520, h: 40 }, { align: 'start' });
  const subX = 96 + sub.left;
  const subY = nameY + name.h + 26;
  const dots = [p.primary, p.accent, t.soft, t.muted, p.ink].map(function (c, i) {
    return '<circle cx="' + (96 + i * 34) + '" cy="' + (H - 86) + '" r="11" fill="' + c + '"/>';
  }).join('');
  const wordmark = fitWord('بَصْمة', pair.display.glyph, { w: 190, h: 34 }, { align: 'start' });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
    '<rect width="' + W + '" height="' + H + '" fill="' + p.bg + '"/>' +
    '<g transform="translate(' + round(markX) + ' ' + round(markY) + ') scale(' + round(markSize / 100) + ')">' + body + '</g>' +
    '<g transform="translate(' + round(nameX) + ' ' + round(nameY) + ')"><path d="' + name.d + '" fill="' + p.ink + '"/></g>' +
    '<g transform="translate(' + round(subX) + ' ' + round(subY) + ')"><path d="' + sub.d + '" fill="' + t.muted + '"/></g>' +
    dots +
    '<g transform="translate(' + round(W - 96 - wordmark.w) + ' ' + round(H - 106) + ')"><path d="' + wordmark.d + '" fill="' + t.muted + '"/></g>' +
    '</svg>';
}

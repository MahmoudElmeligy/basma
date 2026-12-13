import {
  CATEGORIES, CITIES, PALETTES, PAIRS, CONSTRUCTIONS, SHAPES,
  CONSTRUCTION_LABELS, SHAPE_LABELS, identityFor, markSVG, lockupSVG, nameSVG, boardSVG, tones, cleanName,
} from '/js/identity.js';

const WA = '201206150188';
const waHref = (text) => 'https://wa.me/' + WA + (text ? '?text=' + encodeURIComponent(text) : '');

const $ = (s) => document.querySelector(s);
const form = $('#form');
const nameIn = $('#name');
const catIn = $('#category');
const cityIn = $('#city');
const phoneIn = $('#phone');
const descIn = $('#description');
const errBox = $('#err');
const saveBtn = $('#save');
const stage = $('#stage');
const stageMark = $('#stageMark');
const stageName = $('#stageName');
const stageMeta = $('#stageMeta');
const stageMeta2 = $('#stageMeta2');
const stageSwatches = $('#stageSwatches');
const locks = $('#locks');
const result = $('#result');

const state = { seed: 1, choices: {} };

for (const c of CATEGORIES) catIn.add(new Option(c.label, c.key));
for (const c of CITIES) cityIn.add(new Option(c, c));
catIn.value = 'restaurant';
cityIn.value = 'الجيزة';
nameIn.value = '';

for (const id of ['waTop', 'waFoot']) {
  const el = document.getElementById(id);
  if (el) el.href = waHref(id === 'waTop' ? 'عايز أعرف أكتر عن بَصْمة' : 'عايز موقع كامل لنشاطي');
}

function currentIdentity() {
  const name = cleanName(nameIn.value) || 'نشاطك';
  return identityFor({ name, categoryKey: catIn.value, seed: state.seed, choices: state.choices });
}

function render() {
  const id = currentIdentity();
  const p = PALETTES[id.paletteKey];
  const t = tones(p);
  stage.style.background = p.bg;
  stage.style.color = p.ink;
  stage.style.borderColor = t.line;

  stageMark.innerHTML = markSVG(id, { size: 150 });
  stageName.innerHTML = nameSVG(id, { height: 66, maxWidth: 560 });

  const cat = CATEGORIES.find((c) => c.key === id.categoryKey);
  stageMeta.innerHTML = '<div>' + p.label + ' · ' + (CONSTRUCTION_LABELS[id.construction] || '') + '</div>' +
    '<div>' + (SHAPE_LABELS[id.shapeKey] || '') + ' · ' + PAIRS[id.pairKey].label + '</div>';

  stageSwatches.innerHTML = [p.primary, p.accent, t.soft, t.muted, p.ink]
    .map((c) => '<i style="background:' + c + '"></i>').join('');

  stageMeta2.textContent = (cat ? cat.label : '') + ' · ' + (cityIn.value || 'مصر');

  locks.innerHTML =
    '<div class="lock">' + markSVG(id, { size: 56 }) + '<small>العلامة</small></div>' +
    '<div class="lock">' + lockupSVG(id, { scale: 0.42 }) + '<small>العلامة بالاسم</small></div>' +
    '<div class="lock">' + nameSVG(id, { height: 30, maxWidth: 240 }) + '<small>الاسم</small></div>';
}

function nextIn(list, value) {
  const i = list.indexOf(value);
  return list[(i + 1) % list.length];
}

function shuffle(kind) {
  const cat = CATEGORIES.find((c) => c.key === catIn.value) || CATEGORIES[0];
  const id = currentIdentity();
  if (kind === 'palette') {
    state.choices = { ...state.choices, paletteKey: nextIn(cat.palettes, id.paletteKey) };
  } else if (kind === 'pair') {
    state.choices = { ...state.choices, pairKey: nextIn(cat.pairs, id.pairKey) };
  } else if (kind === 'mark') {
    const cons = nextIn(CONSTRUCTIONS, id.construction);
    const shape = cons === id.construction ? nextIn(SHAPES, id.shapeKey) : id.shapeKey;
    state.choices = { ...state.choices, construction: cons, shapeKey: shape };
  } else {
    state.seed = (state.seed + 1) % 100000;
    state.choices = {};
  }
  render();
}

document.querySelectorAll('[data-shuffle]').forEach((b) => {
  b.addEventListener('click', () => shuffle(b.dataset.shuffle));
});

[nameIn, phoneIn, descIn].forEach((el) => el.addEventListener('input', render));
[catIn, cityIn].forEach((el) => el.addEventListener('change', () => { state.choices = {}; render(); }));

/* ---------------------------------------------------------------- raster */
function svgToCanvas(svg, w, h) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

async function logoPng() {
  const id = currentIdentity();
  const canvas = await svgToCanvas(markSVG(id, { size: 1024 }), 1024, 1024);
  return new Promise((res) => canvas.toBlob(res, 'image/png'));
}

async function ogPng() {
  const id = { ...currentIdentity(), city: cityIn.value };
  const canvas = await svgToCanvas(boardSVG(id, { w: 1200, h: 630 }), 1200, 630);
  return canvas.toDataURL('image/png');
}

/* ------------------------------------------------------------------ save */
function showError(msg) {
  errBox.textContent = msg;
  errBox.style.display = msg ? 'block' : 'none';
}

let lastSlug = null;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showError('');
  const name = cleanName(nameIn.value);
  if ([...name].filter((c) => /[\u0621-\u064A]/.test(c)).length < 2) {
    showError('اكتب اسم النشاط بالعربي (حرفين على الأقل).');
    nameIn.focus();
    return;
  }
  saveBtn.disabled = true;
  saveBtn.textContent = 'بنجهّز الصفحة…';
  try {
    let og = null;
    try { og = await ogPng(); } catch (err) { og = null; }
    const id = currentIdentity();
    const res = await fetch('/api/business', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name,
        category: catIn.value,
        city: cityIn.value,
        phone: phoneIn.value.trim(),
        description: descIn.value.trim(),
        seed: state.seed,
        choices: state.choices,
        og,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showError(data.error || 'حصلت مشكلة، جرّب تاني.');
      return;
    }
    lastSlug = data.slug;
    const url = location.origin + '/b/' + data.slug;
    $('#shareUrl').value = url;
    $('#openPage').href = url;
    $('#waShare').href = waHref('خد هوية ' + name + ' من بَصْمة: ' + url);
    result.classList.add('on');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    showError('مش قادر أوصل للسيرفر. جرّب تاني.');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'اعمل الصفحة';
  }
});

$('#copy').addEventListener('click', async () => {
  const input = $('#shareUrl');
  try {
    await navigator.clipboard.writeText(input.value);
    $('#copy').textContent = 'اتنسخ ✓';
    setTimeout(() => { $('#copy').textContent = 'انسخ'; }, 1600);
  } catch (e) {
    input.select();
  }
});

$('#dlPng').addEventListener('click', async () => {
  try {
    const blob = await logoPng();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (cleanName(nameIn.value) || 'logo').replace(/\s+/g, '-') + '-logo.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) {
    showError('التحميل مش شغال في المتصفح ده. جرّب من الصفحة نفسها.');
  }
});

render();
nameIn.focus();

/* ------------------------------------------------------------- examples */
fetch('/api/examples').then((r) => r.ok ? r.json() : []).then((rows) => {
  const grid = document.getElementById('exGrid');
  if (!grid || !rows.length) return;
  grid.innerHTML = rows.map((r) =>
    '<a class="ex-card" href="/b/' + r.slug + '" style="background:' + r.palette.bg + ';color:' + r.palette.ink + ';border-color:' + r.palette.bg + '">' +
      r.mark +
      '<span><b>' + r.name + '</b><small>' + r.label + ' · ' + r.city + '</small></span>' +
    '</a>').join('');
}).catch(() => {});

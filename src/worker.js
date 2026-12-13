import initSql from '../migrations/0001_init.sql';
import seedSql from '../migrations/0002_seed_examples.sql';
import {
  CATEGORIES, CITIES, PALETTES, PAIRS, CONSTRUCTIONS, SHAPES, CONSTRUCTION_LABELS, SHAPE_LABELS,
  identityFor, markSVG, lockupSVG, nameSVG, tones, cleanName, esc,
} from '../public/js/identity.js';

const WA = '201206150188';
const SITE = 'بَصْمة';
const waLink = (text) => 'https://wa.me/' + WA + (text ? '?text=' + encodeURIComponent(text) : '');

const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.2-1.36a9.9 9.9 0 0 0 4.84 1.24c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.34-.54.06-1.06.26-3.5-.72-2.94-1.18-4.8-4.2-4.94-4.4-.14-.2-1.18-1.58-1.18-3 0-1.44.76-2.14 1.02-2.44.26-.3.56-.36.76-.36.2 0 .4 0 .58.01.18 0 .44-.07.68.52.24.6.84 2.06.92 2.2.08.16.13.34.03.54-.1.2-.36.56-.56.76-.2.2-.3.3-.14.58.16.28.72 1.18 1.54 1.92 1.06.94 1.42 1.1 1.62 1.2.2.1.32.08.44-.04.12-.12.5-.58.64-.78.14-.2.28-.16.46-.1.18.06 1.16.56 1.36.66.2.1.34.16.38.24.06.08.06.48-.18 1.16Z"/></svg>';

/* ------------------------------------------------------------------ utils */

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });

const html = (body, status = 200, extra = {}) =>
  new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...extra } });

function cookieGet(request, name) {
  const raw = request.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha16(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function isAdmin(request, env) {
  const c = cookieGet(request, 'bsid');
  if (!c) return false;
  const [exp, sig] = c.split('.');
  if (!exp || !sig) return false;
  if (Number(exp) < Date.now()) return false;
  return (await hmac(env.ADMIN_PASSWORD || '', 'bsid:' + exp)) === sig;
}

/* --------------------------------------------------------------- validate */

const ARABIC = /[\u0621-\u064A]/;
const NAME_OK = /^[\u0621-\u064A\u0660-\u0669\s\-&.,]+$/;
const BAD = ['شرموط', 'قحبة', 'قحب', 'عاهر', 'زبي', 'طيز', 'خرا', 'كس ام', 'نيك', 'سكس'];

function validName(raw) {
  const name = cleanName(raw);
  if (name.length < 2 || name.length > 40) return { error: 'الاسم لازم يكون بين حرفين و٤٠ حرف.' };
  if (!NAME_OK.test(name)) return { error: 'الاسم بالعربي بس (حروف وأرقام).' };
  const letters = [...name].filter((c) => ARABIC.test(c)).length;
  if (letters < 2) return { error: 'الاسم محتاج حرفين عربيين على الأقل.' };
  const low = name.toLowerCase();
  if (BAD.some((w) => low.includes(w))) return { error: 'الاسم ده مش مسموح.' };
  return { name };
}

function validPhone(raw) {
  if (!raw) return { phone: null };
  let d = String(raw).replace(/[^\d]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('20')) { /* already international */ } else if (d.startsWith('0')) d = '20' + d.slice(1);
  else if (d.length === 10 && d.startsWith('1')) d = '20' + d;
  if (d.length < 11 || d.length > 15) return { error: 'رقم الواتساب مش مظبوط. اكتبه زي 01012345678.' };
  return { phone: d };
}

function validDescription(raw) {
  if (!raw) return { description: null };
  const d = String(raw).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  return { description: d || null };
}

const TRANSLIT = { 'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': '', 'ؤ': 'o', 'ئ': 'e', '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };

function slugBase(name) {
  let s = '';
  for (const ch of name) {
    if (TRANSLIT[ch] !== undefined) s += TRANSLIT[ch];
    else if (/[a-zA-Z0-9]/.test(ch)) s += ch.toLowerCase();
    else if (/\s/.test(ch)) s += '-';
  }
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 26).replace(/-+$/, '');
  return s || 'business';
}

/* ------------------------------------------------------------------- page */

function pageShell({ title, description, ogImage, body, fontPair, palette, extraHead = '' }) {
  const p = PALETTES[palette] || PALETTES.clay;
  const t = tones(p);
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + esc(title) + '</title>' +
    '<meta name="description" content="' + esc(description) + '">' +
    '<meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(description) + '">' +
    '<meta property="og:type" content="website">' +
    (ogImage ? '<meta property="og:image" content="' + esc(ogImage) + '"><meta name="twitter:card" content="summary_large_image">' : '') +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">' +
    '<link rel="stylesheet" href="/css/fonts.css">' +
    '<link rel="stylesheet" href="/css/biz.css">' +
    '<style>:root{--bg:' + p.bg + ';--ink:' + p.ink + ';--primary:' + p.primary + ';--accent:' + p.accent +
    ';--muted:' + t.muted + ';--line:' + t.line + ';--tint:' + t.tint + ';' +
    '--display:\'' + fontPair.display.family + '\',system-ui,sans-serif;--body:\'' + fontPair.body.family + '\',system-ui,sans-serif}' +
    '::selection{background:' + p.accent + ';color:' + p.bg + '}</style>' + extraHead +
    '</head><body>' + body + '</body></html>';
}

function businessPage(row, origin) {
  const identity = {
    name: row.name, categoryKey: row.category, paletteKey: row.palette, pairKey: row.pair,
    fontKey: PAIRS[row.pair] ? PAIRS[row.pair].display.glyph : 'alexandria',
    construction: row.construction, shapeKey: row.shape, seed: row.seed,
  };
  const cat = CATEGORIES.find((c) => c.key === row.category);
  const catLabel = cat ? cat.label : 'نشاط';
  const p = PALETTES[row.palette] || PALETTES.clay;
  const t = tones(p);
  const pair = PAIRS[row.pair] || PAIRS.alex;
  const title = row.name + ' — ' + catLabel + ' في ' + row.city;
  const desc = row.description || (row.name + '، ' + catLabel + ' في ' + row.city + '.');
  const isExample = !!row.is_example;
  const waBiz = row.phone ? 'https://wa.me/' + row.phone : null;

  const mark = markSVG(identity, { size: 300 });
  const lockSmall = lockupSVG(identity, { scale: 0.4, nameH: 30, maxName: 240 });
  const locks =
    '<div class="lock-card">' + markSVG(identity, { size: 74 }) + '<small>العلامة</small></div>' +
    '<div class="lock-card">' + lockupSVG(identity, { scale: 0.52 }) + '<small>العلامة بالاسم</small></div>' +
    '<div class="lock-card">' + nameSVG(identity, { height: 34, maxWidth: 300 }) + '<small>الاسم</small></div>';

  const swatch = (c, label) => '<div><i style="background:' + c + '"></i><span>' + label + '</span></div>';
  const pal = '<div class="pal">' +
    swatch(p.primary, p.primary) + swatch(p.accent, p.accent) + swatch(p.ink, p.ink) +
    swatch(t.tint, t.tint) + swatch(p.bg, p.bg) + '</div>';

  const body =
    '<header class="bar"><div class="shell bar-in">' +
      '<div class="lock">' + lockSmall + '</div>' +
      (waBiz ? '<a class="cta" href="' + waBiz + '" target="_blank" rel="noopener">' + WA_ICON + ' واتساب</a>'
             : '<a class="cta ghost" href="' + waLink('عايز صفحة زي دي لنشاطي') + '" target="_blank" rel="noopener">اعمل صفحتك</a>') +
    '</div></header>' +
    '<main>' +
      '<section class="hero"><div class="shell hero-in">' +
        '<div>' +
          (isExample ? '<span class="badge">مثال توضيحي</span>' : '') +
          '<div class="eyebrow">' + esc(catLabel) + ' · ' + esc(row.city) + '</div>' +
          '<h1>' + esc(row.name) + '</h1>' +
          (row.description ? '<p class="lede">' + esc(row.description) + '</p>' : '') +
          '<div class="hero-actions">' +
            (waBiz ? '<a class="cta" href="' + waBiz + '" target="_blank" rel="noopener">' + WA_ICON + ' كلّمنا واتساب</a>' : '') +
            '<a class="cta ghost" href="#identity">شوف الهوية</a>' +
          '</div>' +
        '</div>' +
        '<div class="hero-mark">' + mark + '</div>' +
      '</div></section>' +
      '<section class="board" id="identity"><div class="shell">' +
        '<div class="sec-head"><h2>الهوية</h2><span>' + esc(p.label) + ' · ' + esc(pair.label) + ' · ' + esc(CONSTRUCTION_LABELS[row.construction] || '') + '</span></div>' +
        '<div class="locks">' + locks + '</div>' +
        '<div class="details">' +
          '<div class="box"><h3>الألوان</h3>' + pal + '</div>' +
          '<div class="box"><h3>الخط</h3><div class="typesample">' +
            '<b>' + esc(row.name) + '</b>' +
            '<p>' + esc(row.description || catLabel + ' في ' + row.city + '.') + '</p>' +
            '<div class="typepair">' + esc(pair.display.family) + ' + ' + esc(pair.body.family) + '</div>' +
          '</div></div>' +
        '</div>' +
      '</div></section>' +
    '</main>' +
    '<footer class="foot"><div class="shell foot-in">' +
      '<span>الهوية دي اتولّدت بأداة <a href="/">' + SITE + '</a> — نقطة بداية جاهزة، مش تصميم مخصوص.</span>' +
      '<a href="' + waLink('عايز هوية على مقاس ' + row.name) + '" target="_blank" rel="noopener">عايز هوية على مقاسك؟ كلّمني</a>' +
    '</div></footer>';

  return pageShell({
    title,
    description: desc,
    ogImage: row.og_png ? origin + '/api/og/' + row.slug : null,
    body,
    fontPair: pair,
    palette: row.palette,
  });
}

function notFound() {
  return pageShell({
    title: 'مش موجود — ' + SITE,
    description: 'الصفحة دي مش موجودة.',
    body: '<main class="shell" style="padding:80px 0;text-align:center"><h1 style="font-size:34px">الصفحة دي مش موجودة</h1>' +
      '<p style="color:var(--muted)">يمكن اللينك اتغير أو الصفحة اتشالت.</p>' +
      '<p><a class="cta" href="/">اعمل هوية لنشاطك</a></p></main>',
    fontPair: PAIRS.alex,
    palette: 'clay',
  });
}

/* ------------------------------------------------------------------ admin */

function adminLogin(error) {
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>لوحة الإدارة — ' + SITE + '</title><link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="/css/site.css"></head>' +
    '<body><main class="shell admin" style="max-width:420px;padding-top:80px">' +
    '<h1>لوحة الإدارة</h1>' +
    '<form class="card-box" id="login"><div class="field"><label for="pw">كلمة السر</label>' +
    '<input type="password" id="pw" autocomplete="current-password" autofocus></div>' +
    '<button class="btn btn-primary" type="submit">ادخل</button>' +
    '<p id="msg" style="color:#A02A1F;font-size:13.5px;margin:10px 0 0">' + (error ? 'كلمة السر غلط.' : '') + '</p></form>' +
    '<script>document.getElementById("login").addEventListener("submit",async(e)=>{e.preventDefault();' +
    'const r=await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:document.getElementById("pw").value})});' +
    'if(r.ok){location.reload()}else{document.getElementById("msg").textContent="كلمة السر غلط."}})</script>' +
    '</main></body></html>';
}

function adminDashboard(rows, stats) {
  const tr = rows.map((r) => {
    const flags = (r.is_example ? '<span class="tag ex">مثال</span> ' : '') + (r.hidden ? '<span class="tag hid">مخفي</span>' : '');
    return '<tr>' +
      '<td><a href="/b/' + r.slug + '" target="_blank" rel="noopener">' + esc(r.name) + '</a><div class="mini">/b/' + r.slug + '</div></td>' +
      '<td class="mini">' + esc(r.category) + '<br>' + esc(r.city) + '</td>' +
      '<td class="mini">' + (r.phone ? '+' + esc(r.phone) : '—') + '</td>' +
      '<td class="mini">' + esc((r.created_at || '').slice(0, 16).replace('T', ' ')) + '</td>' +
      '<td class="mini">' + r.views + '</td>' +
      '<td>' + flags + '</td>' +
      '<td style="white-space:nowrap">' +
        '<button class="chip tiny" data-act="hide" data-id="' + r.id + '">' + (r.hidden ? 'أظهر' : 'اخفي') + '</button> ' +
        '<button class="chip tiny" data-act="del" data-id="' + r.id + '">امسح</button>' +
      '</td></tr>';
  }).join('');

  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>لوحة الإدارة — ' + SITE + '</title><link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="/css/site.css"></head><body>' +
    '<main class="shell admin">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
      '<h1>لوحة الإدارة</h1><a class="chip" href="/">الموقع</a></div>' +
    '<div class="card-box" style="display:flex;gap:26px;flex-wrap:wrap">' +
      '<div><div class="mini muted">كل الأنشطة</div><strong style="font-size:22px">' + stats.total + '</strong></div>' +
      '<div><div class="mini muted">أمثلة</div><strong style="font-size:22px">' + stats.examples + '</strong></div>' +
      '<div><div class="mini muted">مشاهدات</div><strong style="font-size:22px">' + stats.views + '</strong></div>' +
      '<div><div class="mini muted">آخر ٢٤ ساعة</div><strong style="font-size:22px">' + stats.today + '</strong></div>' +
    '</div>' +
    '<div class="card-box">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="chip" id="hideExamples">اخفي كل الأمثلة</button>' +
        '<button class="chip" id="migrate">شغّل الـ migrations</button>' +
        '<span class="mini muted" id="status"></span>' +
      '</div>' +
      '<table><thead><tr><th>الاسم</th><th>النوع</th><th>واتساب</th><th>اتعمل</th><th>مشاهدات</th><th></th><th></th></tr></thead>' +
      '<tbody>' + (tr || '<tr><td colspan="7" class="mini muted">مفيش أنشطة لسه.</td></tr>') + '</tbody></table>' +
    '</div>' +
    '<p class="mini muted">ملاحظة: توكن <code>awel-deploy</code> مالوش صلاحية على D1، فالتطبيق بيتم من هنا — <code>POST /api/admin/migrate</code> بيشغّل نفس ملفات <code>migrations/*.sql</code> اللي في الريبو.</p>' +
    '<script>' +
    'const st=document.getElementById("status");' +
    'async function act(action,id){const r=await fetch("/api/admin/action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,id})});' +
    'if(r.ok){location.reload()}else{st.textContent="فشل: "+r.status}}' +
    'document.querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click",()=>{const a=b.dataset.act;' +
    'if(a==="del"&&!confirm("تمسح النشاط ده نهائي؟"))return;act(a,b.dataset.id)}));' +
    'document.getElementById("hideExamples").addEventListener("click",()=>act("hideExamples"));' +
    'document.getElementById("migrate").addEventListener("click",async()=>{st.textContent="بيشتغل…";const r=await fetch("/api/admin/migrate",{method:"POST"});' +
    'const d=await r.json().catch(()=>({}));st.textContent=r.ok?("تم: "+JSON.stringify(d)):"فشل: "+r.status});' +
    '</script></main></body></html>';
}

/* ------------------------------------------------------------------- api */

async function createBusiness(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const ipHash = await sha16(ip + '|' + (env.RATE_SALT || 'basma'));
  const now = new Date().toISOString();
  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const dayAgo = new Date(Date.now() - 86400e3).toISOString();

  const mine = await env.DB.prepare('SELECT count(*) AS n FROM businesses WHERE ip_hash = ? AND created_at > ?').bind(ipHash, hourAgo).first();
  if ((mine && mine.n) >= 6) return json({ error: 'جربت كتير في وقت قصير. استنى شوية وجرّب تاني.' }, 429);
  const all = await env.DB.prepare('SELECT count(*) AS n FROM businesses WHERE created_at > ?').bind(dayAgo).first();
  if ((all && all.n) >= 240) return json({ error: 'الأداة مشغولة النهاردة. جرّب بكرة.' }, 429);

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'الطلب مش مفهوم.' }, 400); }

  const nm = validName(body.name);
  if (nm.error) return json({ error: nm.error }, 400);
  const cat = CATEGORIES.find((c) => c.key === body.category);
  if (!cat) return json({ error: 'اختار نوع النشاط.' }, 400);
  if (!CITIES.includes(body.city)) return json({ error: 'اختار المحافظة.' }, 400);
  const ph = validPhone(body.phone);
  if (ph.error) return json({ error: ph.error }, 400);
  const de = validDescription(body.description);
  const seed = Math.max(0, Math.min(999999, parseInt(body.seed, 10) || 0));

  const ch = body.choices || {};
  const choices = {
    paletteKey: cat.palettes.includes(ch.paletteKey) ? ch.paletteKey : undefined,
    pairKey: cat.pairs.includes(ch.pairKey) ? ch.pairKey : undefined,
    construction: CONSTRUCTIONS.includes(ch.construction) ? ch.construction : undefined,
    shapeKey: SHAPES.includes(ch.shapeKey) ? ch.shapeKey : undefined,
  };
  const identity = identityFor({ name: nm.name, categoryKey: cat.key, seed, choices });

  let og = null;
  if (typeof body.og === 'string' && body.og.startsWith('data:image/png;base64,')) {
    const b64 = body.og.slice(22);
    if (b64.length < 900000) og = b64;
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const slug = slugBase(nm.name) + (attempt ? '-' + (attempt + 1) : '');
    const exists = await env.DB.prepare('SELECT 1 AS x FROM businesses WHERE slug = ?').bind(slug).first();
    if (exists) continue;
    const id = crypto.randomUUID();
    try {
      await env.DB.prepare(
        'INSERT INTO businesses (id, slug, name, name_clean, category, city, phone, description, palette, pair, construction, shape, seed, is_example, hidden, views, og_png, ip_hash, created_at) ' +
        'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,0,0,?,?,?)'
      ).bind(
        id, slug, nm.name, nm.name.toLowerCase(), cat.key, body.city, ph.phone, de.description,
        identity.paletteKey, identity.pairKey, identity.construction, identity.shapeKey, seed,
        og, ipHash, now
      ).run();
      return json({ slug, id });
    } catch (e) {
      const msg = String(e && e.message || '');
      if (msg.includes('UNIQUE')) continue;
      return json({ error: 'حصلت مشكلة في الحفظ. جرّب تاني.' }, 500);
    }
  }
  return json({ error: 'مش لاقي لينك فاضي للاسم ده. جرّب اسم تاني.' }, 409);
}

/* --------------------------------------------------------------- router */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = url.origin;

    try {
      if (path === '/api/examples') {
        const rows = (await env.DB.prepare("SELECT slug, name, city, category, palette, pair, construction, shape, seed FROM businesses WHERE is_example = 1 AND hidden = 0 ORDER BY created_at LIMIT 6").all()).results || [];
        const out = rows.map((r) => {
          const identity = {
            name: r.name, categoryKey: r.category, paletteKey: r.palette, pairKey: r.pair,
            fontKey: PAIRS[r.pair] ? PAIRS[r.pair].display.glyph : 'alexandria',
            construction: r.construction, shapeKey: r.shape, seed: r.seed,
          };
          const cat = CATEGORIES.find((c) => c.key === r.category);
          return {
            slug: r.slug, name: r.name, city: r.city,
            label: cat ? cat.label : '',
            palette: PALETTES[r.palette] || PALETTES.clay,
            mark: markSVG(identity, { size: 62 }),
          };
        });
        return json(out, 200, { 'cache-control': 'public, max-age=120' });
      }

      if (path === '/api/business' && request.method === 'POST') return await createBusiness(request, env);

      if (path.startsWith('/api/og/')) {
        const slug = path.slice(8);
        const row = await env.DB.prepare('SELECT og_png FROM businesses WHERE slug = ? AND hidden = 0').bind(slug).first();
        if (!row || !row.og_png) return new Response('not found', { status: 404 });
        const bin = Uint8Array.from(atob(row.og_png), (c) => c.charCodeAt(0));
        return new Response(bin, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
      }

      if (path === '/api/admin/login' && request.method === 'POST') {
        let body = {};
        try { body = await request.json(); } catch (e) { /* ignore */ }
        const ok = typeof body.password === 'string' && body.password.length > 0 &&
          env.ADMIN_PASSWORD && body.password === env.ADMIN_PASSWORD;
        if (!ok) return json({ error: 'كلمة السر غلط.' }, 401);
        const exp = String(Date.now() + 7 * 86400e3);
        const sig = await hmac(env.ADMIN_PASSWORD, 'bsid:' + exp);
        return json({ ok: true }, 200, {
          'set-cookie': 'bsid=' + exp + '.' + sig + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800',
        });
      }

      if (path === '/api/admin/action' && request.method === 'POST') {
        if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
        let body = {};
        try { body = await request.json(); } catch (e) { /* ignore */ }
        const now = new Date().toISOString();
        if (body.action === 'hide' || body.action === 'show') {
          await env.DB.prepare('UPDATE businesses SET hidden = ? WHERE id = ?').bind(body.action === 'hide' ? 1 : 0, body.id).run();
        } else if (body.action === 'del') {
          await env.DB.prepare('DELETE FROM businesses WHERE id = ?').bind(body.id).run();
        } else if (body.action === 'hideExamples') {
          await env.DB.prepare('UPDATE businesses SET hidden = 1 WHERE is_example = 1').run();
        } else {
          return json({ error: 'unknown action' }, 400);
        }
        await env.DB.prepare('INSERT INTO admin_log (action, target, created_at) VALUES (?,?,?)').bind(body.action, String(body.id || ''), now).run();
        return json({ ok: true });
      }

      if (path === '/api/admin/migrate' && request.method === 'POST') {
        if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
        const strip = (sql) => String(sql).replace(/^\s*--.*$/gm, '').trim();
        const run = async (sql) => {
          const stmts = strip(sql).split(';').map((s) => s.trim()).filter(Boolean);
          for (let i = 0; i < stmts.length; i += 10) {
            await env.DB.batch(stmts.slice(i, i + 10).map((s) => env.DB.prepare(s)));
          }
          return stmts.length;
        };
        const n1 = await run(initSql);
        const n2 = await run(seedSql);
        const tables = await env.DB.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name IN ('businesses','admin_log')").first();
        const rows = await env.DB.prepare('SELECT count(*) AS n FROM businesses').first();
        return json({ ok: true, tables: tables.n, businesses: rows.n });
      }

      if (path === '/admin') {
        if (!(await isAdmin(request, env))) return html(adminLogin(false));
        const rows = (await env.DB.prepare('SELECT * FROM businesses ORDER BY created_at DESC LIMIT 200').all()).results || [];
        const stats = {
          total: rows.length,
          examples: rows.filter((r) => r.is_example).length,
          views: rows.reduce((s, r) => s + (r.views || 0), 0),
          today: rows.filter((r) => r.created_at > new Date(Date.now() - 86400e3).toISOString()).length,
        };
        return html(adminDashboard(rows, stats));
      }

      if (path.startsWith('/b/')) {
        const slug = decodeURIComponent(path.slice(3)).replace(/\/+$/, '');
        const row = await env.DB.prepare('SELECT * FROM businesses WHERE slug = ? AND hidden = 0').bind(slug).first();
        if (!row) return html(notFound(), 404);
        ctx.waitUntil(env.DB.prepare('UPDATE businesses SET views = views + 1 WHERE id = ?').bind(row.id).run().catch(() => {}));
        return html(businessPage(row, origin), 200, { 'cache-control': 'public, max-age=60' });
      }

      return env.ASSETS.fetch(request);
    } catch (e) {
      return json({ error: 'server error', detail: String(e && e.message || e) }, 500);
    }
  },
};

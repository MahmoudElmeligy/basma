import { identityFor, CATEGORIES } from '../public/js/identity.js';
import fs from 'fs';

const EXAMPLES = [
  { id: 'ex-01', slug: 'ahwa-albalad', name: 'قهوة البلد', category: 'restaurant', city: 'الجيزة', description: 'قهوة سوداء وحلويات بيتي، من ٨ الصبح.', seed: 4 },
  { id: 'ex-02', slug: 'eyada-alnour', name: 'عيادة النور', category: 'clinic', city: 'أسيوط', description: 'أسنان وأطفال، مواعيد من ١٠ الصبح لـ ٨ بالليل.', seed: 7 },
  { id: 'ex-03', slug: 'hallaq-albrins', name: 'حلاق البرنس', category: 'beauty', city: 'الإسكندرية', description: 'حلاقة رجالي وتحديد لحية، بدون استظراف.', seed: 2 },
  { id: 'ex-04', slug: 'halawiyat-om-kolthoum', name: 'حلويات أم كلثوم', category: 'sweets', city: 'الغربية', description: 'بسبوسة وكنافة بالطلب، توصيل في المحافظة.', seed: 5 },
  { id: 'ex-05', slug: 'boutiq-layla', name: 'بوتيك ليلى', category: 'retail', city: 'القاهرة', description: 'هدوم حريمي بأسعار معقولة، وتعديلات مجانية.', seed: 3 },
];

const now = '2026-12-14T00:00:00.000Z';
const rows = EXAMPLES.map((e) => {
  const id = identityFor({ name: e.name, categoryKey: e.category, seed: e.seed });
  return `INSERT OR IGNORE INTO businesses (id, slug, name, name_clean, category, city, phone, description, palette, pair, construction, shape, seed, is_example, hidden, views, og_png, ip_hash, created_at)\n  VALUES ('${e.id}', '${e.slug}', '${e.name}', '${e.name}', '${e.category}', '${e.city}', NULL, '${e.description}', '${id.paletteKey}', '${id.pairKey}', '${id.construction}', '${id.shapeKey}', ${e.seed}, 1, 0, 0, NULL, NULL, '${now}');`;
});

const sql = '-- بَصْمة — example profiles. is_example = 1 so they can be hidden in one step.\n-- Generated from the same engine the site runs, so what you see here is what renders.\n\n' + rows.join('\n\n') + '\n';
fs.writeFileSync('migrations/0002_seed_examples.sql', sql);
console.log(sql);

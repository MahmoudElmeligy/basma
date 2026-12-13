# بَصْمة — a brand identity generator for small Egyptian businesses

Type a business name and what it does, and get a logo built from the Arabic letters of
the name, a colour palette, a type pairing, and a one-page site at a shareable link —
with the logo downloadable as a transparent PNG.

Live: https://basma.awel-shoghlana.workers.dev

## What the logo system actually is

No image generation and no random artwork. Every mark is drawn from real Arabic
letterforms taken out of the font itself:

1. **Letter extraction** (`build/extract-glyphs.mjs`). HarfBuzz shapes each Arabic
   letter in its isolated / initial / medial / final form (plus the lam-alef
   ligatures) and each cluster is flattened to one outline path with real GPOS
   offsets. The result is `public/js/glyphs.js` — five display faces, ~200 glyphs each.
   Composing base + dots is why a Kufi letter is not just "one glyph": Noto Kufi
   builds `ب` from a body and a separate dot glyph, and the extraction keeps both.
2. **Shaping at runtime** (`public/js/identity.js`). A small Arabic shaper applies the
   joining rules (dual / right-joining / non-joining), picks the correct contextual
   form, handles lam-alef, and lays the run out right-to-left. That is how the name in
   the lockup is drawn as paths, so the SVG and PNG are self-contained and never
   depend on a font being installed.
3. **Constructions.** Five, each with one consistent rule, drawn on a 100×100 grid:

   | key | what it is |
   | --- | --- |
   | `solid` | the letter knocked out of a filled shape (even-odd fill) |
   | `outline` | the shape as a 7-unit stroke, the letter filled inside |
   | `split` | the shape cut by an 8-unit gap at the letter's optical centre; the letter is punched through both halves |
   | `bar` | the letter above a bar whose width follows the letter's own ink width |
   | `pair` | the first two letters, actually joined the way Arabic joins them |

   Three shapes: circle, squircle (r = 26), arch (top radius 43, bottom 11).
4. **Palettes and type.** 33 palettes grouped by business category, 5 type pairings
   (Alexandria + IBM Plex Sans Arabic, Readex Pro + Rubik, Almarai + Tajawal,
   Noto Kufi Arabic + Cairo, Amiri + Noto Naskh Arabic). Each category only offers
   the palettes and pairings that suit it, so every combination on offer is one that
   was looked at. Fonts are self-hosted woff2 subsets (`public/fonts/`).
5. **Lockups.** Mark only, mark + name, name only — shown together, so the output
   reads as an identity rather than a sticker.

Everything is deterministic: `identityFor({name, category, seed})` produces the same
identity in the Worker and in the browser, which is why the preview is instant and the
saved page is guaranteed to match what the person saw.

## Data

Cloudflare D1 (`basma-db`), not JSON in the Worker. Schema and migrations:
`migrations/0001_init.sql` (tables + indexes), `migrations/0002_seed_examples.sql`
(five example profiles, `is_example = 1`). Both are idempotent.

- Every business row stores the resolved identity (`palette`, `pair`, `construction`,
  `shape`, `seed`) so a later change to the generator cannot rewrite pages that
  already exist.
- Editing one row is a single `UPDATE ... WHERE id = ?`; nothing rewrites the table.
- `og_png` holds a 1200×630 share card rendered in the browser at creation time and
  served from `/api/og/<slug>`.

## Admin

`/admin`, password protected (HttpOnly signed cookie, HMAC of the expiry).
`ADMIN_PASSWORD` is a Worker secret.

- list every business, hide/show, delete
- hide all example profiles in one step
- run the migrations

### ⚠️ The awel-deploy token has no D1 scope

`wrangler d1 ...` (and `POST /accounts/:id/d1/database`) is refused with
"Authentication error" for the `awel-deploy` token — it can manage Workers and KV but
not D1. So:

- the database itself was created from the Cloudflare dashboard,
- migrations are applied through `POST /api/admin/migrate`, which runs the same SQL
  files the repo ships (`migrations/*.sql`, imported as text by the Worker).

This works, but it is a detour. Add **D1 : Edit** to the token and the normal
`wrangler d1 migrations apply basma-db` path works as documented below.

```bash
export CLOUDFLARE_API_TOKEN=...        # awel-deploy, needs D1 edit to migrate
export CLOUDFLARE_ACCOUNT_ID=...
npx wrangler d1 migrations apply basma-db --remote
npx wrangler deploy
npx wrangler secret put ADMIN_PASSWORD
```

## Local

```bash
npm install
npx wrangler d1 execute basma-db --local --file migrations/0001_init.sql
npx wrangler d1 execute basma-db --local --file migrations/0002_seed_examples.sql
echo 'ADMIN_PASSWORD=dev' > .dev.vars
npx wrangler dev --port 8787
```

Rebuild the glyph tables (only needed if you change the fonts):

```bash
node build/extract-glyphs.mjs   # writes public/js/glyphs.js
node build/make-seeds.mjs       # writes migrations/0002_seed_examples.sql
node build/make-brand.mjs       # favicon + header tile
bash build/make-fonts.sh        # woff2 subsets
```

## Honesty

Every generated page says the identity was produced by بَصْمة and that it is a
starting point, not a bespoke design, and carries a WhatsApp route to the person
behind it. The generator says the same thing next to the preview. Example profiles are
flagged `is_example`, are badged on the page, and carry no phone number.

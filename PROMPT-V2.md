# INFOSIGHT — UI/UX Elevation Prompt (run with `/loop`)

> Paste everything below the line into Claude Code, in `/Users/vejandlaanji/Desktop/infosight_india`.
> The site already exists and builds clean. **This is an elevation pass, not a rebuild.**

---

## WHERE THIS STARTS

A Next.js 15 + TypeScript + Tailwind 4 site is already built and working in this repo:
93 static pages, all 73 projects and 8 services harvested from the live API into `content/`,
103 local images in `public/media`, self-hosted Instrument Serif + Inter, full token system,
**axe-core clean across 10 routes × 2 themes**, crimson coverage measured at 0.00–0.40% against a
5% budget. `AUDIT.md` records what has already passed. Do not restart any of that.

**The problem:** it is tasteful but generic. It reads as *good editorial defaults*, not as a
firm that designs the acoustics for a national high court. It has no signature, its whitespace is
vacant rather than composed, and three of its service pages lead with hologram stock photography.

Your job is to close that gap. Everything below is grounded in specific defects found by
reviewing the rendered pages — not general advice.

---

## THE FIVE GAPS TO TOP-1%

### GAP 1 — Stock photography is destroying the positioning *(highest impact, fix first)*

The service hero images come from the client's API and they are cheap stock:

| Discipline | Current image | Verdict |
| --- | --- | --- |
| Security Risk & Threat Assessment | Cyan hologram, a finger touching a glowing "ASSESSMENT" dial ringed with icons | **Unusable.** This single image undoes the entire site |
| Security Design | Blurry CCTV dome in a shopping mall | Unusable |
| IT / ICT | Generic server-room stock | Unusable |
| Building Acoustics | Dubai skyline at dusk | Off-brief — pretty, but says nothing about acoustics |

Meanwhile the project library holds 73 genuine architectural renders — high courts, stadiums,
oceanariums, Palm Jumeirah towers — that are excellent.

**Fix:** stop using the API's service images as discipline heroes. Build
`content/service-imagery.ts` mapping each discipline to a *project* photograph drawn from the
73, chosen because that project's `scope_of_work` actually contains that discipline. Credit it in
a hairline caption under the image — `Sabah Al Salem Stadium, Kuwait — Acoustics, Security, IT, AV`
— which turns a borrowed image into a proof point. Suggested anchors (verify each project's scope
before using it):

- Acoustics → Sabah Al Salem Stadium, Kuwait
- Security → New Palace of Justice, Kuwait
- SRA → Armani Beach Residences, Palm Jumeirah
- IT / ICT → KAFD A07 or The Avenue, Riyadh
- IBMS → High Court, Amaravati
- AV → King Salman Park Royal Arts Complex, Riyadh
- Sustainability → Amaravati Central Park
- Project Management → Jewel of the Creek, Dubai

Keep the API images referenced in a comment so the client can see what was replaced, and add the
swap to the client-asks list in `AUDIT.md`.

### GAP 2 — No signature idea

Every page is heading-left / body-right / image-grid. Nothing is memorable. Top-1% sites carry
**one** concept the whole site obeys. Adopt this one, because it is true to what the firm does:

> **The site is a drawing set.** Infosight designs invisible systems — acoustics, ELV, security
> layers — and renders them legible on paper. The site should feel like an architect's
> specification sheet: warm paper stock, hairline rules, sheet references, revision marks,
> measured margins, callout numbers.

Concretely, this means a **detail layer** that currently does not exist anywhere:

- **Sheet references** in a fixed corner or section margin — `IS · 04 / 09`, `SEC. 02`, set in
  10px small-caps at 40% opacity. Present on every page, never loud.
- **Index numerals** already exist on the home capability list; carry them *everywhere* —
  services, quality pillars, offices, values, project counts.
- **Margin captions.** Every image gets a hairline-ruled caption: project name, country, scope.
  Right now not a single image is captioned. This is the single cheapest luxury signal available.
- **Tick-marked rules.** Section dividers are plain 1px lines. Give the section-opening rule a
  short perpendicular tick at its left end, like a dimension line.
- **Measured margins.** Where a column is deliberately empty, mark it — a vertical hairline, a
  rotated small-caps label, a numeral. Empty space that is *labelled* reads as composed; empty
  space that is blank reads as unfinished.
- **A monospace accent for data only** — a third face is permitted *only* for numerals, sheet
  refs, and technical metadata. Use a system stack (`ui-monospace, SFMono-Regular, Menlo`) so no
  extra font is downloaded. Body and display stay at two families.

### GAP 3 — Whitespace is vacant, not composed

Measured defects:

- **Contact page:** ~250px of dead column under the submit button, then a **1000×430px empty
  bordered rectangle** where the map should be. That box is the worst element on the site.
- **About page:** "Who we build for." is a heading in a 4-col with one small paragraph in a
  5-col — roughly half the band is blank with nothing marking it.
- **Services index:** each of the 8 rows is ~800px tall with a narrow text column and enormous
  vertical gaps.

**Fix:** whitespace stays generous but must be *framed*. Either fill it with the detail layer
(caption, numeral, margin rule, pull quote) or tighten it. Specific moves:

- Replace the empty map box with a **styled static map image** (render one at build time into
  `public/media`, desaturated, with a crimson pin) that expands to the live embed on click. Never
  ship an empty rectangle.
- Give the contact page an image — an office or an architectural detail from the project library
  — in the dead column.
- On About, convert "Who we build for." into a **client-sector table**: sector, representative
  project, country, scope. That is credibility furniture, and it fills the band with substance.

### GAP 4 — Copy is dumped, not edited

The API paragraphs are long and go in verbatim as one block. On the Acoustics page a 120-word
paragraph runs at `lead` size with no breaks. There are no pull quotes, no key-figure callouts,
no sub-heads inside the 14–17 item capability lists.

**Fix:**
- Lead paragraph large, then everything after it steps down a level.
- Pull one clause per service into a **pull quote** set in display serif at ~2rem, in the margin.
- Group long capability lists under sub-heads (Assessment / Design / Compliance) — derive the
  grouping from the bullet text, and leave a comment saying it is a display-layer grouping.
- Add an **"At a glance"** rail on each service page: number of capabilities, sectors served,
  number of projects delivered in that discipline (compute from `scopeTags`). Real numbers,
  computed from real data.

### GAP 5 — Interaction is off-the-shelf

Everything is `opacity + translateY(20px)` on scroll and `scale(1.04)` on hover. Correct, and
completely unmemorable.

**Fix — pick these three, no more:**
1. **Masked image reveals.** Images wipe in behind a `clip-path` inset that opens bottom-to-top
   over 900ms, rather than fading. This alone changes the whole feel.
2. **A scroll-linked sheet reference.** The fixed section marker updates as you pass each
   section — a quiet, constant signal that this is a document.
3. **Considered page transitions.** A 240ms paper-coloured wipe between routes.

Everything else stays exactly as restrained as it is. No cursor followers, no parallax, no
scroll-jacking, no counters that spin twice.

---

## THE LUXURY WHITE PALETTE — this is now the identity

The client wants **white**. Today the site follows the OS, so it renders dark for most viewers
and the white identity is never seen.

**Make warm paper the default and the brand.** Dark stops being a co-equal theme and becomes
(a) an explicit opt-in toggle, and (b) *punctuation* — the stats band, the footer and one CTA
band only.

Replace the flat single white with a **layered paper stack**. A single `#FAFAF8` across every
section is exactly why it reads flat:

```
--paper-00  #FFFFFF   /* rare — lifted cards, form fields on focus */
--paper-01  #FCFBF9   /* base page — warm, the default surface */
--paper-02  #F6F4F0   /* warm bone — alternating sections, quiet bands */
--paper-03  #EFECE6   /* deepest paper — image mattes, table headers, plates */
--vellum    #E8E3D9   /* warmest tone, for rules and hairlines on paper */
```

Rules and hairlines move off cool grey onto `--vellum` — cool grey on warm white is the specific
thing that makes a page look like a default Tailwind template.

Ink stays as it is. Crimson discipline is unchanged and already passing: `--accent` for thin
marks and small text, `--accent-solid` (`#D50032`) for fills, ≤5% coverage.

**Rules:**
- Default `color-scheme: light`. `:root` gets the full paper stack. `prefers-color-scheme: dark`
  no longer flips the whole site — only an explicit `[data-theme="dark"]` does.
- Alternate `--paper-01` and `--paper-02` between sections so the page has quiet rhythm instead
  of one flat field.
- Keep dark for: the stats band, the footer, and at most one CTA band per page.
- Re-verify every contrast pair after the swap. `--text-secondary` on `--paper-03` is the pair
  most likely to fail — check it explicitly.

---

## CONCRETE DEFECTS TO FIX

Each of these is confirmed in the rendered output.

1. **Leadership portraits are cropped through the faces.** `p1` (K S N Prasad) and `p3`
   (Suresh Kumar G) are 890×400 landscape files with the subject offset to one side. Forced into
   a 4:5 portrait frame they cut both men in half. Fix with per-portrait `object-position`
   (Prasad sits left, Suresh sits right) and a wider frame — 4:5 is wrong for these sources.
2. **The "VB" monogram plate** next to two photographs reads as a broken image. Redesign it as a
   deliberate typographic card — ruled border, full name set in display serif, role, a sheet ref
   — so it is obviously intentional. It stays until the client supplies a portrait.
3. **The empty map rectangle** on Contact. See Gap 3.
4. **Core values wrap awkwardly** — "04 Commitment" drops alone onto a second line on About.
   Set them as a ruled 4-column row.
5. **The hero headline is crowded against the caption rail** on `/`. Give it more breathing room
   above the rail.
6. **No image anywhere carries a caption.** See Gap 2.
7. **Form fields are bare underlines.** Give them a paper-white fill on focus, a crimson
   underline transition, and proper spacing. They currently look like a wireframe.
8. **`/projects` ships ~69kB of inlined LQIP data.** Now that the grid is dense, cut LQIP width
   from 20px to 12px, or emit placeholders only for the first 12 cards.

---

## PER-PAGE BRIEFS

**Home.** Add captions under every project image. Give the positioning statement a pull quote.
Alternate paper-01/paper-02 between sections. Add the sheet reference marker.

**About.** Fix the portrait crops. Rebuild "Who we build for." as a sector table. Break the
three stacked paragraphs into a lead plus a two-column stepped-down body. Add one full-bleed
project image between the founding story and the stats band — the page currently runs ~1400px of
unbroken text.

**Services index.** Tighten the row height. Add the capability count as a large numeral in the
margin. Caption every image with the project it comes from.

**Service detail.** Real project imagery (Gap 1). Pull quote. Sub-headed capability groups.
"At a glance" rail with computed figures. Caption the hero.

**Projects.** Already the strongest page — leave the filter behaviour alone, it works. Add
captions and a result-count that animates. Consider a compact list/index view toggle, since a
73-project portfolio benefits from a scannable index.

**Quality.** The most under-designed page. Set the five pillars as a proper ruled specification
table with sheet references. This page should feel most like the drawing-set concept.

**Careers.** Fine structurally. Give the JD panels paper-02 plates and ruled section heads.

**Contact.** Static styled map. Fill the dead column. Rebuild the form fields.

---

## THE LOOP

Work the passes in order. After each, update `AUDIT.md` with what you found and what you changed,
then re-run the harness. Do not declare done until every box is ticked.

Existing harness — use it, do not rebuild it:

```bash
npx next build && npx next start            # autoPort; note the port
BASE=http://127.0.0.1:<port> npx tsx scripts/shoot.ts            # full-page, both themes
BASE=http://127.0.0.1:<port> npx tsx scripts/shoot.ts --axe      # must stay at zero
BASE=http://127.0.0.1:<port> npx tsx scripts/shoot.ts --viewports
BASE=http://127.0.0.1:<port> npx tsx scripts/shoot.ts --crimson  # must stay under 5%
BASE=http://127.0.0.1:<port> npx tsx scripts/check-images.ts
```

**Pass A — Paper.** Layered palette in, light as default, dark demoted to opt-in plus
punctuation bands, hairlines on vellum, section rhythm alternating. Re-verify every contrast pair
and re-run axe. **Nothing else changes in this pass** — land the palette cleanly first.

**Pass B — Imagery.** Service heroes swapped to project photography. Portrait crops fixed. VB
card redesigned. Static map built. Captions on every image site-wide. Re-run `check-images.ts`.

**Pass C — Detail layer.** Sheet references, tick-marked rules, margin labels, index numerals
carried through, monospace data face, pull quotes, at-a-glance rails, capability sub-heads,
sector table, quality specification table.

**Pass D — Motion.** Masked image reveals, scroll-linked sheet marker, page transitions. Verify
every one of them is fully disabled under `prefers-reduced-motion`.

**Pass E — Regression.** axe still zero. Crimson still under 5%. No horizontal overflow at 360 /
390 / 768 / 1024 / 1280 / 1440 / 1920 / 2560. All 73 project slugs and 8 service slugs still
generate. Build clean, zero TypeScript errors. Lighthouse ≥95 across all four categories on
mobile for `/`, `/projects`, `/services/acoustics`, `/contact`; LCP < 2.0s; CLS < 0.02.

**Pass F — The 1% test.** Screenshot every route at 1440 and 390. Look at them honestly and ask:
*does this look like a firm that designs a national high court, or like a good template?* Name
the three weakest moments, fix them, repeat. Stop when you cannot name a fourth.

---

## GUARDRAILS — unchanged from the first build

- The old site is a **content source only**. Zero visual inspiration from it.
- The API contract is **frozen** — `/api/contact` takes `{name, email, organization, subject,
  message}` and returns the literal string `success`; `/api/apply` is multipart. The client's
  admin dashboard writes these shapes. Do not change them.
- Crimson ≤5% of any viewport. `--accent` for thin marks, `--accent-solid` for fills.
- Two text families plus a **data-only** monospace from the system stack. No new downloads.
- No emoji. No radius above 4px on cards. No coloured shadows. No gradient backgrounds.
- Every motion effect off under `prefers-reduced-motion`.
- Every fact traceable to the API or the legacy bundle. Invent no projects, numbers, awards,
  testimonials or certifications.
- All 73 projects stay present, asserted at build time.

## STILL OUTSTANDING FROM THE CLIENT

Carry these forward in `AUDIT.md` — several of the gaps above cannot be fully closed without them:

1. **A vector logo.** The only asset is 346×17px; the wordmark is currently reproduced as text.
2. **A portrait of Vamsidhar Babu Komatineni.** The only file is 70×90px.
3. **The fourth leader's name** — the current site describes them but names no one.
4. **Replacement service photography**, or written approval to keep using project imagery.
5. Source fixes for `Acosutics`, the leading space on `" Golden Triangle Project"`, and the
   Legislative Assembly category.

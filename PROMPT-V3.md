# INFOSIGHT — Reference Translation Prompt (run with `/loop`)

> Paste everything below the line into Claude Code, in `/Users/vejandlaanji/Desktop/infosight_india`.
> The site is built, audited and green. **This pass translates specific ideas from eight reference
> sites into buildable features.** It is not a redesign.

---

## WHERE THIS STARTS

Next.js 15 + TypeScript + Tailwind 4. 93 static pages, 73 projects and 8 disciplines harvested
from the live API into `content/`, 103 local images, self-hosted subset fonts. Passes A–F are
complete: warm-paper identity, project photography replacing stock, the drawing-set detail layer,
three motion effects, and a full regression. `AUDIT.md` is the record — read it before starting.

Current gates, all green and **non-negotiable**: axe zero across 10 routes × 2 themes, every token
pair clears AA, crimson 0.01–0.39% against a 5% budget, no horizontal overflow 360→2560, CLS
0.000, build clean at 93 pages.

`REFERENCES.md` holds the research behind everything below. Read it too.

### Build and serve rules — follow exactly, these were learned the hard way

```bash
npm run build:audit          # NEXT_DIST_DIR=.next-audit — NEVER plain `next build`
npm run start:audit          # port 4399
lsof -ti tcp:4399 | xargs -r kill -9    # pkill -f "next start" does NOT match it
```

Building into `.next` while `next dev` serves the preview corrupts the dev module graph and blanks
every page. Killing the audit server by name silently leaves a stale instance serving a build
whose CSS hash no longer exists — every page renders unstyled and it looks like a CSS bug.

Verification harness, all take `BASE=http://127.0.0.1:4399`:

| Script | Checks |
| --- | --- |
| `scripts/shoot.ts --axe` | axe-core, 10 routes × 2 themes |
| `scripts/shoot.ts --viewports` | horizontal overflow, 8 breakpoints |
| `scripts/shoot.ts --crimson` | accent pixel coverage |
| `scripts/check-contrast.ts` | every token pair against AA (no server needed) |
| `scripts/check-motion.ts` | effects inert under reduce, present without it |
| `scripts/check-images.ts` | every image decodes locally, no hotlinks |
| `scripts/check-lighthouse.mjs` | **plain node, not tsx** — tsx's loader breaks Lighthouse |
| `scripts/quickshot.ts` | light-theme full-page captures for review |

---

## THE HARD RULE FOR THIS PASS

Several reference sites do things Infosight **cannot currently do, because the data does not
exist**. The API stores exactly this per project: `name`, `category`, `country`,
`scope_of_work`, `description`, `image`.

There is no completion year, no client name, no contract value, no team, no floor area, no
certification. Across all 73 records the only scope tokens that exist are Security (57), AV (49),
Acoustics (44), IT (42), SRA (15), IBMS (3), ICT (3) — **no project records Sustainability or
Project Management at all.**

> **Invent nothing.** No completion dates, no client names, no awards, no testimonials, no
> "delivered on time and under budget", no sector claims the scope data does not support. If a
> reference site's idea needs a field Infosight does not have, either derive it honestly from what
> exists or **leave it out and add it to the client-asks list in `AUDIT.md`**. A page that is
> shorter and true beats a page that is richer and fabricated.

This already caught one real bug in Pass B: `relatedProjects()` was showing six unrelated projects
under "Sustainability in practice". Do not reintroduce that class of claim.

---

## PASS G — The index (Heatherwick, MKA)

*73 projects is too many to browse only as pictures. This is the highest-value item on the list.*

Rebuild `/projects` around `src/components/projects/ProjectsExplorer.tsx`:

1. **Grid ⇄ List toggle.** Grid is the current masonry-ish editorial layout. List is a ruled
   `.spec-table` — project, sector, location, scope — one row per project, all 73 scannable
   without a single image load. This is the drawing-set concept doing real work: an index sheet.
   Persist the choice in `localStorage`; default to grid.
2. **Search.** A single input filtering across `name`, `country`, `category` and `scope_of_work`.
   Debounce ~120ms. Announce the result count via the existing `aria-live` region. No fuzzy
   matching library — a normalised `includes()` over 73 records is instant and predictable.
3. **URL-synced state.** Filters, search and view mode go into the query string
   (`?sector=…&region=…&scope=…&q=…&view=list`) with `router.replace` and `scroll: false`, so a
   filtered index is linkable and survives a back button. Read them on mount.
4. **Keep the index minimal.** Heatherwick shows name + `City, Country` and nothing else in grid
   view. The current cards also carry scope chips — keep them, they are the one piece of
   metadata a technical buyer scans for, but do not add more.
5. **Empty state** must name what to clear, and offer a one-click reset.

**Do not** touch the filter counts or the FLIP layout animation — both work and are verified.

---

## PASS H — Sector surfaces and the capability matrix (Arup, sbp)

*Arup's insight: a hotel developer and an acoustician are different buyers and need different
doors. sbp's: typology is credibility.*

1. **`/sectors/[slug]` — six new routes**, generated from the existing categories: Hospitality
   (38), Residential (15), Corporate & Government (7), Recreational (6), Mixed Use (6),
   Educational & House of Worship (1). Each page: a project photograph from that sector with a
   credit, the sector name, the honest project count, which disciplines Infosight has actually
   delivered in that sector (computed from `scopeTags`), and the filtered project grid.
   Everything derivable — no new content required.
2. **Add Sectors to the primary navigation**, beside Services. This is the dual-door structure.
   Keep the mega-menu pattern already built for Services.
3. **The capability matrix.** A single ruled table — **disciplines × sectors**, cells holding real
   project counts, on `/services` or `/about`. Infosight has both dimensions for all 73 records,
   so this is fully data-true and is the most distinctive thing available: it shows the shape of
   the practice at a glance in a way no competitor site does.
   - Cells with zero must render as an em dash, never a `0`.
   - The Sustainability and Project Management rows will be **entirely empty** — that is the
     truth. Either omit those two rows with a footnote explaining the scope data does not record
     them, or show them empty and say so. Do not fake them.
   - Wrap in `.scroll-x` — it will be wide.
4. **Region grouping.** The region filter is currently 11 flat countries. Group them: **GCC**
   (UAE, Saudi Arabia, Oman, Kuwait, Qatar, Bahrain), **India**, **Africa** (Egypt, Ghana,
   Tanzania), **Iraq**. Keep individual countries selectable underneath. This is LERA's dual
   indexing done properly.

---

## PASS I — Project pages (HDR)

*HDR's template is photography + narrative + schedule + credits. Infosight has the first two.
Build everything derivable and be explicit about the rest.*

On `/projects/[slug]`, add only what the data supports:

- **A discipline rail** linking each scope tag to its service page — turns every project into
  eight doors back into the practice.
- **Sector context**: "one of 38 hospitality projects" linking to the new sector surface.
- **Regional peers**: other projects in the same country.
- **A scope breakdown** naming what each discipline meant on this project, drawn from the
  discipline's own capability list — clearly framed as *what this discipline covers*, never as a
  claim about this specific job.
- Improve the description typography: the API stores one long paragraph, so apply the same
  lead-then-step-down treatment already used on service pages.

**Then write the blocked list into `AUDIT.md`**: completion year, client, building type, floor
area, project value, team credits. Note that HDR-grade project pages need these six fields, that
they would be the single biggest upgrade available, and that they must come from the client's
dashboard rather than be invented here.

---

## PASS J — One practice, one voice (Buro Happold, Thornton Tomasetti)

1. **The connective argument.** Eight disciplines currently risk reading as eight businesses. Add
   one section — home or about — that makes the integration argument explicitly, built from
   copy that already exists in `content/site.ts` (`teamCapability` already says "integrated ELV
   systems"). Support it with a real figure: the number of projects where Infosight delivered
   **three or more** disciplines on the same job. Compute it; do not estimate it.
2. **Depth for Acoustics.** It carries 44 projects, the most of any discipline with a genuine
   specialism story. Give `/services/acoustics` more than parity: the sector spread of those 44,
   the countries, the capability groups already built, and a wider project rail. Do not invent
   case studies — use the records that exist.
3. **Restraint check** (sbp/LERA). Re-read every heading and lead on the site. Anything that reads
   as marketing rather than description gets cut or made factual. LERA is the benchmark: *"the
   work authenticates itself."*

---

## PASS K — Regression and the 1% test

Every gate from A–F must still pass, plus the new routes:

- axe zero across **all** routes including the six new sector pages, both themes.
- `check-contrast.ts` all pairs, `check-motion.ts` both directions.
- Crimson under 5%. The capability matrix is the main risk — a table of crimson numerals will
  blow the budget. Use `--text-primary` for cell values and reserve the accent for the header rule.
- No horizontal overflow 360→2560. **The matrix and the list view are the two likeliest
  offenders** — both must scroll inside `.scroll-x`, never the page body.
- `generateStaticParams` covers 73 projects + 8 services + 6 sectors. Build clean, zero TS errors.
- Lighthouse: A/BP/SEO ≥95 and CLS <0.02 must hold. Performance is currently 87–95; **do not
  regress it**. List view should *help* — it renders no images at all.
- LCP <2.0s is a known miss under Lighthouse's simulated 1.6 Mbps mobile profile, documented in
  `AUDIT.md`. Do not degrade imagery chasing it; that was tested at q=50 and moved LCP 0.05s,
  inside variance.

**Then the 1% test.** Screenshot every route at 1440 and 390. Name the three weakest moments, fix
them, repeat until you cannot name a fourth. Note that `quickshot.ts` deliberately keeps a
realistic viewport — do not "fix" it by growing the viewport to the document height, which
inflates every `svh` hero and makes the review meaningless.

---

## GUARDRAILS — unchanged

- The old site is a **content source only**. Zero visual inspiration from it.
- **API contract frozen.** `/api/contact` takes `{name, email, organization, subject, message}`
  and returns the literal string `success`. `/api/apply` is multipart. The client's admin
  dashboard writes these shapes.
- Crimson ≤5%. `--accent` for thin marks and small text, `--accent-solid` for fills.
- Two text families plus the data-only system monospace. No new downloads.
- No emoji, no radius above 4px on cards, no coloured shadows, no gradient backgrounds.
- Every motion effect off under `prefers-reduced-motion`.
- Element resets stay inside `@layer base` — unlayered CSS beats layered CSS regardless of
  specificity and will silently kill every Tailwind margin utility.
- New `<Link>`s in repeated lists get `prefetch={false}`; route prefetching was flooding the
  critical path and cost 7 Lighthouse points on the home page alone.
- All 73 projects stay present, asserted at build time.
- **Invent no facts.** See the hard rule above.

Update `AUDIT.md` after each pass — what you found, what you changed, what you deliberately did
not do and why.

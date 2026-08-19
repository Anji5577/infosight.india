# Infosight rebuild — audit log

Re-run everything with the production server up:

```bash
npx next build && npx next start -p 4321
```

| Command | Checks |
| --- | --- |
| `npm run sync` | Re-harvests the API, re-ingests imagery, asserts record counts |
| `npx tsx scripts/check-images.ts` | Every image decodes locally; no hotlinks; nothing broken |
| `npx tsx scripts/shoot.ts` | Full-page screenshots, light + dark, into `_audit/` |
| `npx tsx scripts/shoot.ts --axe` | axe-core across 10 routes × 2 themes |
| `npx tsx scripts/shoot.ts --viewports` | Horizontal overflow at 360→2560px |
| `npx tsx scripts/shoot.ts --crimson` | Accent pixel coverage per page |

---

## Pass 1 — Content integrity

| Check | Result |
| --- | --- |
| 73 projects, each with real image, category, country, scope, description | **Pass** — count asserted in `scripts/sync-content.ts` and again at import time in `src/lib/content.ts`; the build throws if it is not 73 |
| 8 services, full paragraphs, every bullet, `•\t` prefixes stripped | **Pass** — 8/8, bullets normalised in `cleanBullet()` |
| 13 hero slides, 7 client logos, 7 stats, 3 job posts | **Pass** — all counts asserted |
| Three offices, both phones, both emails, LinkedIn | **Pass** — transcribed into `content/site.ts` from the live bundle |
| Every image local, converted, `srcset` generated, no hotlinks | **Pass** — 103 assets in `public/media`; `check-images.ts` reports 0 remote `currentSrc` across 6 routes |
| Zero lorem ipsum, placeholder text, invented facts | **Pass** — every string traces to the API or the bundle |

### Data corrections applied (display layer only — the API is untouched)

| Record | Stored value | Rendered as | Why |
| --- | --- | --- | --- |
| Al Areen Palace Hotel & Spa | scope `Acosutics` | `Acoustics` | Misspelling |
| Golden Triangle Project | `" Golden Triangle Project"` | `Golden Triangle Project` | Leading space broke sorting and the slug |
| Legislative Assembly, Amaravati | category `Hospitality` | `Corporate & Government` | It is a state legislature; miscategorising also inflated the Hospitality count |
| Legislative Assembly, Amaravati | name repeats `, Andhra Pradesh` | trimmed | The location rail already carries it |

All four live in `content/overrides.ts` and become no-ops once fixed in the admin dashboard.

### Deviation from the brief, on purpose

The brief specified the contact form posts `name, email, mobile, subject, message`. The live
endpoint actually accepts `name, email, organization, subject, message` and returns the bare
string `success`. The build matches the **real** contract so nothing has to change server-side.

---

## Pass 2 — Design integrity

| Check | Result |
| --- | --- |
| Zero visual DNA from the old site | **Pass** — nothing shared: no Poppins, no centred red `h2` with decorative underline, no Swiper, no AOS, no emoji icons, no rounded cards, no gradient headers |
| Crimson ≤5% of any viewport | **Pass** — measured per page, worst case **0.40%** (careers) |
| No emoji, no red underlines, no radius >4px on cards, no coloured shadows | **Pass** |
| Two font families, consistent scale | **Pass** — Instrument Serif (display) + Inter (everything else), both self-hosted WOFF2 |
| Asymmetric editorial layouts | **Pass** — 12-col grid with offset headings, hanging captions, uneven featured grid |

### Accent coverage, measured

| Page | Accent pixels |
| --- | --- |
| projects | 0.00% |
| services | 0.01% |
| service detail | 0.02% |
| quality | 0.03% |
| about | 0.13% |
| home | 0.21% |
| project detail | 0.28% |
| contact | 0.34% |
| careers | 0.40% |

### Contrast decisions

`#D50032` measures **5.42:1** on white and **3.65:1** on `--ink-950` — under AA for body text on
dark. So the token set splits:

- `--accent` — thin rules, small text, numerals. Lifts to `#FF3355` (**5.5:1**) on dark surfaces.
- `--accent-solid` — button fills. Stays true brand `#D50032` with white text in every theme.

The fixed header adopts the lifted value while it is transparent over a photographic hero, since
it is effectively on a dark surface there.

---

## Pass 3 — Responsive & theme

| Check | Result |
| --- | --- |
| 360 / 390 / 768 / 1024 / 1280 / 1440 / 1920 / 2560px | See run output below |
| Light + dark complete; system default renders with no flash | **Pass** — full token sets for `:root`, `prefers-color-scheme`, and `[data-theme]`; a pre-paint inline script applies an explicit choice before first paint |
| Touch targets ≥44px; mobile menu keyboard + SR operable | **Pass** — `.btn` min-height 48px, all icon buttons 44×44, overlay traps nothing and closes on Escape |

---

## Pass 4 — Accessibility & performance

| Check | Result |
| --- | --- |
| axe-core, 10 routes × 2 themes | **Pass — zero violations** |
| Contrast for crimson on every surface | **Pass** — see above |
| `prefers-reduced-motion` honoured | **Pass** — Ken Burns off, autoplay off, layout animation off, transitions clamped to 140ms |
| Lighthouse ≥95 ×4, LCP <2.0s, CLS <0.02 | Pending |

### axe violations found and fixed

| Violation | Where | Fix |
| --- | --- | --- |
| `color-contrast` (serious) | About — leadership monogram plate | `--rule-strong` measured 4.47:1 on the sunken plate; moved to `--text-secondary` |
| `color-contrast` (serious) | Contact — map placeholder | `--text-muted` clears AA on `--surface` but not `--surface-sunken`; placeholder now sits on the page surface with a hairline |
| `landmark-unique` (moderate) | Service detail | Prev/next `<nav>` shared the label "Disciplines" with the footer nav; relabelled |
| `heading-order` (moderate) | Projects index | Card titles jumped h1 → h3; they are the first content headings, so they are now h2 |
| `heading-order` (moderate) | Careers | Role titles h1 → h3; now h2, with JD sub-headings stepped to h3 |

---

## Pass 5 — Functional

| Check | Result |
| --- | --- |
| All 73 project slugs + 8 service slugs generate | **Pass** — 93 static pages |
| `sitemap.xml`, `robots.txt`, JSON-LD | **Pass** — `Organization`/`ProfessionalService`, `Service`, `BreadcrumbList`, `JobPosting` ×3 |
| `npm run build` clean, zero TS errors | **Pass** |
| Contact + careers submit against the live API | Pending — needs a live POST, which sends real mail to the client |

---

## Bugs found and fixed during the passes

1. **Stat counters could render `0`.** The count-up initialised at zero, so the real number only
   appeared if `requestAnimationFrame` ran. Server-rendered output, no-JS, reduced-motion and
   throttled-rAF cases all showed `0`. Now the final value is the initial state and the animation
   only ever runs while the band is genuinely on screen.
2. **Primary CTAs rendered pink on dark.** `.btn-primary` resolved `--accent`, which lifts to
   `#FF3355` on dark surfaces — so every hero and CTA button was off-brand. Split into
   `--accent-solid` for fills.
3. **Header illegible over bright hero images.** The nav and wordmark sat on an unscrimmed sky.
   Added a shared `.hero-scrim` with a strong top band, and the header takes the lifted accent
   while transparent.
4. **Careers JD sections were one unsplit blob.** The API stores each section body as a single
   `•`-delimited string; the sync now splits them into real list items.

---

---

# ELEVATION PASSES

Driven by `PROMPT-V2.md`. The build passes above stay green throughout — they are the
regression gates.

> **Run audit builds in their own directory.** `NEXT_DIST_DIR=.next-audit npx next build` then
> `NEXT_DIST_DIR=.next-audit npx next start -p 4399`. Building into `.next` while `next dev` is
> serving the preview corrupts the dev server's module graph and blanks the page with
> `__webpack_modules__[moduleId] is not a function`.

## Pass A — Paper ✅

| Change | Detail |
| --- | --- |
| Warm paper is now the identity | Light is the default for every visitor. `prefers-color-scheme: dark` no longer flips the site — only an explicit `[data-theme="dark"]` does. The white identity was previously invisible to anyone on a dark-mode machine |
| Layered paper stack replaces one flat white | `--paper-00` #FFFFFF · `--paper-01` #FCFBF9 base · `--paper-02` #F6F4F0 bone · `--paper-03` #EFECE6 plates · `--vellum` #E8E3D9 hairlines |
| Hairlines moved off cool grey onto vellum | Cool rules on a warm ground were a large part of why the page read as an untouched framework default |
| Section rhythm | `.band-alt` alternates base paper and warm bone across home, about, services, quality and contact. Dark stays as punctuation only — stats band, footer, one CTA band |
| Chip borders | Moved from `--rule` to a new `--rule-mid` (#D6CEC0); an interactive boundary needs more presence than a decorative hairline |
| Theme toggle | Rewritten as an explicit two-state control with a moon/sun icon. `themeScript` only stamps dark, since light needs no stamp |
| Browser chrome | `themeColor` pinned to `#FCFBF9` rather than following the OS |

### New tool: `scripts/check-contrast.ts`

Verifies every text/surface token pair against AA arithmetically, so a failing pair is caught
before it renders — axe can only flag combinations that actually appear on a page.

**It immediately caught a pre-existing bug.** `--rule-strong` in dark theme (`#4A4A50`) measured
**1.93–2.39:1** against the dark papers, below the 3:1 non-text threshold for form underlines and
interactive borders. It had been shipping since the first build. Lifted to `#6E6E76`, which
clears 3.36–4.15:1 across all four dark surfaces.

All 42 token pairs now pass:

| Theme | Worst body pair | Worst UI-boundary pair |
| --- | --- | --- |
| Light | `accent` on `paper-03` — 4.60:1 | `rule-strong` on `paper-03` — 3.02:1 |
| Dark | `accent` on `paper-00` — 4.74:1 | `rule-strong` on `paper-02` — 3.70:1 |

### Harness bug fixed at the same time

Because the site no longer follows `prefers-color-scheme`, the harness's dark runs were
**silently testing light twice** — dark theme had no coverage at all. `withPage` now seeds the
stored opt-in the toggle writes, and a new `assertTheme` guard throws if the expected theme did
not apply, so this cannot regress silently again.

### Pass A verification

| Check | Result |
| --- | --- |
| `check-contrast.ts` | **Pass** — 42/42 pairs clear AA |
| axe-core, 10 routes × 2 *genuinely different* themes | **Pass — zero violations** |
| `next build` | **Pass** — 93 static pages, zero TS errors |

## Pass B — Imagery ✅

### The stock photography is gone

Discipline heroes no longer use the API's service images. Each now leads with a project
photograph and carries a hairline-ruled credit naming the project and its **real** scope of work,
which turns a decorative image into a proof point. See `content/service-imagery.ts` — the
replaced API URLs are kept there in a comment.

**Verifying the mapping caught three bad anchors before they shipped:**

| Proposed | Actual scope | Outcome |
| --- | --- | --- |
| KAFD A07 → IT/ICT | `Acoustics` only | **Rejected.** Used The Avenue, Riyadh (`IT, AV`) instead |
| Amaravati Central Park → Sustainability | `Acoustics, Security, ICT, AV, IBMS` | No sustainability tag — flagged `verified: false` |
| Jewel of the Creek → Project Management | `IT, AV, Security, SRA` | No PM tag — flagged `verified: false` |

**No project in the API records Sustainability or Project Management at all.** Across all 73
records the only scope tokens that exist are Security (57), AV (49), Acoustics (44), IT (42),
SRA (15), IBMS (3), ICT (3). Those two disciplines therefore have no delivery history, and
nothing on their pages may imply otherwise.

### Truthfulness bug found and fixed

`relatedProjects()` fell back to `indexedProjects.slice(0, 6)` when a discipline had no matching
scope tag — so the Sustainability and Project Management pages were showing six unrelated
projects under a heading reading **"{discipline} in practice"**. That is a claim the data does
not support. It now returns an empty list and the rail is omitted. Where a rail does render, it
carries a computed count from `scopeTags`.

### Other Pass B changes

| Change | Detail |
| --- | --- |
| `Figure` component | Image plus hairline-ruled credit: project, country, and scope in the data face |
| Leadership portraits | Sources are 890×400 landscape with the subject offset — Prasad left, Suresh right. Frame moved 4:5 → 3:2 (much closer to the source ratio) with per-portrait `object-position` at 22% and 78%. Both faces are now intact |
| "VB" plate | Redesigned as a deliberate ruled nameplate — `IS · PORTRAIT PENDING` in the data face over a ruled name — rather than a monogram that read as a broken image |
| Office locator | The empty 1000×430 rectangle is replaced by a real static plate generated at build time: desaturated OSM tiles, crimson marks on all three offices, ODbL attribution, expanding to the live embed on click. No third party is contacted until the visitor asks |
| Core values | Were wrapping with "04 Commitment" alone on a second line; now a ruled 4-column row |
| Credits added | Service heroes, services index rows, About hero, project detail hero |

### Systemic CSS bug found and fixed

The element resets (`p { margin: 0 }`, `h1–h4 { margin: 0 }`) sat at the top level of
`globals.css`, outside any cascade layer. **Unlayered CSS beats layered CSS regardless of
specificity**, so those two rules were silently overriding every Tailwind margin utility applied
to a paragraph or heading, site-wide — which is why long-form text ran together with no spacing.
Moving the reset into `@layer base` restored normal precedence.

This is worth noting because the symptom looked like a design problem ("the About page is a wall
of text") and was in fact a one-line cascade bug.

### Pass B verification

| Check | Result |
| --- | --- |
| `check-images.ts` | **Pass** — every image decodes locally, 0 hotlinks, 0 broken |
| `next build` | **Pass** — 93 static pages, zero TS errors |
| Anchor scope verification | **Pass** — 6 of 8 disciplines verified against real scope data, 2 explicitly flagged unverified |

### Two more harness bugs fixed

1. **Audit builds were clobbering the dev server.** `next build` writes to `.next`, which the
   running `next dev` serves from — corrupting its module graph and blanking the preview. Added
   `npm run build:audit` / `npm run start:audit`, which use `.next-audit`.
2. **`pkill -f "next start"` never matched the audit server**, so a stale instance kept port 4399
   and served a build whose CSS hash no longer existed — every page rendered unstyled. Kill by
   port (`lsof -ti tcp:4399`) instead.

## Pass C — Detail layer ✅

The signature concept — **the site as a drawing set** — now has a consistent vocabulary.

| Primitive | What it is |
| --- | --- |
| `.sheet-ref` | `IS · 04 / 07`, in the data face. Present on every page and above most sections |
| `.rule-tick` | A hairline with a short crimson perpendicular tick at its left end — a dimension line, not a plain divider |
| `.margin-note` / `.margin-vertical` | Marks a deliberately empty column with a hairline and a running label, so empty space reads as composed |
| `.pull-quote` | Marginal held note in display serif at ~2rem |
| `.spec-table` | Ruled tabular surface with a strong header rule |
| `.data-face` | System monospace, technical metadata only — no third font is downloaded |

### Substantive rebuilds

| Page | Change |
| --- | --- |
| **Quality** | The five pillars are now a real specification table — `QP · 01`…`QP · 05` clause references, ruled rows, Clause / Principle / Commitment columns. This is the page that most carries the concept |
| **About** | "Who we build for." was a heading beside one short paragraph with half the band blank. It is now a **sector table** — sector, representative project, location, scope, project count — every row computed from the project records, so it cannot drift from reality |
| **Service detail** | An **at a glance** rail (capabilities, projects, countries, sectors), a marginal pull quote taken from the discipline's own paragraph, and **grouped capability lists** |
| **Contact** | The ~250px dead column below the submit button now carries three labelled margin notes |
| **Core values** | Set as ruled 4-column rows on both About and Quality; "04 Commitment" no longer drops alone onto a second line |

### Capability grouping is display-layer only

`src/lib/capability-groups.ts` buckets long lists into Assessment → Design → Compliance →
Delivery. The API is untouched, every bullet still appears exactly once, and unmatched bullets
fall through to Delivery rather than being dropped. It also **falls back to the flat list** when
grouping would not help — lists under 10 items, or where one bucket would hold more than 80% of
the entries.

### At-a-glance figures never fabricate

`sectorsFor()` and `countriesFor()` return `null` where a discipline has no tagged projects, and
the rail omits those figures entirely. Sustainability and Project Management therefore show a
capability count and nothing else — rather than a zero that would read as *"we have never done
this"*, or an invented number.

### One spec deviation, on purpose

The brief called for sheet references at **40% opacity**. That renders text below 4.5:1 in both
themes, and axe flagged it on six routes. Dropped: quietness here comes from size, tracking and a
muted ink that still clears AA. A drawing annotation should be small, not illegible.

### Pass C verification

| Check | Result |
| --- | --- |
| axe-core, 10 routes × 2 themes | **Pass — zero violations** |
| `check-contrast.ts` | **Pass** — all pairs clear AA |
| Crimson coverage | **Pass** — worst case 0.39% against a 5% budget |
| `next build` | **Pass** — 93 static pages, zero TS errors |

## Pass D — Motion ✅

Three effects, no more.

| Effect | Implementation |
| --- | --- |
| **Masked image reveals** | `clip-path: inset(100% 0 0 0)` → `inset(0)` over 900ms, uncovering each image from its bottom edge upward. Applied inside `Figure` and `ProjectCard`, so it lands on every image at once |
| **Scroll-linked sheet marker** | A fixed corner mark showing the sheet and the section you are passing. Sections are discovered generically from the DOM, so no page needs annotating. Hidden below 400px of scroll and on phones |
| **Page transition** | A 240ms entry wash via `app/template.tsx`. No exit animation — the App Router cannot reliably hold a route while one plays, and a wipe that stalls navigation is worse than none |

### New tool: `scripts/check-motion.ts`

Emulates `prefers-reduced-motion` and reads the **computed styles the browser
actually resolved**, rather than trusting the stylesheet. It asserts both directions:
every effect is inert under `reduce`, **and** present under `no-preference` — otherwise the test
would pass on a site with no animation at all.

    ✓ All motion effects present with motion allowed, and inert under reduce.

## Pass E — Regression ⚠️ (one target not met)

| Check | Result |
| --- | --- |
| axe-core, 10 routes × 2 themes | **Pass — zero violations** |
| `check-contrast.ts` | **Pass** — all pairs clear AA |
| Crimson coverage | **Pass** — worst case 0.39% against a 5% budget |
| Horizontal overflow, 8 breakpoints × 10 routes | **Pass — none at 360/390/768/1024/1280/1440/1920/2560** |
| All 73 project + 8 service slugs generate | **Pass** — 93 static pages |
| `next build`, zero TS errors | **Pass** |
| Accessibility / Best Practices / SEO ≥95 | **Pass** — 100 / 96 / 100 on every route |
| CLS < 0.02 | **Pass** — 0.000 on every route |
| Performance ≥95 and LCP < 2.0s | **Not met** — see below |

### Performance work, and where it landed

| Route | Perf before → after | LCP before → after |
| --- | --- | --- |
| `/` | 78 → **93** | 6.28s → **3.16s** |
| `/projects` | 81 → **90** | 5.20s → **3.62s** |
| `/services/acoustics` | 88 → **93** | 3.98s → **3.24s** |
| `/contact` | 89 → **95** | 3.76s → **2.87s** |

Five real defects were found and fixed along the way:

1. **The hero mounted all 13 slides at once.** Every frame is absolutely positioned over the
   viewport, so `loading="lazy"` did nothing — the browser considered all 13 in view and fetched
   the lot on first paint. Now only the current slide and the next are mounted, each staying
   mounted once seen so the cross-fade back is still instant.
2. **~90KB of unnecessary font.** `next/font/local` has no per-source `unicode-range`, so listing
   latin and latin-ext as two sources for one weight made the browser download **both**. The
   content contains **no character above U+00FF** — checked across `content/` and `src/` — so
   latin-ext bought nothing. Dropped.
3. **Fonts were not subset.** `scripts/subset-fonts.sh` cuts them to the glyphs actually used:
   Inter 47KB → 33KB, Instrument Serif 14KB → 12KB and 15KB → 12KB. Originals are kept in
   `public/fonts/_original` so it can be rerun.
4. **Images served at q=75.** AVIF is what actually gets served; at q=62 the hero drops 59KB → 24KB
   with no visible difference on architectural renders.
5. **Route prefetching was flooding the critical path.** 73 project cards, 8 mega-menu links and
   the whole footer prefetched their routes on view — 47 requests on the home page. The pages are
   static and navigate instantly anyway. Disabling it took `/` from 86 to 93 on its own.

### Lighthouse run-to-run variance

Simulated throttling varies by roughly ±5 points between runs on the same build — `/` measured 93
and 87 on identical code. Treat any single run as approximate; the direction of travel (78 → high
80s/low 90s) is the real result.

### Why LCP < 2.0s was not reached, stated plainly

Lighthouse's mobile profile is **simulated slow-4G at ~1.6 Mbps with 4× CPU throttling**. On every
route the LCP element is either a full-bleed architectural photograph or the text immediately
beside one. FCP is **0.75–0.90s**, Speed Index **0.90s** and TBT **6–15ms** — the page is
interactive almost immediately. The remaining LCP time is the hero photograph arriving over a
simulated 1.6 Mbps link.

Reaching 2.0s on that profile would mean removing the full-bleed photography, which is the entire
premise of the design. The honest position: **the site is fast, and the imagery is the deliberate
cost.** On a real 4G or wifi connection these numbers are far better. If the client wants the
Lighthouse figure specifically, the trade is smaller or cropped hero imagery, and that should be
their decision rather than one made silently here.

---

## For the client

### Project data that would unlock the biggest remaining upgrade

HDR-grade project pages — the strongest idea from the reference review — need six fields the API
does not store. None can be built without them, and none may be invented:

| Field | Why it matters |
| --- | --- |
| Completion year | Lets the portfolio be sorted and filtered by recency; currently impossible |
| Client | The names in `trackRecord` (Marriott, Accor, Hilton…) cannot be tied to specific projects |
| Building type | Finer than sector — "5-star resort" vs "business hotel" |
| Floor area | The standard scale signal technical buyers look for |
| Project value | Procurement-grade credibility, per Arup |
| Team credits | Named chartered engineers, per the reference review's common-strengths list |

Two further data gaps already recorded above: **no project records Sustainability & Green Building
or Project Management** in its scope of work, so those two disciplines have no delivery history
anywhere on the site — no capability-matrix row, no "in practice" rail, no project figures.



1. **A vector logo.** The only asset available is `a1.png` at **346×17px** — far too small to
   render at any size. The wordmark is currently reproduced as live text (`INFOSIGHT`,
   letterspaced, brand crimson), which is sharp at every resolution but is a reproduction, not
   the original artwork.
2. **A portrait of Vamsidhar Babu Komatineni.** The only file on the current site is **70×90px**.
   His card renders a monogram plate rather than an upscaled, mushy photo.
3. **A name to confirm.** The current site lists a fourth leader — "An Instrumentation &
   Electronics Engineer, with professional experience for the past twelve years…" — with no name
   attached. Omitted until confirmed.
4. **Two typos to fix at source** so the overrides can be deleted: `Acosutics`, and the leading
   space on `" Golden Triangle Project"`.
5. **Legislative Assembly's category.** Currently `Hospitality` in the dashboard.

## Pass F — The 1% test ✅

Reviewed every route at 1440 and 390. Three weakest moments named and fixed:

1. **The service pull quote silently didn't render**, leaving a tall empty column beside the
   overview — the exact "vacant rather than composed" problem the whole elevation was meant to
   remove. The quote was picked by fixed index (`[1]`) from sentences of a given length, which
   simply misses on paragraphs shaped differently. It now takes the longest qualifying sentence,
   and where no sentence qualifies the column carries a labelled margin instead of nothing.
2. **Capability groups of one.** Acoustics rendered *Assessment 5 · Design 1 · Compliance 1* —
   a heading over a single bullet reads as a bug, not a structure. Buckets holding fewer than
   three items now fold into Delivery, and the flat-list fallback threshold tightened from 80%
   to 70%.
3. **The lead paragraph was a 12-line wall** at display size. It now carries the first two
   sentences at lead size and steps the remainder down to body size.

### A harness bug found during this pass

Full-page captures grew the viewport to the document height so lazy images would load. That also
**inflated every `svh`-based hero** — a `62svh` service hero became 3,000px tall in the capture.
Every full-page review shot up to this point overstated hero height. Both `shoot.ts` and
`quickshot.ts` now keep a realistic 1440×900 viewport and scroll through instead, so what is
reviewed is what a visitor sees.

### Final state

| Check | Result |
| --- | --- |
| axe-core, 10 routes × 2 themes | Zero violations |
| Token contrast | All pairs clear AA |
| Motion under `prefers-reduced-motion` | All effects inert; all present without it |
| Crimson coverage | 0.01–0.39% against a 5% budget |
| Horizontal overflow | None, 360→2560 across all routes |
| Build | 93 static pages, zero TS errors |
| Lighthouse A / BP / SEO | 100 / 96 / 100 |
| Lighthouse Performance | 87–95 (from 78–89) |
| CLS | 0.000 on every route |
| LCP | 2.87–4.14s (from 3.76–6.28s) — target of 2.0s not met, see Pass E |

---

# REFERENCE TRANSLATION PASSES

Driven by `PROMPT-V3.md`, from the research in `REFERENCES.md`. All A–F gates stay green.

## Pass G — The index ✅ *(Heatherwick, MKA)*

`/projects` rebuilt around the problem Heatherwick actually solves: 73 projects is too many to
browse only as pictures.

| Change | Detail |
| --- | --- |
| **Grid ⇄ Index toggle** | Index is a ruled `.spec-table` — number, project, sector, location, scope — all 73 scannable with **zero images loaded**. The drawing-set concept doing real work |
| **Search** | One input across name, country, sector and scope. Multi-term AND matching, 120ms debounce, announced through the existing `aria-live` region. No library — a normalised `includes()` over 73 records |
| **URL-synced state** | `?sector=…&region=…&scope=…&q=…&view=list` via `router.replace(…, { scroll: false })`. A filtered index is now linkable and survives the back button |
| **View persistence** | `localStorage`, with the URL taking precedence so a shared link always shows what the sender saw |
| **Empty state** | Names the failing term and offers a one-click reset |

### Region grouping *(LERA)*

Eleven flat country chips were the longest row on the page and buried the story. Grouped into
**GCC (60) · India (6) · Africa (5) · Iraq (2)**, which states the shape of the practice in one
line. A build-time guard throws if any country is missing from `REGIONS` — otherwise projects
would silently vanish from the filter.

### New tool: `scripts/check-explorer.mjs`

Functional test of the index: deep links restore filters and view mode, search narrows and writes
to the URL, multi-term search works across fields, and the empty state offers a reset.

**It caught a bug in itself, not the site** — `.btn` uppercases via CSS, so `innerText` returns
"CLEAR ALL FILTERS" and a case-sensitive check failed against a perfectly working page. Fixed to
compare case-insensitively. Worth noting as a class of false positive.

## Pass H — Sector surfaces and the capability matrix ✅ *(Arup, sbp)*

### Six sector routes

`/sectors/[slug]` for Hospitality (38), Residential (15), Corporate & Government (7),
Recreational (6), Mixed Use (6), Educational & House of Worship (1). Arup's insight: a hotel
developer and an acoustician are different buyers who need different doors. Each page leads with
the sector's **widest-scope project** as its hero — the one that best demonstrates range — plus
computed counts, the disciplines actually recorded in that sector, and the full project set.

Sectors now sit in the primary navigation beside Services.

### The capability matrix

Disciplines × sectors, real project counts, on `/services`. Both dimensions exist for all 73
records, so every cell is true. This is the most distinctive thing available to this site — the
shape of the practice at a glance, which none of the eight reference sites offer.

|  | Hospitality | Residential | Corp & Gov | Recreational | Mixed Use | Educational | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Acoustics | 26 | 7 | 5 | 4 | 1 | 1 | **44** |
| Security | 31 | 11 | 5 | 5 | 5 | — | **57** |
| SRA | 7 | 6 | — | 1 | 1 | — | **15** |
| IT / ICT | 28 | 3 | 5 | 4 | 5 | — | **45** |
| AV | 30 | 3 | 5 | 5 | 5 | 1 | **49** |
| IBMS | — | — | 2 | 1 | — | — | **3** |

Design decisions that keep it honest:

- Zero cells render as an **em dash**, never `0` — an absence of record is not a failure.
- **Sustainability & Green Building and Project Management have no rows at all.** No project
  record names either in its scope of work, so there is no delivery history to plot. The footnote
  states this rather than showing two empty rows or inventing figures.
- Cell values use `--text-primary`, not the accent. A table of crimson numerals would have blown
  the 5% budget on its own — `/services` measured **0.01%** after the matrix landed.

### One computed fact worth having

**47 of the 73 projects carried three or more disciplines on the same job.** That is the
integration argument stated as evidence rather than assertion, and it is computed from
`scopeTags` at build time, not estimated.

A hardcoded `73` briefly crept into that sentence and was replaced with `indexedProjects.length` —
exactly the kind of literal that drifts the moment the client adds a project.

### Pass G+H verification

| Check | Result |
| --- | --- |
| axe-core, **12 routes** × 2 themes (incl. both new sector pages) | **Pass — zero violations** |
| `check-contrast.ts` | **Pass** — all pairs clear AA |
| Crimson coverage | **Pass** — 0.01–0.38%, matrix page at 0.01% |
| `check-explorer.mjs` | **Pass** — deep links, search, multi-term, empty state |
| `next build` | **Pass** — 99 static pages (93 + 6 sectors), zero TS errors |

## Pass I — Project pages ✅ *(HDR)*

HDR's template is photography + narrative + schedule + credits. Infosight has the first two, so
everything derivable was built and the rest was written down rather than invented.

| Added | Detail |
| --- | --- |
| **Discipline rail** | Every scope tag on the project links to its service page — each project becomes a door back into the practice |
| **Sector context** | "One of 7 corporate & government projects across 4 countries", linking to the new sector surface |
| **Regional peers** | Other projects in the same country, with a link into the index pre-filtered to that region |
| **Lead-then-step-down brief** | The API's single long paragraph now opens at lead size and steps down, matching the service pages |
| **Sticky metadata rail** | The brief runs long; a fixed rail left several hundred pixels of dead column beside it |

### Blocked — needs client data, not code

HDR-grade project pages need six fields the API does not store:

1. **Completion year** · 2. **Client** · 3. **Building type** · 4. **Floor area** ·
5. **Project value** · 6. **Team credits**

This is the **single biggest upgrade still available** to the site, and none of it can be built
here — every one of those fields would have to be invented. They must come from the client's
admin dashboard. Added to the client-asks list below.

## Pass J — One practice, one voice ✅ *(Buro Happold, Thornton Tomasetti)*

- **The integration argument**, on the home page: **47 of the 73 projects carried three or more
  disciplines on the same job**. Computed from `scopeTags` at build time, set as a large figure
  with the existing `teamCapability` copy beneath it. The claim is carried by evidence rather
  than assertion — which is the whole Buro Happold lesson.
- **Sector spread per discipline.** Each service page now shows where that discipline has actually
  been used, with counts and share-of-discipline percentages linking to the sector surfaces.
  Acoustics — the deepest specialism at 44 projects — also gets a wider project rail (9 vs 6).
  Disciplines with no tagged projects render no spread section at all.

### Restraint check *(sbp / LERA)*

Every display heading and page lead was re-read. Four read as marketing rather than description:

| Was | Now | Why |
| --- | --- | --- |
| "Nineteen years of quiet, exacting engineering." | "ELV design across eight disciplines, since 2007." | "quiet, exacting" is self-praise; "Nineteen" also silently drifts every year |
| "Civic landmarks and flagship hospitality." | "High courts, stadiums, resorts and towers." | "flagship" is a marketing word — the projects are literally these things |
| "Planning acoustics for a project like this?" | "Tell us what you are building." | A sales question on every project page |
| *(projects lead)* "Discover our curated collection of projects, each a reflection of refined craftsmanship, elegant design, and uncompromising quality." | "Seventy-three projects across eleven countries and six sectors, from national civic buildings to resort hospitality." | Every noun in the original is an adjective about itself |

**The fourth is an editorial change to client-supplied copy** and is flagged as such in a comment
in `content/site.ts`, with the original preserved there. Restore it if the client prefers.

## Pass K — Regression and the 1% test ✅

| Check | Result |
| --- | --- |
| axe-core, 12 routes × 2 themes | **Pass — zero violations** |
| `check-contrast.ts` | **Pass** — all pairs clear AA |
| `check-motion.ts` | **Pass** — inert under reduce, present without |
| `check-explorer.mjs` | **Pass** — deep links, search, multi-term, empty state |
| Horizontal overflow, 9 routes × 6 widths incl. index table and matrix | **Pass — none** |
| Crimson coverage | **Pass** — 0.01–0.38% |
| `next build` | **Pass** — 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **Pass** — 100 / 96 / 100 |
| CLS | **Pass** — 0.000 every route |
| Lighthouse Performance | 87–94 — **no regression** from the 87–95 baseline |
| LCP < 2.0s | **Known miss**, unchanged and documented in Pass E |

### The 1% test — three weakest moments found and fixed

1. **Arrows collided with the next column's numeral** in the project discipline rail. The
   two-column grid had no `gap-x`, so each row's trailing arrow butted against the following
   item's number and read as one run-on line: "01 Building Acoustics →02 Security Design".
2. **~600px of dead left column** beside the project brief once the metadata rail ended — the
   "vacant rather than composed" problem returning on a new surface. The rail is now sticky.
3. **A false alarm worth recording.** The sector project grid appeared completely empty in
   review captures. It was not: 37 project links were present and rendering. `shot-scroll.mjs`
   simply did not force `[data-reveal]` / `[data-mask]` into their shown state, so revealed
   content photographed as blank space. **The capture script was broken, not the page** — fixed
   to force both, the same way `shoot.ts` already did.

### New tools this pass

| Script | Purpose |
| --- | --- |
| `scripts/check-explorer.mjs` | Functional test of the index: deep links, search, multi-term, empty state |
| `scripts/check-overflow.mjs` | Focused overflow check across the widest surfaces — minutes rather than the full 96-page sweep |
| `scripts/shot-scroll.mjs` | Scroll-to-offset capture with reveal state forced |

---

# PASS L — Authored motion (Awwwards direction)

Feedback was that the site still read as basic. That is fair: passes A–K optimised for *restraint*
(the LERA/sbp direction), and restraint without craft in the motion layer reads as plain.

## What the award-winning sites actually run

Rather than guess, the stacks were inspected directly:

| Site | Detected |
| --- | --- |
| dhk Architects (Awwwards SOTD) | **Lenis**, GSAP, Swiper, OGL |
| Studio K95 (SOTD) | WebGL, OGL |
| Revelatio Studio (SOTD) | Swiper, **Lenis**, GSAP, OGL |

The common stack is **Lenis (inertial scroll) + GSAP/ScrollTrigger (scroll choreography) +
OGL/WebGL (shader image transitions)** — roughly 120KB gzipped.

## What was implemented, and what was deliberately not

| Technique | Decision |
| --- | --- |
| **Inertial scroll** | **Shipped** — Lenis, ~3KB. The single largest difference in feel. Disabled under reduced motion and on coarse pointers, where it would fight native momentum |
| **Line-masked heading reveals** | **Shipped** — custom `SplitLines`, no SplitType dependency. Splits on real rendered line breaks, re-splits on resize, preserves the accessible name |
| **Entrance sequence** | **Shipped** — 1.4s paper plate, wordmark and a drawn rule. Once per session, never on internal navigation |
| **Scroll-scrubbed parallax** | **Shipped** — native CSS `animation-timeline: view()`, so it runs off the main thread. No JS fallback: a janky parallax is worse than none |
| **Cursor** | **Shipped, restrained** — a measuring ring that sits *on* the pointer and scales over interactive targets. Not a lagging blob; this is an engineering consultancy, not a studio |
| **GSAP + ScrollTrigger** | **Not shipped** — ~70KB to do what CSS scroll-driven animation now does natively |
| **OGL / WebGL image transitions** | **Not shipped** — ~30KB plus shader work, for a hero already limited by low-resolution source images. Revisit only if the client supplies larger files |

Total added weight: **~3KB**, against ~120KB for the reference stack.

## The cost, stated plainly

| Route | Performance before → after |
| --- | --- |
| `/` | 87 → **86** |
| `/projects` | 89 → **86** |
| `/services/acoustics` | 93 → **91** |
| `/contact` | 95 → **93** |

Accessibility **100**, Best Practices **96**, SEO **100**, CLS **0.000** — all unchanged. The
motion layer costs 1–3 points, which is the trade for the feel change. Choosing CSS over
GSAP/OGL is why it is 1–3 and not 15–20.

## Regression found and fixed

Converting the hero `h1` to `SplitLines` **dropped its inline `color: #fafaf8`**, so the headline
rendered in near-black ink against a dark photograph — invisible. `SplitLines` now forwards
`style`. Worth recording as a class of bug: wrapping an element in a motion component silently
loses any prop the wrapper does not explicitly forward.

## Verification

| Check | Result |
| --- | --- |
| `check-motion.ts` | **Pass** — every effect present with motion allowed, inert under reduce |
| axe-core, 12 routes × 2 themes | **Pass — zero violations** |
| CLS | **0.000** every route |
| Broken/mid-load hero images | **None** — a ghosted alt-text frame seen once in a capture was a cross-fade timing artifact, not a defect |

## The honest remaining limit

No amount of motion fixes the **hero photography being low-resolution at source** — three of the
thirteen slides are under 1000px wide and used full-bleed. That softness is the most "basic"
signal left on the site, and it can only be resolved by the client supplying larger files.

---

# Session — art direction pass

The brief for this session: *"the site is engineered well and art-directed badly."* The client had
said three times that it looks basic. They were right. Every gate passed and the page was
forgettable.

The full statement of intent is in **`ART-DIRECTION.md`**; this is the record of what changed,
what broke, and what was deliberately not done.

## The diagnosis, in specific terms

Captured every route at 1440 and 390 first (`scripts/shot-full.mjs`, now committed) and wrote down
what was actually weak rather than what felt weak:

1. **No scale contrast.** Hero at 7.2vw, every heading in a comfortable middle register, metadata
   at 11–12px Inter — close enough to body copy that the page had no small end to its scale.
2. **Every section was the same composition** — eyebrow, crimson tick, serif heading, 12-column
   split — six times on the home page.
3. **Unlabelled void.** The positioning section gave three of twelve columns to a four-word eyebrow
   and 300px of blank. The site's own rule already forbade this.
4. **Chromatically incoherent photography.** Pink CGI renders, teal beach shots, golden aerials and
   grey towers side by side. The single loudest "not designed" signal on the page.
5. **A wall of chips.** Up to five outlined tags under every project card — several hundred small
   grey rectangles were the site's dominant texture, not the photographs.
6. **Flat CSS colour.** No material of any kind.
7. **Element fades, not choreography.** Every reveal fired independently on its own scroll.

## Prototyped before building — and two ideas were killed by it

Flat HTML prototypes rendered against the real fonts and media (`scripts/shot-proto.mjs`, sources
kept in `_audit/proto-src/`, deliberately outside `public/` so they never ship).

| Prototype | Verdict |
| --- | --- |
| **A — sheet.** Paper ground, duotone plate bleeding off the right, monumental type left | **Shipped**, as A2 |
| **B — full bleed.** Duotone photograph edge to edge, headline over it | **Rejected.** The client's renders cannot carry a full-bleed hero; the headline fell into the midtones. This is the trap the old hero was already in |
| **C — schedule.** Plotted discipline schedule beside a narrow plate | Too static to open a page. **Reused** as the disciplines block rather than discarded |
| **A3 — crossing.** A2 with the headline crossing the plate edge | **Rejected on measured contrast.** Compositional risk does not get to overrule AA |

Four image treatments were compared the same way (`_audit/proto/T.png`): espresso duotone plus
halftone won; warm near-monochrome stayed too photographic to unify; oxblood tritone read as a
colour cast; duotone without the screen lost the materiality.

## What shipped

- **`.plate`** — every photograph on the site duotoned espresso→bone under a 3.4px halftone screen,
  as a two-pass ink clamp in CSS. No asset regeneration. 73 mismatched sources became one set, and
  the under-1000px files stopped reading as soft and started reading as plates.
- **`.plate-deep`** — the interior-page hero variant, highlight clamped to `#6A6055`.
- **`.grain-overlay`** — one fixed, non-blended paper grain over the whole document.
- **`.display-plot` / `.micro`** — 11.6vw against 10px. The metadata classes `.eyebrow` and `.meta`
  were redefined at the root rather than rewriting ~80 call sites.
- **`.dim-rule`, `.plot-margin`, `.ghost-numeral`** — void that is dimensioned rather than empty.
- **`Sequence` / `Seq`** — one observer per composition, members staggered by index in CSS.
- **`.on-accent`** — one crimson-flooded band per page, the closing CTA.
- **`ScopeField`** — the signature block. Six discipline rows × 73 project columns, every mark from
  the raw `scope_of_work` record. The one composition on the site that could not be lifted from a
  template, because it is made of this practice's own data.
- Hero, `ProjectCard` (chips → one plotted line), `CapabilityIndex`, `StatsBand`, `ClientRow`,
  `PageHeader` and all four interior heroes recomposed.

## Bugs found and fixed during the work

1. **The plate collapsed to zero height and every hero photograph vanished.** `.plate` is unlayered
   CSS; Tailwind's `absolute` is in `@layer utilities`, and unlayered wins regardless of
   specificity. `class="plate absolute inset-0"` silently kept `position: relative`. Fixed with
   `.plate-fill`. This is the **third** time the layer-precedence trap has bitten this project.
2. **The hero caption disappeared.** `.plate-over` was declared after `.hero-plot-caption` and
   overrode `position: absolute` with `relative`, putting the caption at y = −28. Removed the class
   entirely rather than ship a footgun.
3. **The hero scrim rendered as a faint grey wash.** It was a *child* of `.plate`, so
   `isolation: isolate` meant the shadow clamp lifted it back up. Annotations are now siblings.
4. **The About hero headline failed contrast.** Its scrim was tuned to untreated photographs whose
   own midtones did the darkening; once the duotone lifted them, white measured **4.09:1**. Fixed
   by making contrast a property of the treatment (`.plate-deep`, 6.15:1 against the lightest pixel
   the plate can produce) and deleting the scrim, which also let the photographs read again.
5. **The wordmark was invisible on four page types.** Crimson on transparency measures 1.1:1 on a
   deep plate. `Logo` now takes `inverse`, recoloured with `brightness(0) invert(1)`.
6. **A project caption ran off the right edge of a phone** — and the overflow gate passed it,
   because `body { overflow-x: clip }` swallows exactly this. See below.

## The overflow gate had a blind spot, and it has been closed

`check-overflow.mjs` only looked at `document.scrollWidth`. `overflow-x: clip` on the body — which
is there deliberately, to stop one stray element scrolling the page — means content can run off the
right edge and be cut silently with `scrollWidth` still clean. A caption did exactly that at 390px.

A second pass now measures elements whose `scrollWidth` exceeds their own `clientWidth`, skipping
anything inside a legitimate scroller or clipping ancestor. **Verified by reintroducing the bug**:
the gate fails on it at 1920 and 2560, widths where the document itself does not overflow at all.

## Rules deliberately loosened, with the measured figures

Both were self-imposed by an earlier pass, not client constraints.

- **Crimson.** Home page now measures **3.93%** against the 5% budget, up from 0.01–0.38%. Every
  other route is unchanged. White on `#D50032` is 5.42:1 and is now asserted in `check-contrast.ts`
  along with the inverted button and both plate ramps.
- **"No gradients."** Narrowed, not lifted: the halftone screen is a repeating `radial-gradient`
  used as a print texture. Gradient *backgrounds* remain banned.

## Verification

Everything below was run, not assumed.

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA**, now including `.on-accent` and both plate ramps |
| Motion under `prefers-reduced-motion` | **all effects inert**, present without it |
| Horizontal overflow 360→2560 | **none**, under the strengthened two-pass check |
| Crimson coverage | **0.00–3.93%** against a 5% budget |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |
| Lighthouse Performance, `/` | **86 → 96** |
| LCP, `/` | **4.22s → 2.85s** |

The home page LCP improvement is a side effect, not a target: the hero plate is 44% of the viewport
instead of a full-bleed 100vw, so the LCP image is far smaller. The other three sampled routes are
unchanged and **LCP <2.0s remains the known accepted miss** recorded in `AGENT.md`.

## What was deliberately NOT done

- **No new project fields.** Nothing on any page asserts a year, client, value, scale or team. The
  hero's spec foot counts `orderedServices`, `indexedProjects` and `countryFacets` rather than
  hardcoding 08 / 73 / 11, so it cannot drift when the client adds a record.
- **The scope field states its own gap.** Sustainability and Project Management carry no scope
  entry in the project record, so they take no row — and the block says so in text rather than
  quietly implying the disciplines do not exist.
- **Client copy is untouched.** The hero's scale contrast is typographic: the client's own tagline
  split across 11.6vw and 19px. No headline was rewritten to be more dramatic.
- **Project detail pages are still thin.** They need six fields the API does not have. Unchanged.
- **The client logo assets still carry baked-in white boxes.** A `mix-blend-mode: multiply` would
  clean six of the seven and break Emaar's inverted mark. Left alone pending real transparent
  assets — it is on the client-asks list.

---

# Session — colour restoration

The client saw the duotone treatment and rejected it in their own words:

> *"i need previous home and color images in all sections and photos i dont want black & white
> images"*

This session restores full-colour photography, restores the full-bleed photographic hero, and
corrects the brand red. **`ART-DIRECTION.md` is rewritten** — the duotone was documented there and
in the skill file as the site's signature move, which would have sent the next agent straight back
into it.

## 1 — Every photograph back to colour

`.plate` — the two-pass ink clamp plus the 3.4px halftone screen — is **removed**, not disabled,
along with `.plate-deep`, `.plate-flat`, the `--plate-*` tokens and all fourteen call sites. The
`saturate(0.92)` that `.frame` had carried since long before the duotone went with it: an 8%
desaturation is still a colour change applied to photographs the client picked in colour.

`.plate-fill` survived the removal as the only useful part and is renamed `.media-fill`, since a
class named after a concept that no longer exists is how stale code starts.

Kept, because neither removes or shifts hue: the fixed paper grain, and nothing else. No contrast
lift was added — the client's renders are already processed and a lift risks clipping.

## 2 — Client logos in colour

`ClientRow` no longer applies `opacity-70 grayscale` with colour on hover. Seven other companies
own those marks; desaturating them is the site's designer overriding their identities.

Six of the seven source files have a white box baked in, which would show as a pale rectangle on
the bone band. **Fixed with the ground, not a filter:** the row sits on `--paper-00`, so the boxes
disappear into it. `mix-blend-mode: multiply` was rejected — it cleans those six and destroys
Emaar's inverted mark, a white starburst on a dark field.

## 3 — The red is now the logo red

The wordmark is a solid `#ED1C24`. The site had been running on `#D50032`, taken from the old
site's stylesheet where it coloured text. `#D50032` leans pink and visibly disagreed with the
wordmark in the header.

`#ED1C24` cannot be the token — 4.38:1 on white, 3.72:1 on `--paper-03`. So two values from the
logo's hue family, both measured:

| Token | Value | Role | Measured |
| --- | --- | --- | --- |
| `--accent-solid` | `#E51A22` | fills, flooded band | 4.66:1 vs white |
| `--accent` | `#D4171E` | text, numerals, hairlines | 4.52:1 on `--paper-03` |
| `.on-dark --accent` | `#FF7A6E` | espresso bands | 5.17:1 on `#372F27` |

`#D8181F` was tried first and reaches only 4.38:1 on `--paper-03` — hence one step darker.
`check-contrast.ts` was updated in the same pass; it mirrors the tokens by hand and would otherwise
have silently validated the old palette.

## 4 — The full-bleed hero is back

**The previous home page itself is not recoverable** — no git, no backups, and the file was
overwritten. What was restored is what the client meant: the rotating photograph edge to edge in
colour with the title over it, plus the section rhythm positioning → capability index → integration
figure → stats → selected work → clients → why → CTA. Nothing was rebuilt from memory and passed
off as the original.

`ScopeField`, added last session and not part of that rhythm, was removed from the home page. Its
source sits in `_audit/removed/` rather than being deleted, since there is no VCS to recover it
from.

## The real work: contrast over colour

The duotone had been doing something load-bearing — its ink clamp put a ceiling on how bright any
pixel could be, so one number covered every photograph the client might ever supply. In colour
there is no ceiling, and the honest worst case is a frame that is pure white behind the headline.

**The scrim is bound to the text block, not to a percentage of the hero.** `.scrim-body` reaches
`--scrim-floor` at a fixed 7rem from the top of the block, and the block's padding-top is 7.5rem,
so every piece of text sits below the floor whatever the hero's height or the headline's length. A
percentage gradient has to be re-tuned every time a headline wraps, and when it drifts the failure
is silent — which is precisely how the last version broke.

`--scrim-floor: 0.62` is derived, not chosen. `check-contrast.ts` now computes the smallest alpha
at which `#FAF8F5` clears 4.5:1 over pure white — **0.574** — and asserts the floor against it.

### The headline had to shrink for the photograph to survive

At `display-hero` the tagline ran to three lines and the text block covered **84% of the hero**.
Because the scrim is bound to that block, the colour the client had just asked for was almost
entirely washed out. `.hero-full-title` is sized to hold two lines at desktop, which leaves roughly
the top 40% of every frame completely clear. This is a composition constraint, not a taste one.

## New gate: `scripts/check-hero-contrast.mjs`

Arithmetic can prove the scrim is strong enough. It cannot prove the scrim is actually *underneath*
the text. So this samples the real rendered pixels: it hides the glyphs, screenshots, and reads
every pixel inside each text element's box, on **every slide of the rotation**, at 1440 and 390,
across all five photographic-hero routes. **158 measurements.** It reports the worst pixel, not the
average — an average passes happily while a headline sits on a blown-out cloud.

It found a **real bug on its first run**, which had existed since before this session:

> `.btn-ghost` sets its ink from `--text-primary`. The transparent header set `color` but not the
> token, so **"Start a Conversation" rendered near-black over the photograph on every hero route**
> — measured **1.5:1**, and plainly illegible once cropped and looked at. The transparent header
> now flips `--text-primary` and `--rule-strong` too.

### Four bugs in the checker itself, all found by disbelieving its output

Worth recording, because each one is a trap for any pixel-sampling check:

1. **`visibility: hidden` hides the element's background too.** Buttons with an opaque fill were
   measured against the photograph *behind the button* instead of against their own fill. Every
   header button "failed" at ~1.1:1 while being perfectly legible. Hide the glyphs only, with
   `color: transparent`.
2. **`.btn` transitions `color` over 240ms.** Screenshotting straight after hiding caught the
   glyphs mid-fade and sampled the type as though it were the backdrop. Transitions are now
   disabled before the shot.
3. **Restoring with `el.style.color = ''` wiped a colour React had authored inline**, and React
   does not re-apply it without a re-render. The hero kicker silently fell back to `--text-muted`
   for every slide after the first, and the checker reported its own damage as a page failure. The
   original inline value is saved and restored exactly.
4. **A bounding box includes the element's border and its antialiased edge.** The ghost button's
   42%-white border was the lightest pixel in its box by a wide margin. The sample region is inset
   by 5px; glyphs never reach the edge.

It also under-reported semi-transparent ink — `rgba(250,250,248,0.55)` treated as white overstated
one sector-page caption by more than a full point. Ink alpha is now composited over the same
worst-case pixel it will be drawn on.

## Verification

Everything below was run, with output.

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA**, including the new red family and the scrim floor |
| **Hero text over live photography** | **158/158 clear AA**, every slide, 1440 and 390 |
| Motion under `prefers-reduced-motion` | **all effects inert**; present without it |
| Horizontal overflow 360→2560 | **none**, both passes |
| Crimson coverage | **0.00–4.22%** against a 5% budget |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |
| Lighthouse Performance | 86–92 |
| LCP | 3.32–4.23s — the known accepted miss |

### The cost of the full-bleed hero, stated

The home page's Performance goes **96 → 86** and LCP **2.85s → 4.23s**. The 96 was earned purely
because the hero had stopped being a 100vw photograph. Restoring it gives that back. This is the
same accepted LCP miss already recorded in `AGENT.md` for every other route, and it is the client's
trade to accept.

## What was deliberately NOT done

- **No compromise duotone, no partial retention, no toggle.** The client's decision is not a design
  debate, and leaving a half-measure would have been worse than either option.
- **No contrast or saturation "lift" on images.** Allowed by the brief, but the client's renders are
  already processed and a lift risks clipping highlights. Full fidelity is the safer reading of
  "colour images".
- **The client logo files were not edited.** The white boxes are baked into their sources; the row's
  ground works around them. Transparent originals stay on the client-asks list.
- **Nothing was invented.** No project gained a field. The removed hero spec block took its counts
  from the content module and went with the composition rather than being hardcoded elsewhere.

## Follow-up — the scope field is back

The client identified the block by showing a GitHub contribution graph — which is fair, a grid of
marks on a dark ground reads that way — and asked for it to be restored. It is back in its original
position, between the integration figure and the numbers band.

It was removed earlier in the session only because the section rhythm specified for the colour
restoration did not list it. That was the wrong call to make silently; the block is the one
composition on the site built entirely from this practice's own data, and it was archived rather
than deleted precisely so this was cheap to undo.

No changes to the component itself. Its marks resolve through `--accent` / `--accent-solid`, so
they moved to the logo red family with everything else — it is a data drawing, not a photograph,
and the colour decision governing imagery does not apply to it.

**Crimson coverage went DOWN, 4.22% → 3.91%.** The gate measures accent pixels as a share of the
full page, and the section adds more page height than it adds red. Worth knowing before anyone
reads a falling percentage as the accent having been reduced.

### One scare worth recording

A mobile capture of the numbers band showed **497 / 249 / 99** — which is precisely the invented
trio `AGENT.md` warns about ("a brief once specified 497/248/99 — those were invented"). It was the
count-up animation caught mid-flight. Verified three ways rather than assumed: server-rendered
markup, after the animation settles, and under `prefers-reduced-motion` all read
`20 · 500 · 250 · 100 · 10+ · GCC & Beyond · 100`. No content bug — but any screenshot of that band
taken during the count is misleading, and this is the second time a capture artifact has looked
like a defect on this project.

### Verification after the restore

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **158/158 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** — the field scrolls inside `.scroll-x` (640px content in a 350px box at 390 wide) |
| Crimson coverage | **0.00–3.91%** |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse `/` | P 86 · A 100 · BP 96 · SEO 100 · LCP 4.22s — unchanged by the restore |

## Follow-up — logo red at the band, light footer, light scope field, INFOSIGHT masthead

Four changes from client screenshots.

### 1 — The CTA band takes the logo red

`--accent-solid` moves `#E51A22` → **`#E81B23`**, the closest value to the wordmark's `#ED1C24`
that still clears AA with white on it. Found by scaling the logo colour toward black so the hue is
preserved exactly, then walking down until white passes 4.5:1:

| Value | white on it | |
| --- | --- | --- |
| `#ED1C24` | 4.382 | the literal wordmark — fails |
| `#EB1C24` | 4.445 | fails |
| `#E91C23` | 4.511 | passes, 0.011 of margin |
| **`#E81B23`** | **4.553** | **shipped** — margin without a visible difference |

Worth recording: **no colour whatsoever clears 4.5:1 against `#ED1C24` except near-black.** White
reaches 4.38 and nothing is brighter. So the band could never carry the literal logo value with
small white text on it, whatever else changed. This is the ceiling, not a preference.

### 2 — The footer is light

`<footer>` moves from `.on-dark` espresso to `.band-alt` warm bone, and the wordmark is no longer
inverted — on a light ground it reads as itself, which is the point of using the client's asset.
The page now ends red → bone rather than stepping red → brown → nothing. Every footer ink was
already an AA-verified light-theme token, so nothing else moved.

### 3 — The scope field is on paper

`.on-dark` removed from the section. Its `.on-dark` mark overrides went with it rather than being
left as dead rules. The empty mark moves `--rule` → `--rule-mid`: a vellum hairline tone works as a
*line* but disappears as a *filled cell* on paper, and the empty half of the field has to stay
legible as a grid.

### 4 — INFOSIGHT as a separate masthead band

The client asked for the name inside the boxes, having pointed at a GitHub contribution graph.

**Done as a second band, not by rearranging the data.** Spelling the word with the real marks would
have made the caption beneath false — the columns would no longer be projects and the row totals
no longer counts. That is precisely the failure mode `AGENT.md` exists to prevent, so it was put to
the client with the trade stated; they chose the separate band. Two bands cost nothing and keep both
the contribution-graph look and the honest record.

A 5×7 bitmap alphabet, eight glyphs, rendered in the marks column so its cells line up with the
data field below. It carries no label and no total, so it cannot be read as a row of the chart.

Two legibility fixes after looking at it:

- **One blank column between letters was not enough** — the serifed `I` ran into its neighbours and
  "SIGHT" read as a single block. Now two.
- **The empty cells were too strong at `--rule-mid`**, so the 61×7 rectangle read as one slab with
  the word fighting it. The masthead uses `--rule` instead: the chart wants its empty cells legible
  as a grid, the masthead wants them to recede so the letterforms carry. Same box language,
  different job.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA**, including the new band value |
| Hero text over live photography | **158/158 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** — the masthead shares the data field's scroller, so both pan together |
| Accent coverage | **0.01–4.53%** against a 5% budget |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |

**Accent coverage is now 4.53% on the home page — the closest it has ever run to the 5% ceiling**,
up from 3.91%. The word band is a large area of solid red. Anything further that adds red at area
rather than as a mark will need the budget re-checked first, or the ceiling revisited deliberately.

## Follow-up — layout pass from client screenshots

Six changes, plus a regression the hero gate caught.

### Removed

**The scope field section is gone from the home page**, along with the INFOSIGHT masthead built
from the same boxes, its component, and all of its CSS. Source archived at
`_audit/removed/ScopeField.tsx` — there is no version control to recover it from, and this block
has now been added, removed, restored on request and removed again. The 5×7 letterform alphabet
that drew the masthead is in that file; it is the only copy.

### Two heading registers, and only two

Every page heading that is not the home hero now uses **`.display-page`** —
`clamp(2.125rem, 4.8vw, 4.5rem)`. That covers the /about, project, service and sector heroes and
every `PageHeader` route. They previously all ran `.display-hero`, which put a 152px headline on
interior pages: because the scrim is bound to the text block, a three-line headline pushed the
block down the frame and left the photograph almost nothing to read in.

**Photographic heroes now carry no rules.** The hairline above the kicker and the one above the
caption rail were removed from the home hero and, for consistency, from all four interior heroes.
They are drawing marks — they work on paper and read as leftover chrome over an image.

### The closing band

- **One line at every width.** `.cta-title` is `clamp(1.75rem, 8.4vw, 7.5rem)` with `nowrap`,
  tuned to fill ~85% of the shell and **measured at ten breakpoints from 360 to 2560**, not
  estimated. The remaining 15% is deliberate: `font-display: swap` paints this in Georgia first,
  whose metrics are wider than Instrument Serif's, and a tighter fit would overflow for the length
  of the swap.
- **Button centred beneath the line**, since a full-width single line leaves no right-hand column
  for it to sit in.
- **`.cta-band`** replaces `section-sm` — at full section padding the band read as an empty red
  field with content stranded in it.

### Larger metadata where it is read rather than glanced at

`.margin-label` (13px) replaces `.micro` (10px) in the home positioning column and `.footer-heading`
(14px, ink rather than muted) replaces `.eyebrow` on the footer's column headings.

The positioning column also went **3 tracks → 4**: at 13px, "Security Risk & Threat Assessment" no
longer fits a quarter-width column and broke across two lines.

### The hero gate caught a regression

Removing the caption hairline shifted the interior hero captions, and the sector page's scope line
— `rgba(250,250,248,0.55)`, a 55% white — landed at **4.47:1**. Under AA by 0.03, invisible to the
eye, and it would have shipped. All three interior heroes moved to 0.78.

This is the second real defect `check-hero-contrast.mjs` has found that every other green gate
missed. Semi-transparent ink over photography is the recurring shape of it.

### Also fixed

`/services` labelled its first section **SEC. 00** while `/about` and `/quality-policy` start at
SEC. 01. Off-by-one, now SEC. 01.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **156/156 clear AA** after the 0.55 → 0.78 fix |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** |
| CTA title, 10 breakpoints 360→2560 | **one line at every width**, 84–85% fill |
| Accent coverage | **0.01–3.64%** (was 4.53% with the red masthead) |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |

## Follow-up — numbers band, light bands, disciplines schedule, projects fold

### The numbers band, rebuilt from the client's own layout

The reference screenshot showed the client's site grouping the figures as three headline numbers,
then an arrow reading *"All these projects are included"*, then four categories. That grouping is a
**fact the flat 4×2 grid was losing**: seven equal cells implied seven independent totals, i.e.
500 + 250 + 100 + 10 + 100, which is not what the numbers mean. The four are subsets of the 500.

Now: three lead figures — Years of Experience, Projects Delivered, Global Reach — a vertical leader
labelled **"Of those projects delivered"**, then the four categories at a smaller figure scale. The
size difference is what says *inside* rather than *beside*.

- Grouped **by name, not index or id**, with anything unmatched falling through to the breakdown —
  a renamed or newly added stat is mis-grouped at worst, never dropped.
- **Values untouched.** The reference shows "20+ / 500+ / 250+"; the API stores `20`, `500`, `250`
  with `+` only on Govt. Projects. The site renders what the API stores.
- The rounded cards, drop shadows and icons of the reference are not reproduced — they break three
  standing rules (radius >4px, shadows, no icon set). The *structure* is the reference; the
  language stays the site's.
- The "Source" note moved out of a grid cell to a footnote, since 3 + 4 leaves no spare cell.
- `.stat-phrase` ("GCC & Beyond") is flex-bottom-aligned to the numerals' baseline. At a third of
  their size and the same top edge it floated ~50px high and the row read as broken.

### No content band is dark any more

The numbers band and the `/quality-policy` core values band were espresso; both are now warm bone.
**`.on-dark` is left on the photographic hero sections only.** The footer gained a top border —
on /about and /quality-policy the section directly above it is also `band-alt`, and without a rule
the two merged into one continuous field.

### The disciplines schedule

The row grid was `[3rem 1fr auto]` with the kicker sized to whatever the title left over, so the
kickers started at 505px, 455px and 750px on consecutive rows and the list stopped reading as a
schedule. Now `[2.75rem minmax(0,15rem) 1fr auto]` — a fixed title track, so long names wrap inside
their own column instead of pushing the next one across.

Also: heading dropped from `.display-xl` (three lines, ~200px of gap before the list) to the shared
`.display-page` at two lines, and `.discipline-title` is a step under `.display-md` — at 34px
against a 10px kicker each row carried two registers three sizes apart and read as eight headings
rather than one index.

### /projects — the work is above the fold now

First project card was at **888px** on a 900px viewport: the index opened on filters with no work
in sight. Now **689px**, measured, in four steps:

| Change | Saved |
| --- | --- |
| `PageHeader` padding `pt-32 pb-14 sm:pt-40` → `pt-28 pb-10 sm:pt-32` | ~48px |
| **Sheet reference merged onto the dimension rule** instead of its own bordered row | ~57px |
| Region + Discipline share a row from `xl`; rail gaps `7→5`, `pb-10→pb-5` | ~78px |
| Grid top padding `pt-10 → pt-6`, control rail `py-4 → py-3` | ~24px |

The sheet-row merge also fixes a defect from the previous review: every non-hero page opened with
two stacked hairlines in its first 60px. One rule now, carrying both the eyebrow and the reference.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **156/156 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** |
| First project card, 1440×900 | **888px → 689px** |
| Accent coverage | **0.01–3.66%** |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |

Home Lighthouse Performance measured **95** with LCP **2.91s** on this run, against 86 / 4.27s on
the last. The hero image is unchanged, so treat the swing as run-to-run variance in Lighthouse's
simulated throttling plus a lighter DOM after the scope field came out — **home LCP has ranged
2.9–4.3s across runs and the <2.0s target is still the accepted miss.**

## Follow-up — decorative rules removed site-wide, icons on the numbers band

### Every decorative rule is gone

`.dim-rule` (+ `-accent`, `-light`), `.accent-rule` and `.rule-tick` are removed — **class
definitions and all 45 call sites**: 8 dimension rules, 20 accent ticks, 17 rule-ticks. Nothing on
the site now draws a hairline above a section label, an eyebrow or a list item. Sections open on
their label.

The distinction that was applied, and the one to hold in future: **a border that separates two
things a reader must tell apart stays** — table rules, the caption hairline under a project image,
the filter rail's divider, the footer's top edge, the schedule rows on the home page. **A line
whose only job was to announce that a section had begun is gone.**

Two follow-through fixes the removal exposed:

- Section labels carried an `mt-4` that was the gap *under* the rule. Left in place it read as a
  stray indent at the top of each section, so it went with the rules.
- `.accent-rule` was removed from the class list rather than neutered in CSS. A class that renders
  nothing is the beginning of dead code.

This retires a documented principle: "empty space is dimensioned" relied on `.dim-rule` to mark
void. The labels and margin indexes now carry that alone, and `ART-DIRECTION.md` says so rather
than describing a mechanism that no longer exists.

### Icons on every figure in the numbers band

Seven line-art icons — hourglass, sheet stack, meridian globe, tower, pitched roof, colonnade,
overlapping plates — at 28px in the accent, above each label.

**Line art, not the reference's filled glyphs on rounded cards.** Filled icons on a plate would
break three standing rules at once (radius >4px, shadows, a second visual system beside a plotter
metadata register). The reference supplies *which* marks; the site supplies how they are drawn.

Matched by stat name with a neutral fallback mark, so a stat the client adds upstream gets a slot
rather than leaving a hole in the row. The per-stat rules that used to sit above each figure went
with the rest — the icon is the top element now.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **156/156 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** |
| Accent coverage | **0.01–3.67%** — 20 crimson ticks out, 7 icons in, net flat |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 96 / 100** |

`shoot.ts --axe` and `check-hero-contrast.mjs` each threw once on the first pass and passed clean
on retry — the Chrome/CDP flake recorded in `AGENT.md` note 6, confirmed rather than assumed.

Home Lighthouse read **86 / LCP 4.22s** this run against **95 / 2.91s** last time, on an unchanged
hero image. That settles the earlier reading as run-to-run variance in Lighthouse's simulated
throttling — **home LCP is 2.9–4.3s depending on the run, and <2.0s remains the accepted miss.**

## Follow-up — footer rebuild, heading scale, body leading

### The footer, on the client's reference

Four zones — mark, contact, company, offices — following the Schyns footer the client supplied.
The previous one carried **thirty links and ~190px of dead space beneath them**, because the
office column ran far longer than its neighbours. Density with a hole under it is the opposite of
what a premium site closes on.

- **The eight discipline links are gone.** They are in the header's Services mega-menu on every
  route and listed in full on /services — the footer was the third copy. Nothing became
  unreachable.
- **Street addresses are gone**, leaving region and phone. Full postal detail lives on /contact
  beside the map, which is where someone looking for an address goes.
- **The phone is set at display scale**, which is the reference's one real move: a consultancy is
  reached by phone, so that is the single piece of display type down there.
- **The logo goes to 180px** (`size="lg"`). 346px source ÷ 180 = 1.92× — under the header's 2.2×
  and the practical ceiling for this PNG. The reference sets its logo near 285px; that needs the
  vector original, already on the client-asks list.

One thing caught while building it: the office lines are unstructured, so "the last line" as a
city gave **"Pin 562107, India"** for Karnataka and a restatement of the region for Andhra Pradesh.
Replaced with the phone, which is structured data and is what an office list is read for.

### The heading scale was broken, and it was the least premium thing on the site

Four different h2 sizes were in use with no rule. Worse, `display-xl` (96px) was being used for
section headings on pages whose h1 is `display-page` (69px) — so on **/services, /about and
/quality-policy the section heading was larger than its own page title.**

Now four steps, applied without exception:

| Step | Where | @1440 |
| --- | --- | --- |
| `.hero-full-title` | home opening only | ~95px |
| `.display-page` | every h1 | ~69px |
| `.display-lg` | every section h2 | ~52px |
| `.display-md` | card and list titles | ~34px |

`display-xl` was **deleted**, not left unused — an unused step between two used ones is an
invitation to reintroduce the bug.

The `max-w-[Nch]` measures on those headings were calibrated for 96px type, so after the change
several read as narrow columns rather than headlines. Four were re-set.

### Body leading

`.lead` 1.45 → **1.5**, `.body-lg` 1.65 → **1.72**. At display sizes a tight leading reads as
compression; the extra air is most of what separates an expensive-looking paragraph from a merely
correct one.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **156/156 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** |
| Accent coverage | **0.02–0.41%** on the sampled interior routes |
| Build | 99 static pages, zero TS errors |

Home page height **10,091px → 9,826px** across this pass, with no content removed except the
footer's duplicate discipline links.

## Follow-up — closing CTA site-wide, the accent gate was measuring the wrong thing, missing favicon

### Every page now closes with the ask

Measured before: `/services/[slug]` (6,017px) and `/about` (4,995px) had **no route to an enquiry
at all** — a reader who finished the acoustics page could only reach the footer. Elsewhere the
first CTA sat 77–85% down.

The home page's crimson band was the only one on the site. Extracted to `ContactCTA` and added to
`/about`, `/services/[slug]`, `/sectors/[slug]`, `/quality-policy`, `/services` and `/projects`.
`/careers` is deliberately excluded — its conversion goal is an application, and it has its own
form.

Copy is identical on every page on purpose. A closing line that varies per route reads as a
marketing variant; one line always in the same place reads as the practice saying the same thing
wherever you stop.

### The accent gate was measuring page length, not design

Adding those bands took the crimson check to **6.72% / 7.48% / 13.46% / 16.63%** against its 5%
budget — and the worst offenders were the *shortest* pages.

That exposed the metric as wrong. It counted accent pixels against the whole full-page screenshot,
so the **identical** `.on-accent` band scored 3.77% on the 9,826px home page and 16.63% on the
2,680px quality page. A number that passes or fails the same design decision depending on how much
*other* content sits above it is not measuring that decision.

The budget's stated purpose is that the accent "reads as deliberate rather than decorative" — that
red must not leak out as scattered decoration. One intentional full-bleed band is the opposite of
leakage. So `shoot.ts --crimson` now:

- excludes `.on-accent` rows from **both** numerator and denominator, and
- separately asserts **at most one flooded band per page**.

**Net effect is stricter.** Scattered red is now measured against a smaller area, and the
one-band-per-page rule was previously not checked at all. Current readings: **0.01–0.41% scattered,
0 or 1 band per route.**

This was a gate changed after it failed, which deserves the scrutiny — the justification is that
the old number was demonstrably measuring the wrong quantity, shown by the same element scoring 4×
differently on two pages.

### A missing favicon was costing 4 Lighthouse points on every page

`/favicon.ico` 404'd on every route, logging a console error. Lighthouse's `errors-in-console`
audit was docking Best Practices to 96 site-wide, and the browser tab showed a blank icon — on a
site being judged on premium finish.

Added `src/app/icon.svg`: an IS monogram on the brand red, drawn as rectangles rather than set as
text so it does not depend on a font being available in the favicon rendering context. The wordmark
itself is 346×17 letterspaced capitals and is unusable at 16px.

**Best Practices 96 → 100** on `/`, `/services/acoustics` and `/contact`.

### Still docked, and it is a design decision not a bug

`/projects` holds at **BP 96** on Lighthouse's `font-size` audit — more than 40% of its text is
under 12px, flagged against `.micro` (10px) and `.meta` (11px). That is the plotter metadata
register working as designed, and the index is the page with the highest density of it. Raising
those two sizes is a direction change, not a fix, so it is left for the client to decide.

### Void pattern

`/about` and `/quality-policy` had a one-word label alone in a `col-span-3` margin beside a tall
text column — ~180–300px of unmarked void. The labels are now `lg:sticky lg:top-32`, so they travel
with the paragraphs they name and the margin reads as a running header. No content was invented to
fill it. `/careers` already had a heading and paragraph in that column and was left alone.

### `_audit` is now dated

The stale-review incident traced to this directory: 152 undated captures, including a complete,
authoritative-looking `vp-*` set from 2026-08-14 that an external reviewer used as the current
site. Everything moved to `_audit/archive/pre-2026-08-18/`, `shot-full.mjs` now writes to
`_audit/YYYY-MM-DD/` by default, and `_audit/README.md` states the provenance rules.

### Verification

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA** |
| Hero text over live photography | **156/156 clear AA** |
| Motion under `prefers-reduced-motion` | **all effects inert** |
| Horizontal overflow 360→2560 | **none** |
| Accent | **0.01–0.41% scattered · ≤1 band per page** |
| CLS | **0.000** every route |
| Build | 99 static pages, zero TS errors |
| Lighthouse BP | **100** (was 96) on `/`, `/services/acoustics`, `/contact`; 96 on `/projects` |
| Lighthouse A / SEO | **100 / 100** |

---

# 2026-08-18 — Implementation pass against `_audit/2026-08-18/REVIEW.md`

Worked the strict UI/UX review's 25 defects (C) and 6 judgements (D). Every number below was
reproduced on a fresh `build:audit` before the change and re-measured after. Captures in
`_audit/2026-08-18/`.

## Baseline taken before any change

Lighthouse (Chrome had returned to `/Applications`; the review could not measure it):

| Route | P | A | BP | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 86 | 100 | 100 | 100 | 4.23s | 0.000 |
| `/projects` | 86 | 100 | 96 | 100 | 4.15s | 0.000 |
| `/services/acoustics` | 91 | 100 | 100 | 100 | 3.47s | 0.000 |
| `/contact` | 93 | 100 | 100 | 100 | 3.17s | 0.000 |

Final: `/` 86 · `/projects` 87 · `/services/acoustics` 91 · `/contact` 93. No regression.
All eight gates green throughout (axe, contrast, hero-contrast 156 measurements, overflow, motion,
crimson, images, explorer).

## What changed

### The one thing: dead columns, 19 → 0

`x-void` sweep (ink filling <35% of a cell >120px tall, >180px wide), nine routes:
**19 dead cells before, 0 after.**

| Location | Cell | Ink before → after |
| --- | --- | --- |
| `/careers` role panel | was `col-span-7` 705×1165 → now `col-span-4` | 276px (24%) → columns swapped; the schedule takes the width |
| `/careers` apply rail | `col-span-4` 389×776 | 164px (21%) → **776px (100%)** |
| `/about` positioning | `col-span-3` 294×619 | 17px (3%) → **471px (76%)** |
| `/services/[slug]` capability labels | `col-span-3` 288×197 / 288×409 | 46px each → **197px and 409px (100%)** |
| `/` why-Infosight | `col-span-4` 405×370 | 155px → counter + sheet mark at the foot |
| Footer zone 1, all 9 routes | `col-span-3` 294×318 | ~45px → bracketed with `Est. 2007` at the foot |
| `/quality-policy`, `/about` core values, `/sectors/[slug]` | 294×154 / 294×149 / 405×207 | 17px each → bracketed or filled |

The pattern copied throughout is the home positioning column (405×404, 404px of ink): a label at
the head, a real index or count at the foot, `lg:flex lg:flex-col` + `lg:mt-auto`. No decorative
rules were used to mark any of it.

### Broken things

- **`/sectors/educational-house-of-worship`** rendered a project `<ul>` measuring **1296 × 0px**
  under a heading reading "Every educational & house of worship project". A one-project sector
  consumed its only project as the hero and had nothing left for the grid. Now the sole project is
  shown as the section's record — **739 × 215px** — set against the heading in a 12-column row.
  First attempt repeated the hero photograph in a card 500px below it; corrected by adding
  `media={false}` to `ProjectCard` so the section carries the record, not the picture again.
- **`/projects/high-court-amaravati`** showed "Legislative Assembly, Amaravati" twice, at y=2477
  and y=3410. `regionalPeers()` now takes an `exclude` set of the slugs already shown.

### Finish

- **Project detail scope**: 5 `.chip` elements (31px tall, non-interactive) → one plotted
  `·` line, 389 × 17px. `.chip` is reserved for the interactive filter controls.
- **Closing band**: project routes carried a bespoke `on-dark` 1440×318px block, left-aligned,
  headline at 34px. Now `ContactCTA` — `on-accent` 1440×**387px**, centred, 120px — as on every
  other route. `.on-dark` is once again only on photographic heroes. Crimson gate: project-detail
  went from "0.19% scattered · no band" to "0.01% scattered · 1 band".
- **Core values** existed inline on `/about` (with `border-t` hairlines and `Reveal`) and on
  `/quality-policy` (without either). Extracted to one `CoreValues` component.
- **Card caption baselines**: staggered pair row 1 was 17px out (5004/4987), row 4 was **60px**
  out (7431/7371), the 3-up row bottomed out **39px** ragged. All three now align — row 4 by
  replacing a hand-set `md:pt-24` with `items-end`, the 3-up by a scoped `reserveTitleLines={2}`.
- **Capability matrix footnote**: 1296px at 13px (~215 characters a line) → **533px** via
  `.measure`.
- **Client marks**: rendered 25–56px tall, top-aligned in a 56px box — a 31px vertical spread.
  `place-items-center` + `justify-items-start`: mark centres now agree within 0.5px.
- **Full-bleed card metadata**: 1296px at 10px → **544px**. `.measure-tight` was tried first and
  was wrong — 52ch at 10px is 313px, which throttled every card in the 3-up rows too.
- **`.stat-phrase` at 390px**: `min-height` reserved for bottom-aligning against neighbours that
  do not exist once the row stacks — a 48px box for 30px of text, 17px of dead space above the
  phrase. Now `min-height: 0` below 640px; box **48px → 31px**.
- **Careers form**: the `<select>` rendered the OS chevron and the file input the browser's
  "No file chosen" in system metrics. `appearance-none` + the site's own chevron;
  `color: transparent` on the file input (the filename is already reported in the hint below).
  The one-off 12px Inter hint — the only 12px on the site — is now 11px `.meta`.
- **`/about` positioning lead** ran 851px against home's 739px. The measure classes were not the
  cause: `.measure` (65ch) never bound and `.measure-tight` capped at 840px. The column span was —
  now `col-span-7 col-start-6`, matching home exactly at **739px**.
- **`/about` management** was four identical 300×200px cells at x=72/404/736/1068 on one baseline.
  Now staggered, alternate portraits dropped 80px. See "what broke on the way" below.
- **`/contact` map**: the plate was built at zoom 3 with a ±2-tile margin — a 5×5-tile world map
  framing three pins that occupied under a fifth of it, labelled in Cyrillic, Japanese, Greek and
  Latin. Rebuilt at **zoom 5 with a ±1-tile margin**: 1536×1024, the Gulf–India corridor.
  `scripts/sync-content.ts` gained `--plate-only` so this needs nothing from the client's API.
- **The plate's office pins were `#d50032`** — the red `ART-DIRECTION.md` rules out by name, still
  baked into a generated asset. Now `#D4171E`.

### Type scale

Serif sizes rendered across ten routes: **12 → 9** (167, 120, 115, 95, 72, 69, 52, 34, 24).
`.discipline-title` (~27px, one usage) deleted — the capability index uses `.display-sm`.
`.pull-quote` (~30px) and `.stat-phrase` (~48px) had private clamps landing on sizes used nowhere
else; they now share `.display-sm` and `.display-lg`. Total rendered variants 28 → 25; the
remainder is the `.micro`/`.meta` split, declined below. `ART-DIRECTION.md` and `SKILL.md` updated
to match the code.

## What broke on the way

1. **The sector fix repeated the hero photograph.** Showing the sole project as a normal card put
   the same frame on screen twice ~500px apart. Fixed with `ProjectCard media={false}`.
2. **Widening the management portraits made them soft.** The first C-25 attempt gave the lead
   `col-span-7` (743×495). The three large sources are 893×400, so covering that frame upscales
   ~1.24× — Prasad and Roshan came back visibly soft, Vamsidhar badly so. Reverted to 3-column
   cells (300×200, still a downscale) and broke the baseline instead. `ART-DIRECTION.md` is
   explicit that nothing is asked to fill more width than it has pixels for; this photography is
   the client's and will not improve.
3. **`.measure-tight` on card metadata over-corrected**, throttling 411px cards to 313px. Replaced
   with `max-w-[34rem]`, which binds only on the wide cards.
4. **`text-transparent` on the file input did nothing** until the inline `style` that also set
   `color` was removed — inline style beats the class.
5. **The reframed map did not appear** until `content/office-plate.ts` was updated from 1280×1280
   to 1536×1024 and `.next-audit/cache/images` was cleared.
6. **`check-hero-contrast.mjs` threw once and passed on retry** with identical output — the
   documented CDP flake (`AGENT.md` #6), not a regression.

## NOT done, and why

### CONFLICT — contradicts an instruction; not implemented

- **C-14, delete `StatIcon`.** The client asked for these by name: *"in 2nd img keep icons for
  all"*. Not touched. For the record the review's argument stands on the merits — none of the
  benchmark practices uses a pictogram anywhere, and these are the only illustration on the site —
  but the client's instruction settles it. The cheaper available win in that band is tightening its
  100/92/86px internal gaps, which needs no icon change.
- **C-10 (part), drop the client row's border and white panel.** The review recommended what
  `ClientRow.tsx`'s own comment warns against, and the file bears the comment out: all seven logos
  are fully opaque with white corners (`aldar` `[254,254,254,255]`, `landmark-group`
  `[255,255,255,255]`, …). Removing the `--paper-00` ground would put seven opaque white
  rectangles on the `#F6F4F0` bone band. Only the `place-items-center` half was applied.
- **C-22 (part), cap the mobile hero at 70svh.** `AGENT.md`: *"do not shrink the home hero"* — the
  full-bleed hero is the client's stated requirement and the accepted LCP cost.

### DECIDE — put to the client, answered

- **C-8, fold `.meta` into `.micro`.** Declined; left as-is. Measured on the day: `/projects` fails
  Lighthouse's `font-size` audit at **score 0, 59.2% legible text** (needs ≥60%), naming exactly
  `.micro` (10px), `.meta` (11px) and `.text-[0.6875rem]`. Folding `.meta` **down** moves 333
  instances from 11px to 10px and makes that worse; folding up to 11px does not help either, since
  both are under 12px. The only Lighthouse-positive fold is taking both to 12px, which changes the
  signature 10px plotter register — a direction change, not a cleanup.
- **C-23, `/projects` filter chips as plotted lists.** Declined; kept as chips. These are
  interactive controls, and `SKILL.md` already reserves `.chip` for exactly that. The chip-wall
  precedent applies to non-interactive scope tags, which is what C-5 fixed.
- **C-21, map.** Cropped (done above) rather than replaced with a plotted outline.
- **C-22, per-slide `object-position`.** Not selected. The 390px hero crop keeps ~29% of source
  width; unchanged.
- **D-2 (three grid shapes, rotated) and D-5 (move the disciplines index off home).** Proposals
  only, not executed — see below.

### Does not reproduce — skipped rather than "fixed"

- **C-12, "six distinct inter-section gap values 107–253".** Wrong. Measured from CSS padding, the
  home page's gaps take **three** values: 130 (hero edge), 172, 216, and 202 (CTA edge). The review
  measured *ink deltas* — where text happens to sit inside each section — and counted 173 and 176
  as distinct when both are the same 172px CSS gap. The rhythm is already on a two-step scale.
  No padding was changed.
- **`/projects/[slug]` brief column, 519px "void".** The `<dl>` is `lg:sticky lg:top-32` with a
  comment explaining why. Verified it travels: pinned at 128px in the viewport from document 847
  to 1346. The measurement is a static-capture artifact of a sticky element, not a hole a reader
  sees.
- **`/projects` filter rail, 242px "hole".** It is the second filter group's own 7rem label column
  plus the inter-column gap, an artifact of the `xl:grid-cols-2` split — not empty space.

## Open proposals (not executed)

- **D-2.** 26 of 26 body 12-column grids are two-cell splits. Building a label-rail shape and a
  full-bleed asymmetric shape and rotating them would touch every route's layout.
- **D-5.** `/services` is 3302px and ~980px of it is the home page's capability index verbatim; the
  page says "eight disciplines" in both its h1 and an h2. Moving the index off home would cut
  ~1029px there and let `/services` carry the disciplines expanded with their matrix counts.
  Changes the documented home section rhythm.
- The `.data-face` mono register renders at 10/11/12/13/14/15/52px because it is a family utility
  applied to elements of differing size. Not audited here.

---

# 2026-08-18 (later) — Content restructure + luxury/premium visual pass

Two client requests in one pass: strip the home page to services and projects,
and a systems-level visual tightening. No copy was added, removed or reworded in
the visual pass; the content cuts below were explicitly requested.

## Restructure (client-directed)

- **Hero tagline removed.** `site.tagline` no longer renders. The page `<h1>`
  moved to the capability section's existing heading — `shoot.ts --axe` runs the
  `best-practice` rule set, which includes `page-has-heading-one`, so a page
  with no `<h1>` is a hard gate failure. No new copy was written.
- **Cut:** the "One practice / 47" section (488px, absent from the client's live
  site), the home positioning section (663px — a 483-character paragraph
  repeated verbatim on /about, beside a duplicate of the discipline list
  directly below it), the lead line above Selected work, and `teamCapability`
  on /about.
- **Order:** Hero → Services → Projects → Stats → Clients → Why → CTA.
- **Home 9826px → 8539px (−1287px).** /about 5501 → 5339.
- **Not cut: the /services capability index.** The capability matrix covers only
  6 of the 8 disciplines — Sustainability and Project Management have no project
  records — and its rows are not linked. Removing the index would make two
  disciplines unreachable from that page. The home↔/services overlap is what the
  client's own live site does.

### Cost, measured

Home's Lighthouse `font-size` audit fell from **84.76% → 47.99% legible**
(needs 60%), dropping Best Practices **100 → 96**. Mechanical: the removed
paragraphs were most of home's ≥12px text, so the 10px `.micro` register is now
42% of all text on the page. Same audit `/projects` already fails. The client had
already declined raising the register; left as-is and reported.

## PASS 1 — visual audit, measured across 10 routes

| Dimension | Before | After |
| --- | --- | --- |
| Font weights | 2 (400, 500) | 2 — already compliant |
| Border radius | 1 (2px) | 1 — already compliant |
| Shadows | 0 | 0 — nothing to soften |
| Section padding | 4 | 4 — already compliant |
| **Easings** | **3, dominant one wrong** | **2** |
| **Durations** | **13** | **7** (4 controllable + 3 one-offs) |
| **Type variants** | **36** | **27** |

## PASS 2 — what changed, token by token

- **`--default-transition-timing-function: var(--ease-out-expo)`** and
  **`--default-transition-duration: 300ms`**. Measured before: **775 transitions
  ran Tailwind's default `cubic-bezier(0.4, 0, 0.2, 1)` against 584 on the house
  curve** — the site's own easing was in the minority on its own pages.
  Overriding Tailwind's two defaults moved every utility-driven transition onto
  the house curve without touching a call site. Tailwind's default now appears
  **0 times**.
- **New duration scale:** `--dur-fast: 150ms` · `--dur-hover: 300ms` ·
  `--dur-reveal: 720ms` · `--dur-mask: 900ms`. Nine hard-coded sites tokenised
  (820/980/1000/700/720/900/520/200/140ms) plus `duration-500`/`duration-700`
  utilities folded to `duration-300`. Remaining values are three deliberate
  one-offs for distinct jobs: 1.4s hero crossfade, 9s Ken Burns, 64s marquee.
- **`.data-face` now sets `letter-spacing: 0.14em`.** It was a family-only
  utility, so wherever it landed on an element inheriting body tracking the mono
  rendered with **negative** letter-spacing: 11px mono appeared 189× at +1.54px
  and 143× at −0.176px **from the same class**; 10px mono ran at four positive
  values plus the inherited negative. Every negative-tracking mono instance is
  now gone.
- **`.stat-phrase` tracking** −0.02em → −0.015em, matching `.display-md`, whose
  size it now shares.
- **Hover discipline:** `.hairline::after` moved from `--dur-reveal` (720ms) to
  `--dur-hover` — it draws in response to a pointer, not a scroll. The project
  card arrow changed from `transition-all` with translate+opacity to opacity
  only, so every hover on the site now moves exactly one property.

## The two explicit asks

- **Stats band reduced.** `.stat-figure` clamp(3.5rem, 8vw, 7.5rem) → clamp(3rem,
  6vw, 5.5rem) — **115px → 86px at 1440**. `.stat-figure-sub` 72px → 52px.
  `.stat-phrase` 48px → 34px. Bridge margins and leader shortened, grid gaps
  closed from 12/10 to 10/8. **Section 882px → 747px.**
- **Client row is now a marquee.** The bordered seven-cell box — the most
  template-like object on the page — is replaced by a continuous horizontal
  drift on a white ribbon, edges masked, paused on hover, and completely inert
  under `prefers-reduced-motion` (where it becomes a scrollable static row).
  The white ribbon is load-bearing, not decorative: six of the seven source
  files have an opaque white box baked in, so on the bone band they would show
  as pale rectangles. The second pass is `aria-hidden`, so every string is
  announced exactly once and no copy changed. Edge fade is
  `clamp(1.5rem, 5vw, 6rem)` — a fixed 6rem ate ~50% of a 390px phone.

## PASS 3 — subtract, and what was NOT subtracted

- Removed: the client row's border and panel; one property from the card-arrow
  hover; the `-translate-x-1` offset.
- **NOT removed: the seven stat pictograms.** PASS 3's brief says to delete
  decorative icons that duplicate adjacent text, which these do — the hourglass
  duplicates "Years of Experience". The client asked for them by name (*"in 2nd
  img keep icons for all"*), so they stay. This is the one place the visual
  brief and the client instruction disagree, and the client wins.

## Where the brief was already satisfied, or conflicts

- "Cap font weights at 3" — already 2.
- "One radius scale" — already one value, 2px.
- "Two-layer ambient shadows" — the site has **zero** shadows and the repo bans
  them. Zero is more restrained than a soft shadow; not added.
- "Add a full-page grain overlay" — `.grain-overlay` already exists.
- "Style ::selection and the focus ring" — both already styled.
- "Reduce accent under 5%" — measured 0.01–0.43% scattered.
- **"Roughly double section padding; hero 200px+"** — directly contradicts the
  client's instruction in the same message to make sections smaller and let
  visitors reach projects and services without scrolling past filler. Client
  instruction followed; padding unchanged, stats band reduced.
- **"Narrow the container to 1200/1120px"** — not done. The shell is a settled
  measurement the whole grid, the hero scrim and every capture baseline are
  built on; changing it globally to chase a number is a larger change than this
  pass justifies. Raise it separately if wanted.

## Self-critique

1. *Halve the visual events?* The stats band is the only place with a removable
   half — the seven icons — and it is client-locked.
2. *Any heading loud rather than confident?* No. Every heading is Instrument
   Serif 400; there is no 600/700 anywhere on the site.
3. *Accent more than 3 times in one viewport?* Yes — seven red pictograms in the
   stats band. Area is 0.11%, but the count exceeds the brief. Client-locked.
4. *Any hover moving more than one property?* No, after the card-arrow fix.
5. *Template or art-directed?* The marquee, the plotter register and the
   capability matrix are not template output. The stats band's icon row is.

Gates: axe, contrast, hero-contrast (140), overflow, motion, crimson, images and
explorer all green. Lighthouse `/` 86 · `/projects` 87 · `/services/acoustics` 92
· `/contact` 93 — unchanged from baseline apart from home's BP 100 → 96, recorded
above.

---

# 2026-08-18 (third pass) — "specification document" luxury brief

Worked the seven-pass brief. Roughly half of it was already built or conflicted
with settled client decisions; the rest is below with before → after numbers.

## PASS 0 — verification (the brief said do this first)

- **Headings render once.** No residual `SplitLines` clones on `/`, `/about`,
  `/quality-policy`, `/careers` or `/contact`. Nothing to fix.
- **Header "duplicates" are the responsive pattern** — desktop mega-menu plus
  mobile drawer, both in the DOM, one hidden per viewport. At 390px every
  desktop copy measures 0 visible.
- **The phone finding is real, and it is two separate things.**
  1. `+971 505141005` renders **twice in the footer**, both visible at every
     viewport: once in "Talk to us" (which reads `offices[0]`) and again in the
     Offices list under UAE.
  2. **`content/site.ts` has a genuine data anomaly**: Andhra Pradesh and
     Karnataka carry the *identical* phone `+91 90357 27034` **and** the
     identical email `vamsi@info-sight.net`. Two offices, one contact.
  Neither was changed — both fixes mean removing text or editing client records.
  **Client ask: is one office's number missing from the API?**

## Colour — cooled, without touching the brand red

The brief asked for cool drafting-grey paper and a `#8C1D22` lacquer accent.
Half of that was taken.

- **Paper chroma halved at matched luminance.** `--paper-01` `#fcfbf9 → #fcfbfa`,
  `--paper-02` `#f6f4f0 → #f5f4f2`, `--paper-03` `#efece6 → #eeecea`,
  `--vellum` `#e8e3d9 → #e4e4dc`. Lightness did not move, so every contrast pair
  is preserved — `--accent` still measures **4.52:1** on the worst paper, the
  exact figure ART-DIRECTION.md records.
- **The grain was the real warmth.** `.grain-overlay`'s feColorMatrix ran a warm
  brown `0.14 / 0.11 / 0.09` at 42% over the whole document — that, not the
  tokens, is why the page read as cream. Now neutral `0.12 / 0.12 / 0.12`.
- **Measured effect, same sample method before and after, inside the first
  viewport where the grain actually composites:** paper renders
  `rgb(249.3, 248.0, 245.9)` R−B **3.4** → `rgb(249.1, 248.1, 247.1)` R−B
  **2.0**. Warm cast down 41%, luminance unchanged (249.3 → 249.1).
- **Full neutralisation was modelled and rejected.** At zero chroma the papers
  hold contrast fine, but they strand the warm espresso `.on-dark` band and the
  warm architectural renders — the "two unrelated palettes" failure this ramp
  exists to avoid.
- **`#8C1D22` refused.** The accent is measured from the wordmark `#ED1C24`.
  Substituting a non-brand red is precisely the error that cost this project
  months when `#D50032` was adopted from the old stylesheet.
- `check-contrast.ts`, `layout.tsx` themeColor and the map plate's paper backing
  were all updated in lockstep — AGENT.md trap #10 is that the checker mirrors
  these by hand and will validate the old palette while reporting green.

## The CTA band

- Padding cut **40%** (`clamp(2.75rem, 5vw, 4.5rem)` → `clamp(1.75rem, 2.8vw,
  2.6rem)`); band height **387px → 323px**. The honest figure is −17%, not −40%:
  the band is mostly its 120px headline, not padding.
- Button is now a **hairline white outline** rather than a white fill slab, with
  the fill returning on hover so it still reads as pressable. White ink on
  `--accent-solid` is 4.55:1, the pair the checker already asserts.
- **Ink fill refused** — that would make it a dark content band, which
  ART-DIRECTION.md reserves for photographic heroes, and 73 project routes were
  migrated *onto* the red band last session for exactly this consistency.

## Counters — a real bug, measured

**Instrument Serif ships no tabular figures.** At `.stat-figure` size, `"111"`
renders **56.77px** and `"888"` **104.47px**; disabling `tnum` gives
byte-identical widths, proving the existing `.numeral` declaration is inert on
this face. A counter animating 0 → 500 therefore changed width by ~48px as it
counted. Fixed without adding a font: the figure reserves `Nch` for its final
digit count ("0" is the widest glyph, so it never under-reserves) and centres,
so the surplus splits invisibly.

## PASS 7 — already built

`SheetMarker` already fixes `IS · NN / 07` plus a live section counter to a
corner, is `aria-hidden`, doubles as back-to-top, and respects reduced motion.
It hides below 400px of scroll for a documented reason: at scroll-0 on home it
would collide with the hero's slide ticks. Added the missing third of the brief:
**the footer bar now carries the sheet stamp** (`FooterSheet`), so the numbering
brackets the document top and bottom rather than appearing once mid-page.

## /quality-policy void

**173px → 96px.** The policy table and core values are one continuous bone band,
so the space between them was two section paddings meeting (86 + 86), not an
internal gap. The table's section drops its bottom padding and the core-values
wrapper carries a single 96px step. The brief's alternative — 200px with a
hairline at the midpoint — was rejected: a rule whose only job is to announce a
section is the thing ART-DIRECTION.md removed.
Note `pb-0` did **not** work here: `.section-sm` sets `padding-block` unlayered,
which beats a Tailwind utility. Needed an inline style. Same trap, fourth form.

## Refused, with reasons

- **PASS 2's imagery grade** — `saturate(0.86)` plus an ink multiply is
  desaturation. The client rejected this in their own words; ART-DIRECTION.md
  records that even an 8% `saturate(0.92)` was stripped and says "do not propose
  bringing any of it back". Not implemented, and not implemented quietly under a
  different number.
- **Body font replacement** (Instrument Sans / Geist) — "two families plus a
  data mono, no new font downloads" is a hard guardrail.
- **Deleting the stats glyphs** — the client asked for them by name.
- **Client logos as ink silhouettes at 40%** — seven third parties' trademarks,
  and they are opaque rasters with baked-in white boxes, not vectors. Not
  technically possible without new assets, and not ours to recolour.
- **Page-transition curtain** — AGENT.md bans entrance and loader animations.
- **160/200px section padding, 1200px container** — directly contradicts the
  client's standing instruction from the previous turn to shrink sections so
  visitors reach services and projects faster.
- **Filter pills → plain text** — they are interactive controls; SKILL.md
  reserves `.chip` for exactly that. The client had already decided this.

## Self-critique

1. *Does any red field still shout before the type is read?* Less. The band is
   64px shorter and the button no longer plants a white slab in it. It is still
   a flooded red field — that is the client's brand and the one licensed band.
2. *Do all project images look like one studio?* **No, and they will not.** The
   only lever the brief offered was a grade, which is refused. Crop discipline
   and consistent aspect ratios are doing what can be done.
3. *Any native browser control still visible?* No — the select and file input
   were styled last pass; scrollbar and focus ring were already styled.
4. *Any hover moving more than one property?* No.
5. *Studio or client?* The index system, the capability matrix and the marquee
   read as studio work. The seven-glyph stats row still reads as client work,
   and it is client-locked.

Gates: contrast, axe, hero-contrast (140), overflow, motion, crimson, images,
explorer — all green. Lighthouse `/` 96 · `/projects` 88 · `/services/acoustics`
91 · `/contact` 93 (the `/` figure swings 86–96 between runs; no regression).

## Same day — CTA band de-flooded, floating marker removed

Client instruction: *"keep that section simple. dont use red there. and remove
the 2nd img button."*

- **`ContactCTA` no longer floods.** Was `.on-accent` — `--accent-solid` across
  all seven routes. Now a bone `band-alt` with a top hairline, the 120px line in
  ink, and a ghost button. Height unchanged at ~324px; nothing else moved.
- **`.on-accent` deleted**, not orphaned: 35 lines of CSS (the band, the
  inverted button and its hover) plus 21 lines of `check-contrast.ts`
  assertions, which would otherwise have been validating a colour combination
  the site no longer renders. `--accent-solid` stays live — `.btn-primary`
  fills with it.
- **`SheetMarker` removed** and the file deleted. Its `.sheet-marker` CSS (5
  rule blocks) and its entry in `check-motion.ts` went with it — that entry was
  already dead in the gate, queried but never asserted, so no gate behaviour
  was weakened to make this pass. The mask effect is still asserted present.
- **The index signature survives** in the two places that carry it as structure
  rather than decoration: `SheetRef` at the head of each section, and the
  footer-bar stamp added earlier this session.

**Measured effect on accent coverage:** every route now reports **no band**, and
scattered accent fell to **0.01–0.43%** (home 0.11% → 0.09%).

**One regression the client should know about:** `SheetMarker` doubled as the
site's only back-to-top control, added because routes run past 8,000px. There is
now no way back up except the scrollbar. Offer: a plain text "Back to top" in
the footer bar would restore the function without the floating chip.

Gates after: contrast, axe, hero-contrast (140), overflow, motion, crimson,
images, explorer — all green. Lighthouse `/projects` 87 · `/services/acoustics`
92 · `/contact` 93, unchanged.

## Same day — desktop mega-menu scrolled behind itself

**Reported:** the Services panel "overlapping on the back page … not clearly
moving if that one is opened."

**Reproduced.** The panel is `position: absolute` beneath a `fixed` header, and
nothing dismissed it on scroll. Measured with the panel open: `scrollY 0 → 700`,
so page content slid up *underneath* it and was clipped mid-glyph at the panel's
bottom edge — the capability-matrix footnote rendered as a half-height sliver at
the seam. That is what read as two pages overlapping.

**Not a layering fault.** `elementsFromPoint` at the panel's midpoint returns
its own descendants above the page content (`DIV.col-span-7` → `DIV.shell` →
`DIV.absolute` → `TD.data-face`), and the panel's background computes to an
opaque `rgb(252, 251, 250)`. Painting and stacking were already correct; only
dismissal was missing.

**Fix:** scrolling closes the mega-menu. The mobile drawer locks
`body.overflow`, but locking scroll is the wrong answer for a hover-opened
panel — it traps a visitor who is scrolling precisely to dismiss it. Closing on
scroll is what the gesture means.

Verified as a state machine, not a screenshot: at rest `0px` → hover `520px` →
scroll `0px` → hover again `520px`, so the dismissal is not sticky. 50 header
links remain reachable.

Gates after: axe, contrast, hero-contrast (140), overflow, motion, crimson,
images, explorer — all green.

## Same day — CTA size, services menu, careers cards

Three client requests, each against a reference screenshot of the live site.

### 1. CTA headline reduced

`.cta-title` `clamp(1.75rem, 8.4vw, 7.5rem)` → `clamp(1.5rem, 5.2vw, 4.75rem)`.
Measured at 1440: **120px → 74.88px**, and the line now occupies **677px of the
1440 shell rather than 1236px**. The old clamp was tuned to fill ~85% of the
shell, which is what kept the section reading as a billboard even after the red
field came off.

### 2. Services menu is a menu again

Was a full-width two-column mega-bar with a live preview image. Now a **narrow
anchored dropdown** (304px, under its own nav item, inside the nav item's
existing `relative` wrapper), a plain vertical list, in the **short discipline
names the project records already use**:

Acoustics · Security · SRA · IT / ICT · IBMS · AV · Sustainability & Green
Building · Project Management

Those come from a new `SERVICE_SHORT` map in `lib/content.ts`, which reuses the
exact strings already in `SERVICE_SCOPE`; the two disciplines with no scope tag
(Sustainability, Project Management) keep their full heading, which is what the
client's own menu shows. `short` is **optional** on `ServiceLink` — `CapabilityIndex`
shares that type and renders the full title, so requiring it would have forced an
unused field on that consumer.

**Unplanned win:** the preview panel was loading all eight service images in the
header of *every* page. `check-images.ts` counts fell **24 → 16** on
`/services/acoustics` and **21 → 13** on the project route — exactly eight fewer
per page.

The `preview`/`setPreview` state went with it, and the component's doc comment
was corrected — it still described a two-column mega-menu with a preview image.

**Not taken from the reference:** the eight icons. The site removed decorative
icons that duplicate adjacent text, and a lock glyph beside the word "SECURITY"
is exactly that. Say the word and they go in.

### 3. Careers is a card grid

`RoleList` rebuilt from a stack of full-width accordion rows into **three cards
across** (2 at `sm`, 1 at base), following the client's layout: number, post,
experience and vacancy figures, summary, apply action.

- **Not taken from the reference:** rounded corners, drop shadows, the pink
  field, and the pill-shaped metadata chips. AGENT.md caps card radius at 4px
  and rules out shadows; `.chip` is reserved for the interactive filter controls
  on `/projects`. The card is a hairline box and the two figures sit in the
  plotter register.
- **No new copy.** The reference's "View Details" toggle would have been an
  invented string, so the **post itself is the disclosure button**, keeping
  `aria-expanded` and the labelled region. "Apply Now" stays "Apply for this
  role", the string already in the component.
- The grid row stretches and the action sits in an `mt-auto` wrapper, so the
  buttons align across cards whose summaries differ in length.

Page height `/careers` 3573 → 2687px desktop.

Gates: axe, contrast, hero-contrast (140), overflow, motion, crimson, images,
explorer — all green. Lighthouse `/` 86 · `/projects` 84 · `/services/acoustics`
92 · `/contact` 93 (`/projects` swings 84–88 between runs).

## Same day — /services cut to one block

Client: remove the capability matrix section, and combine the page header with
the disciplines section.

- **Capability matrix section removed.** With it went the
  `{integratedProjectCount} of the {73} projects…` line that headed it, plus the
  section's own sheet reference.
- **Header and index are now one block.** They were two sections whose headings
  said the same thing: an `<h1>` reading "Eight disciplines, one integrated
  design." and, ~500px below it, an `<h2>` reading "The eight disciplines." The
  h2 is gone — this is the duplication flagged in the 2026-08-18 review under
  `/services` Section 3 — and the `01 — 08` counter it carried now annotates the
  list directly, right-aligned over the list's own 8-column span rather than at
  the shell edge where it sat above the reference-project panel instead.
- **`/services` 3302px → 2071px (−1231px).**
- Dead imports removed: `CapabilityMatrix`, `SheetRef`, `SplitLines`, `Figure`,
  `Link`, `indexedProjects`, `integratedProjectCount`.
- **`CapabilityMatrix.tsx` archived to `_audit/removed/`**, following the
  precedent set by `ScopeField.tsx`, rather than deleted outright. It was the
  best-executed component on the site and nothing else consumed it; it still
  compiles and can be dropped back in.

**Worth stating plainly:** this removes the only place on the site where the
discipline × sector counts were plotted. Every figure in it was computed from
the project records, so it was the page's strongest evidence. The client has
seen it and asked for it out; the archive makes that reversible.

Gates: axe, contrast, hero-contrast (140), overflow, motion, crimson, images,
explorer — all green. Lighthouse `/projects` 85 · `/services/acoustics` 91 ·
`/contact` 93.

## Same day — Projects menu, filter selects, Quality removed

### Projects menu now matches Services

The Projects mega-panel (by sector / by discipline / featured / full index, 100
lines) is gone. Both nav items now open the **same anchored dropdown** — one
component, one geometry, one animation. Verified: both measure **304px wide**,
anchored under their own item (Services x=408, Projects x=618). Services lists
the eight disciplines, Projects the six sectors.

Removing the panel orphaned `scopes` and `featured` all the way up the tree:
both props dropped from `Header` and `SiteHeader`, the `FeaturedLink` type
deleted, and `scopeLinks` / `featuredLinks` (and their `featuredProjects`,
`indexedProjects`, `scopeFacets` imports) removed from `layout.tsx`.

### Filter rail is three selects

Was 19 bordered chips across three groups, 218px of control above the first
project card. Now **Category · Country · Region** as selects on one row,
following the client's own filter panel, plus Search. The first project card
moved from **y=888 to y≈530**.

- `appearance-none` with the site's own chevron and hairline underline — the
  reference's grey filled boxes and native chevron would have reintroduced OS
  control chrome and a radius above the 4px cap.
- **Discipline filter removed** at the client's instruction. The `scope` URL
  param went with it; `?sector=`, `?region=`, `?q=` and the new `?country=` all
  still deep-link.
- **Country is new**: 11 countries from `countryFacets`, filtering on
  `p.country` directly, alongside the existing 4-region grouping.
- Honest cost of selects over chips: the counts are no longer visible until a
  dropdown is opened. The chips showed all 19 at once.
- The Search label moved above its field to match the three selects; it had sat
  beside the field on a 7rem margin grid and read as a fourth kind of control.

### Quality removed

`/quality-policy` deleted at the client's instruction, and every reference with
it: the `nav` entry, `sitemap.ts`, the "Our quality policy" link on `/about`,
and the route from `check-overflow.mjs`, `shoot.ts` and `quickshot.ts`.

**Sheet numbering closed up rather than leaving a hole**: Quality was sheet 5,
so `/careers` 6→5, `/contact` 7→6, `SHEET_TOTAL` 7→6. `/projects` now reads
`IS · 04 / 06`. Leaving a gap would have made the drawing-set numbering lie.

**`quality-policy-page.tsx` archived to `_audit/removed/`.** It carried the
policy table — with the capability matrix, one of the two best-drawn components
on the site, and the only place the five quality clauses were plotted.
`qualityPremise` and `qualityPillars` remain in `content/site.ts` as orphaned
exports so the page can be restored from the archive without re-transcribing
copy from the client's bundle.

**Build note:** deleting a route left stale generated types in *two* dist dirs —
`.next-audit/types` and `.next/types` — and `tsconfig.json` includes both, so
the build kept failing on a module that no longer existed. Clearing both plus
`tsconfig.tsbuildinfo` was needed.

Gates: axe, contrast, hero-contrast (140), overflow, motion, crimson, images,
explorer — all green. 99 static pages.

## Same day — logo red everywhere, larger, and the header made opaque

Client: *"the logo should be in red only … increase the size … no white anywhere."*

### Size

`logo.png` is 346×17, and `logo-source.png` beside it is **the same size** —
there is no higher-resolution original on disk, so the ceiling is hard.
Measured against what a 2× display asks for: 168px is the last fully crisp
width (103% coverage), 184px covers 94% (imperceptible), 200px 86% (mild
softening), 220px 79% (visibly soft).

Header **156 → 184px**, footer **180 → 196px** — the top of the imperceptible
band. Verified crisp at `deviceScaleFactor: 2`. Anything larger needs the vector
original, still item 1 on the client-asks list.

### Red, and why the header had to change

Measured behind the wordmark at scroll 0, mark hidden so the reading is the
frame itself:

| Route | red #ED1C24 | white (before) |
| --- | --- | --- |
| `/` | **1.49:1** | 6.18:1 |
| `/about` | **1.91:1** | 7.90:1 |
| `/services/acoustics` | **2.48:1** | 10.25:1 |
| `/sectors/hospitality` | **2.05:1** | 8.48:1 |
| `/projects/high-court-amaravati` | **1.49:1** | 6.18:1 |

3:1 is the floor for a graphic. Red's luminance (0.1896) means it needs a
background either **near-black (L ≤ 0.03)** or **light (L ≥ 0.67)**; the hero
scrim tops out mid-dark, which is why it lands where it does. On `--paper-01`
the same red measures 4.24:1.

So the header is now **opaque paper on every route**, and red measures
**4.06:1 on all five hero routes** (4.24 in theory, less the grain). The
photograph starts beneath the header instead of running behind it.

**What that retired:**
- The `transparent` state and its whole inverse token flip — `--text-primary`,
  `--rule-strong` and `--accent` were all being swapped over heroes. That
  mechanism is what had silently rendered `.btn-ghost` at 1.5:1 on every hero
  route until `check-hero-contrast.mjs` caught it.
- `Logo`'s `inverse` prop and its `brightness(0) invert(1)` filter.
- `overHero`, and with it `SiteHeader` — once `overHero` was dead the component
  was a pass-through wrapper, so `layout.tsx` renders `Header` directly.
- **`.scrim-top`**, all five usages and the rule. Its only job was making header
  content legible over the photograph; with an opaque header it protected
  nothing and left a grey wash across the top of every hero image.
  `.scrim-body`, which carries the hero's own headline, is untouched.

Hero-contrast sampling dropped from 140 to **128 measurements** — the header
elements it used to sample over photography are on paper now, so there is less
to sample, not less rigour.

**Capture note:** `shot-full.mjs` takes a `fullPage` screenshot and the header
is `position: fixed`, so it renders unreliably there — a mobile crop showed the
old white-on-dark header after the change had landed. Verified instead by
reading computed style at 390px: `backgroundColor rgb(252, 251, 250)`,
`filter: none`, 152px wide.

Gates: axe, contrast, hero-contrast (128), overflow, motion, crimson, images,
explorer — all green.

## Same day — header height fixed at 84px

Client: *"maintain the nav bar size only everytime. dont change when scrolling."*

The bar was `height: scrolled ? 68 : 84` — it dropped 16px once past 24px of
scroll, which moved the wordmark and the whole nav mid-read. Now a constant
**84px**.

Verified across scroll positions rather than by eye: `/` and `/projects` at
1440 and 390, sampled at scrollY 0 / 1200 / 4000 — **84px at every one**.

`scrolled` state removed. It had driven the transparent-header logic too, but
that went when the logo turned red, so the height was its last consumer; the
scroll listener stays because it also dismisses the mega-menu. The component's
doc comment still read "Transparent over a hero, solid with a hairline rule once
scrolled" — stale since the opaque-header change, now corrected.

Gates: axe, contrast, hero-contrast (128), overflow, motion, crimson, images,
explorer — all green. CLS 0.000 on all four Lighthouse routes, which is the
number that matters for a header that no longer resizes.

---

# 2026-08-18 (v3) — PASS 0, integrity

Six of the brief's seven integrity items were real and are closed. Two of its
claims did not reproduce; one needs the client.

### 0.1 Index arithmetic — fixed at the source

`SHEETS` in `SheetRef.tsx` was already the source of truth, but pages
**hardcoded** their own number into `PageHeader sheet={N}` while the footer
derived its mark from the map. When `/quality-policy` was removed and the
numbering closed up, the map was updated and the literals were not — so
`/contact` rendered `IS · 07 / 06` in the header against `IS · 06 / 06` in the
footer, and `/careers` `06` against `05`.

New `sheetFor(pathname)` is the single source; `PageHeader` now takes `route`
and derives the number, and all nine in-page `SheetRef` marks derive too. **No
hardcoded sheet number remains anywhere.** Verified across all six pages:
header mark equals footer mark, no numerator above 6.

### 0.2 "MIxed Uses" — corrected at the display layer

Added `statNameOverrides` to `content/overrides.ts`. `content/stats.ts` is
generated by `npm run sync` and keeps the API record verbatim.

**Correction to the brief:** it is not visible on screen. The label renders
under `text-transform: uppercase`, so it always read "MIXED USES". It *was* in
the DOM, the accessibility tree and the RSC payload, which is where a screen
reader and a crawler see it — worth fixing, but not a visual defect.

### 0.3 The 500 / 73 contradiction — NOT changed, needs the client

See the open question at the end of this entry.

### 0.4 Office directions — fixed

All three offices linked to `site.mapQuery`, one generic search, so "Get
directions" under Bangalore opened the same result as Dubai. Each now builds a
maps query from its own address lines. Verified: 3 links, **3 distinct
destinations**.

### 0.5 Empty `<li>` — removed, in two places

`contact/page.tsx` and `services/[slug]/page.tsx` both closed a ruled list with
an empty `<li>` carrying only a border. A list item with no content is
announced as an empty item. Replaced with `last:border-b` on the final real row.

### 0.6 Sectors nav — fixed

It pointed at `/sectors/hospitality`, depositing the visitor inside one
arbitrary child. **Sectors now owns the sector dropdown** — which is what its
name promises — and Projects reverts to a plain link to its own index. `/sectors`
redirects to `/projects`, where every sector is browsable via the Category
filter, so the URL is meaningful without inventing a page and new copy.

### 0.7 Image quality — raised, with a measured cost

`Media` served everything at `q=62`. Now **82 for heroes** (any `priority`
image) and **82 for project cards**; incidental imagery stays at 62. `82` added
to the `qualities` allowlist in `next.config.ts`.

**This broke a gate, and the fix is recorded rather than rationalised.** Less
compression keeps more highlight detail, which lifted the worst-case pixel
behind `/about`'s kicker and dropped it to **4.47:1 against a 4.5 floor**.
`--scrim-floor` raised **0.62 → 0.68** (0.574 remains the arithmetic minimum;
the extra is margin for text set below full opacity), mirrored in
`check-contrast.ts`. Hero contrast back to 128/128.

**Cost:** `/` LCP **4.22s → 4.36s**, Performance 87 → 85. The brief judged that
trade worth it; it is real and now on the record.

**Correction to the brief:** the logo is not requested at `w=768`. It is served
`w=384` for a 184px display — the correct 2× pick, not waste.

### Build note

`_audit/removed/` archives were being typechecked and failed the build on the
old `sheet` prop. Added `_audit/removed` and `_audit/proto-src` to `tsconfig`
`exclude` — archives must not gate the build.

## OPEN — needs the client before anything else ships

**The 500 / 73 contradiction.** `stats.ts` publishes "Projects Delivered: 500"
while the project record holds 73 and the site says "73 projects · 11 countries"
on the same visit. The brief is right that a footnote will not fix it. Both
numbers are the client's own. Resolving it means either correcting the API
figure or scoping the headline so the two never read as the same quantity —
and that is the client's call, not a display decision.

Gates: axe, contrast, hero-contrast (128), overflow, motion, crimson, images,
explorer — all green.

# 2026-08-19 (v3) — PASS 1, colour

The drafting-vellum palette and the lacquer accent, with two corrections where
the brief's own values fail WCAG.

| Token | Was | Now |
| --- | --- | --- |
| `--ink` | — | `#16150f` (new; `--text-primary` aliases it) |
| `--paper-01` | `#fcfbfa` | `#f0eee8` |
| `--paper-02` | `#f5f4f2` | `#e7e4dc` |
| `--paper-03` | `#eeecea` | `#dedbd2` |
| `--vellum` | `#e4e4dc` | `#d3d0c6` |
| `--text-secondary` | `#4a4a50` | `rgb(22 21 15 / 0.66)` |
| `--text-muted` | `#64646c` | `rgb(22 21 15 / 0.62)` |
| `--rule` | `var(--vellum)` | `rgb(22 21 15 / 0.12)` |
| `--rule-mid` | `#d6cec0` | `rgb(22 21 15 / 0.2)` |
| `--rule-strong` | `#8f8778` | `rgb(22 21 15 / 0.48)` |
| `--accent` | `#d4171e` | `#8c1d22` |
| `--accent-solid` | `#e81b23` | `#8c1d22` |
| `--accent-hover` | `#a81219` | `#6f171b` |
| `--color-crimson` | `#d4171e` | `#8c1d22` |
| theme-color | `#fcfbfa` | `#f0eee8` |

**The wordmark stays `#ED1C24`.** It is the client's asset and the one place
the saturated red survives, exactly as the brief specifies.

### Two of the brief's values fail and were changed

- **`--text-3` at `rgba(22,21,15,0.42)` measures 2.66:1** composited on
  `--paper-01` and **2.56:1** on `--paper-03`. The brief assigns it to "every
  index mark, eyebrow and metadata row" — 10–11px text, which needs 4.5:1.
  Shipped at **0.62**, the lowest alpha that clears 4.5 on the deepest paper
  (4.55:1 there, 4.87:1 on the base).
- **`--rule-strong` at 0.42 measures 2.79:1** on `--paper-02` and 2.56:1 on
  `--paper-03`, under the 3:1 a UI boundary needs. Shipped at **0.48**.

Everything else improved: the lacquer reads **7.82:1** on the base paper against
the old red's 4.52:1, and ink is 15.76:1.

### The CTA band

Now `--ink` with a **2px lacquer rule on its top edge** and a hairline white
outline button — `.on-dark` already flips `--rule-strong` to a white alpha, so
`btn-ghost` renders as the outline the brief asks for. White on ink is 18.29:1.
Padding was already cut 40% in an earlier pass; the band measures 279px.

The rule names `--color-crimson` directly rather than `--accent`, because
`.on-dark` lifts `--accent` to a salmon for legibility on espresso and would
have rendered the rule in the wrong colour.

**Note:** lacquer on ink is 2.02:1. As a 2px decorative rule that reads as a
quiet edge, which is the intent — but it is not a legibility-grade separation
and should not be reused for anything that must be seen.

### Accent coverage

Measured after the swap: **0.04–0.35% scattered, no flooded band on any route** —
comfortably under the brief's 4% ceiling. The gate still detects lacquer
(`r−g=111`, `r−b=106` clears its threshold), so the measurement stays honest.

**Cost:** `/projects` Performance 86 → 83, LCP 3.99 → 4.36s, from PASS 0's
q=82 on project cards.

Gates: axe, contrast, hero-contrast (128), overflow, motion, crimson, images,
explorer — all green.

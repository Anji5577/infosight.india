---
name: infosight-design
description: The Infosight website's design system, hard guardrails and UI/UX audit protocol. Use for ANY task in this repo that touches UI, CSS, layout, typography, colour, motion, imagery, copy or components — including new pages, redesigns, visual fixes and design reviews. Load before writing any markup or styles.
---

# Infosight — design system and audit protocol

Warm-paper editorial site for an ELV design consultancy. Next.js 15 · TypeScript · Tailwind 4.
Read `ART-DIRECTION.md` first — it states the attitude every visual decision serves. Then
`AUDIT.md` for what has been done and why, and `REDESIGN-PLAN.md` for open work.

## Step 1: Never break these

These are settled decisions, verified by scripts. Changing one is a deliberate act, not a detail.

| Rule | Detail |
| --- | --- |
| **Invent no facts** | The API stores only `name`, `category`, `country`, `scope_of_work`, `description`, `image`. There is **no** year, client, value, scale, or project type. No project records Sustainability or Project Management. Never imply delivery history the scope data does not support |
| **Real numbers only** | Stats come from the API: 20 · 500 · 250 · 100 · 10+ · GCC & Beyond · 100. Never substitute nicer figures |
| **API contract frozen** | `/api/contact` takes `{name, email, organization, subject, message}` and returns the literal string `success`. `/api/apply` is multipart. The client's admin dashboard writes these shapes |
| **Light only** | No dark theme, no toggle, no `prefers-color-scheme` flip. Dark exists solely as `.on-dark` punctuation |
| **Crimson ≤5%** | Measured per page; currently 0.01–3.67%. The red is the **logo** red family: `--accent` `#D4171E` for text and hairlines, `--accent-solid` `#E81B23` for fills and the flooded band. Never `#D50032` — that was the old site's *text* colour, mistaken for the brand |
| **Two families + data mono** | Instrument Serif (display), Inter (body), system monospace for technical metadata only. No new font downloads |
| **Motion off under reduce** | Every effect must be inert under `prefers-reduced-motion`, verified by `check-motion.ts` |
| **@layer base** | Element resets stay inside it. Unlayered CSS beats layered CSS regardless of specificity and will silently kill every Tailwind margin utility |
| **No** | Emoji · radius >4px on cards · coloured shadows · gradient *backgrounds* · glassmorphism · custom cursor · entrance/loader animation · parallax beyond the one scroll-scrubbed hero · **any filter that desaturates, duotones or hue-shifts a photograph** |
| **prefetch={false}** | On any `<Link>` inside a repeated list. Route prefetching flooded the critical path and cost 7 Lighthouse points |

## Step 2: Use the tokens, never raw hex

Warm paper is the brand. Every colour resolves through a semantic token in `globals.css`.

- **Paper ramp** `--paper-00` #FFFFFF · `--paper-01` #FCFBF9 base · `--paper-02` #F6F4F0 bone ·
  `--paper-03` #EFECE6 · `--vellum` #E8E3D9 hairlines
- **Punctuation** `.on-dark` is espresso `#2B241D` — the dark end of the same warm ramp.
  **Never black**: black beside warm paper reads as two unrelated palettes
- **Accent** `--accent` #D4171E text · `--accent-solid` #E81B23 fills · `.on-dark --accent` #FF7A6E.
  All three sit in the wordmark's hue family; the wordmark itself is #ED1C24 and stays that way
- **Scrim** `--scrim-floor` (0.62, derived) · `--scrim-ink` · `.scrim-body` · `.scrim-top`
- **Type — FOUR heading steps, and a step between two steps is the thing to resist.**
  `.hero-full-title` home opening (~95px) → `.display-page` every h1 (~69px) →
  `.display-lg` every section h2 (~52px) → `.display-md` card and list titles (~34px),
  with `.display-sm` (~24px) for captions, portrait names and list rows.
  `display-xl` was deleted: it sat between page and lg, and h2s using it outranked their own
  page title. `discipline-title` (~27px) was deleted for the same reason — a private clamp for a
  single element, landing between `display-sm` and `display-md`. `.pull-quote` and `.stat-phrase`
  had private clamps at ~30px and ~48px and now share `.display-sm` and `.display-lg`.
  **Nine distinct serif sizes render across the site; check before adding a tenth.**
  Plus `.display-plot` (one accent numeral), `.cta-title`
  (one line at every width) · `.lead` · `.body-lg` · `.margin-label` (13px, margin columns) ·
  `.footer-heading` · `.footer-phone` · `.stat-figure`/`-sub`/`.stat-phrase` · `.stat-icon` ·
  `.micro` (10px plotter register) · `.eyebrow` · `.meta` · `.data-face`
- **Drawing set** `.plot-margin` · `.ghost-numeral` · `.sheet-ref` · `.margin-note` ·
  `.pull-quote` · `.spec-table`. **No decorative rules** — `.dim-rule`, `.accent-rule` and
  `.rule-tick` were removed at the client's request. Borders that *separate* stay; lines that only
  announce a section do not
- **Layout** `.shell` · `.bleed-right` · `.section` · `.frame` · `.media-fill` · `.chip` ·
  `.scroll-x` · `.measure` · `.grain-overlay`
- **Bands** `.band-alt` bone · `.on-accent` red (one per page, the CTA) · `.on-dark` espresso —
  **photographic heroes only**; no content band on this site is dark any more

Reuse existing components before writing new ones: `Figure`, `ProjectCard`, `CapabilityIndex`,
`CapabilityMatrix`, `StatsBand`, `ProjectsExplorer`, `SheetRef`, `Masked`, `SplitLines`,
`Sequence`/`Seq`.

### Traps this system sets

1. **Unlayered CSS beats `@layer utilities`, not just `@layer base`.** A bare class that sets
   `position` will silently defeat Tailwind's `absolute`, collapsing a full-bleed layer to zero
   height. `.media-fill` exists for that reason. This has bitten three times in three forms.
2. **`check-contrast.ts` mirrors the tokens by hand.** Change a colour in `globals.css` and not
   there, and the checker validates the old palette while reporting green.
3. **A scrim tied to a percentage of its hero will drift.** Bind it to the text block — see
   `.scrim-body`. The failure mode is silent and only visible on the one photograph that is bright
   in the wrong place.

## Step 3: Design judgement

The direction is **full-colour architectural photography carried by monumental serif and 10px
plotter metadata against warm paper**. `ART-DIRECTION.md` is the authority; this is the summary.

> **Photography is in colour, and that is settled.** An earlier pass duotoned every image to
> espresso-and-bone under a halftone screen and made it the site's signature. The client rejected
> it explicitly: *"i need previous home and color images in all sections and photos i dont want
> black & white images"*. Nothing in `globals.css` may desaturate, duotone or hue-shift an image —
> including the 8% `saturate(0.92)` that predated the duotone. Do not propose bringing any of it
> back, in whole or in part. If mismatched sources need unifying, use crop, scale, sequencing and
> typography.

> **The restraint doctrine that used to sit here is retired.** It read "quiet confidence", "the
> work authenticates itself", with LERA and schlaich bergermann as anchors. It produced a site that
> passed every script and was completely unmemorable, and the client said so three times. The
> guardrails in Step 1 are unchanged and still binding. What is gone is the habit of resolving
> every *judgement* call toward the safest available option. Systems prevent ugliness; attitude
> creates memorability, and only one of those was being done.

- **Violent scale contrast, on a strict scale.** Four heading steps, listed in Step 2. Every
  section h2 is the same size on every page; when they drifted, `/services` ended up with an h2
  larger than its own h1
- **No decorative rules anywhere.** `.dim-rule`, `.accent-rule` and `.rule-tick` are gone —
  definitions and all 45 usages. A border that separates two things a reader must tell apart
  stays; a line whose only job was to announce a section does not
- **Contrast over photography is carried by the scrim, and the scrim is bound to the text block.**
  `.scrim-body` reaches `--scrim-floor` at a fixed 7rem from the top of the block it sits on. Never
  tie a scrim to a percentage of the hero: it has to be re-tuned every time a headline wraps, and
  when it drifts the failure is silent — white type on a bright sky with every gate green
- **The headline is sized so the scrim does not eat the frame.** At three lines the hero text block
  covered 84% of the photograph. Two lines leaves the top ~40% clear. A composition constraint, not
  a taste one
- **Composed, not vacant.** Empty space is marked by a label, an index or sheet coordinates —
  never by a rule, and never left blank. Unlabelled blankness reads as unfinished, not luxurious
- **Editorial, not carded.** Asymmetric 12-column compositions. Never a uniform 3-column grid
- **Description, not marketing.** Cut any heading that praises rather than states
- **Choreography, not element fades.** `Sequence` + `Seq` fire once from the container and hand
  each member an index. Independent per-element reveals read as "animated"; a cascade reads as
  directed

### Two rules deliberately loosened

Both were self-imposed by an earlier pass, not client constraints.

- **Crimson ≤5%** stays as a ceiling, but is now spent: the home page measures **3.6%**, against
  0.01–0.38% before. One crimson-flooded band per page (`.on-accent`) is licensed where the
  direction calls for it
- **"No gradients"** is narrowed, not lifted: scrims over photography are gradients and are
  load-bearing. Gradient *backgrounds* — decorative colour ramps — remain banned

### Photography is the client's, in their colour

The sources are uneven and will not improve — five hero slides under 1200px are excluded by
`fullBleedHeroSlides()`, one portrait is 70×90. Design around it with crop discipline, slot sizing
and type carrying the composition. **Never by reprocessing the image.** Prototype compositions as
flat HTML before building them (`scripts/shot-proto.mjs`, sources in `_audit/proto-src/`).

## Step 4: Verify — never claim a result you did not measure

Audit builds run in their own dist dir; building into `.next` while `next dev` serves the preview
corrupts the dev module graph.

```bash
npm run build:audit && npm run start:audit          # .next-audit on port 4399
lsof -ti tcp:4399 | xargs -r kill -9                # pkill does NOT match it
```

Then, with `BASE=http://127.0.0.1:4399`:

| Script | Gate |
| --- | --- |
| `scripts/shoot.ts --axe` | zero violations, all routes |
| `scripts/check-contrast.ts` | every token pair clears AA (no server needed) |
| `scripts/check-motion.ts` | effects present normally, inert under reduce |
| `scripts/check-overflow.mjs` | no horizontal overflow 360→2560 |
| `scripts/shoot.ts --crimson` | accent under 5% |
| `scripts/check-images.ts` | all images local, none broken |
| `scripts/check-explorer.mjs` | project index filters, search, deep links |
| `node scripts/check-hero-contrast.mjs` | hero text over live photography, every slide, both viewports |
| `node scripts/check-lighthouse.mjs` | A/BP/SEO ≥95, CLS <0.02. **Plain node — tsx breaks it** |

`check-hero-contrast.mjs` is the one that matters after any change to a hero, a scrim or a
headline. Arithmetic proves the scrim is strong enough; only sampling proves it is actually
*underneath* the text. It found a headline at 1.5:1 that four other green gates had missed.

Known accepted miss: **LCP <2.0s is not met** under Lighthouse's simulated 1.6 Mbps mobile
profile, because every LCP element is a full-bleed architectural photograph by design. Do not
degrade imagery chasing it — q=50 was tested and moved LCP 0.05s, and shrinking the home hero to
win 10 Lighthouse points is what produced a composition the client rejected.

## Step 5: Review honestly

After visual work, capture and actually look:

```bash
W=1440 H=900 TAG=1440 OUT=_audit/look node scripts/shot-full.mjs / /about /projects
node scripts/slice.mjs _audit/look/home-1440.png _audit/slice 1500
node scripts/shot-sel.mjs "/route" "name" "text:section heading"
```

Name the three weakest moments in specific terms — not "needs polish" — fix them, and repeat until
you cannot name a fourth. Screenshot captures must keep a realistic viewport; growing it to
document height inflates every `svh` hero and makes the review meaningless. Force `[data-reveal]`,
`[data-mask]` and `[data-split]` to `shown` or revealed content photographs as blank space.

**Prototype before building.** Three hero compositions and four image treatments were compared as
flat HTML in minutes (`scripts/shot-proto.mjs`, sources in `_audit/proto-src/`). Two of the three
heroes were rejected on evidence — one of them on measured contrast. Iterating on the first idea
inside the app instead would have cost hours and produced a worse result.

**Push each move too far, then pull back.** The recorded failure mode on this project is stopping
short, not overshooting.

Report what failed with its output. Never state a gate passed without running it. And passing every
gate is necessary and nowhere near sufficient — the last question is always whether the page would
sit in an Awwwards gallery beside `dhk.co.za`, `k95.it` and `heatherwick.com`.

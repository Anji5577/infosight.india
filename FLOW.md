# FLOW.md — how the project is built and how work moves

## Content flow

The client's live API is the single source of truth. Nothing is hand-typed that could be fetched.

```
https://infosightapi.emedha.in/api/*
            │
            ▼
   scripts/sync-content.ts        ← npm run sync
            │
            ├─ fetches 7 endpoints, falls back to _source-snapshot/ if any is down
            ├─ downloads every image into public/media (WebP + derivatives + LQIP)
            ├─ upscales portrait-vamsidhar 4× (Lanczos + unsharp) — 70×90 source
            ├─ renders the office locator plate from OSM tiles
            └─ asserts record counts, exits non-zero on drift
            │
            ▼
   content/*.ts  (generated — do not hand-edit)
   projects · services · clients · hero · stats · careers · portraits · office-plate
            │
            ▼
   content/overrides.ts     display-layer corrections, API untouched
   content/site.ts          static copy transcribed from the legacy JS bundle
   content/service-imagery.ts  discipline → project photograph mapping
            │
            ▼
   src/lib/content.ts       the ONLY module pages read from
                            applies overrides, derives facets, sectors, matrix
            │
            ▼
   src/app/**               99 static pages
```

**Rule:** pages import from `src/lib/content.ts`, never from `content/projects.ts` directly.
The overrides are applied there and would otherwise be bypassed silently.

### Refreshing content

```bash
npm run sync              # live fetch, snapshot fallback
npm run sync -- --offline # snapshot only
```

The build throws if the project count is not 73, and `sync` exits non-zero if any endpoint drifts
from the verified counts. Both are intentional — content drift should be a loud failure.

## Data corrections

All display-layer only, in `content/overrides.ts`. The API is never written to.

| Record | Stored | Rendered | Why |
| --- | --- | --- | --- |
| Al Areen Palace | `Acosutics` | `Acoustics` | Misspelling |
| Golden Triangle | `" Golden Triangle Project"` | trimmed | Leading space broke sorting and the slug |
| Legislative Assembly | `Hospitality` | `Corporate & Government` | It is a state legislature |

These become no-ops the moment the client fixes them upstream.

## Build and serve

Two separate build outputs, deliberately. **This matters.**

```bash
npm run dev            # .next        — preview on :4321
npm run build:audit    # .next-audit  — never touches the dev server
npm run start:audit    # serves .next-audit on :4399
```

Building into `.next` while `next dev` runs corrupts the dev module graph and blanks every page.

## Verification harness

Everything takes `BASE=http://127.0.0.1:4399`. Nothing is claimed without running it.

| Script | Gate | Runner |
| --- | --- | --- |
| `shoot.ts --axe` | zero violations, all routes | tsx |
| `shoot.ts --crimson` | accent coverage under 5% | tsx |
| `shoot.ts --viewports` | full 8-breakpoint sweep (slow) | tsx |
| `check-overflow.mjs` | focused overflow check, two passes (fast) | node |
| `check-contrast.ts` | every token pair vs AA, plus the derived scrim floor — no server needed | tsx |
| `check-hero-contrast.mjs` | hero text sampled against live photography, every slide | node |
| `check-motion.ts` | effects present normally, inert under reduce | tsx |
| `check-images.ts` | all images local, none broken | tsx |
| `check-explorer.mjs` | project index filters, search, deep links | node |
| `check-lighthouse.mjs` | A/BP/SEO ≥95, CLS <0.02 | **node only** |
| `quickshot.ts` / `shot-sel.mjs` / `shot-mobile.mjs` | review captures | tsx / node |
| `shot-full.mjs` + `slice.mjs` | whole-route captures, sliced for review | node |
| `shot-proto.mjs` | flat-HTML design prototypes, sources in `_audit/proto-src/` | node |

`check-overflow.mjs` runs **two** passes. The first is document scroll width; the second looks for
elements wider than their own box, because `body { overflow-x: clip }` hides real overflow from the
first. Do not simplify it back to one — a caption ran off a 390px phone with the single-pass check
reporting a clean page.

`check-contrast.ts` mirrors the tokens from `globals.css`. **If you change a colour, update both**
or the checker silently validates the old palette.

## How a change moves

```
1. Load the skill        .claude/skills/infosight-design/SKILL.md
2. Measure               capture or script the current state — do not trust memory
3. Change                reuse existing components before writing new ones
4. Build                 npm run build:audit
5. Serve                 kill :4399 by port, then npm run start:audit
6. Gate                  axe · contrast · motion · overflow · crimson
7. Look                  shot-sel.mjs, then name the 3 weakest moments and fix
8. Record                append to AUDIT.md — what changed, what broke, what you did NOT do
```

Step 8 is not optional. `AUDIT.md` is why this project has not repeated a mistake.

## Motion architecture

Deliberately ~3KB, not the ~120KB GSAP + ScrollTrigger + OGL stack the reference sites run.

| Effect | Implementation |
| --- | --- |
| Inertial scroll | Lenis, disabled under reduce and on coarse pointers |
| Heading reveals | `SplitLines` — splits on real rendered line breaks, re-splits on resize |
| Image reveals | `Masked` — clip-path inset, bottom-to-top |
| Hero parallax | Native CSS `animation-timeline: view()`, no JS fallback |
| Page entry | `app/template.tsx`, 240ms |
| Hero slideshow | rAF against a timestamp, not `setInterval` — survives backgrounding and bfcache |

Every one must be inert under `prefers-reduced-motion`, asserted in both directions.

# HANDOFF.md — state as of 2026-08-19

## ⬛ v1.0 — the approved baseline, and how to get back to it

The client signed this version off on 2026-08-18 before the next round of
changes. It is marked two ways, both on GitHub, both pointing at commit
`a106424`:

| Mark | What it is |
| --- | --- |
| tag `v1.0` | Immutable pointer. The safest reference — it does not move. |
| branch `v1.0-stable` | A branch at the same commit, so the version stays browsable on GitHub and survives even if `main` is force-pushed. |

**Look at it without changing anything:**

```bash
git checkout v1.0        # detached HEAD — look around freely
git checkout main        # come straight back
```

**Compare what has changed since:**

```bash
git diff v1.0 --stat     # files changed since the baseline
git log --oneline v1.0..main
```

**Restore it — three options, least destructive first.**

1. *Recover one file* (the usual case — a later change broke one component):

   ```bash
   git checkout v1.0 -- src/components/Header.tsx
   ```

2. *Undo everything since, keeping the history* — safe on a shared repo:

   ```bash
   git revert --no-commit v1.0..HEAD && git commit -m "Revert to v1.0"
   ```

3. *Reset `main` back to the baseline* — rewrites history, only if nothing
   after v1.0 is worth keeping:

   ```bash
   git reset --hard v1.0 && git push --force-with-lease origin main
   ```

After any of these: `npm install && npm run build:audit`, then run the gates in
Step 4 of `.claude/skills/infosight-design/SKILL.md`.

**Before starting the next round**, work on a branch so `main` always holds
something known-good:

```bash
git checkout -b v2
```


Read `AGENT.md` first, then `ART-DIRECTION.md`, then `FLOW.md`. This file is only *where things
stand*.

## The one thing you must not undo

**Photography is in full colour, and the client decided that.** An earlier pass duotoned every
image to espresso-and-bone under a halftone screen; the client saw it and rejected it in their own
words. Nothing in `globals.css` may desaturate, duotone or hue-shift an image. Do not propose a
compromise version. `ART-DIRECTION.md` has the reasoning and what replaced the job the treatment
was doing.

## Green right now

All measured on the current build, not assumed:

| Gate | Result |
| --- | --- |
| axe-core, all routes | **zero violations** |
| Token contrast | **all pairs clear AA** on the drafting-vellum palette |
| **Hero text over live photography** | **128/128 clear AA** — every slide, 1440 and 390 |
| Motion under `prefers-reduced-motion` | **all effects inert**; present without it |
| Horizontal overflow 360→2560 | **none**, both passes |
| Accent | **0.04–0.35% scattered · no flooded band on any route** |
| Images / project explorer | intact; filters, search and deep links behave |
| CLS | **0.000** every route |
| Build | **99 static pages**, zero TS errors |
| Lighthouse A / SEO | **100 / 100** |
| Lighthouse BP | 100, except **96 on `/` and `/projects`** — the 10–11px metadata register trips the `font-size` audit. A design decision, not a bug; see the note under "Blocked on the client" |
| Lighthouse Performance | 83–94 |
| LCP | 3.0–4.4s — **known accepted miss**, see `AGENT.md`. Rose ~0.14s when hero and card imagery went to q=82 |

**Page heights @1440:** home 8394 · about 4994 · services 2035 · projects 7499 ·
careers 2650 · contact 2512.

## Shipped since v1.0

`v1.0` (`a106424`) is the client-approved baseline — see the top of this file
for how to return to it. Since then:

- **PASS 0, integrity.** Sheet numbering derives from one `sheetFor(pathname)`;
  no page states its own number. All six pages verified header mark = footer
  mark, no numerator over 6. Per-office maps queries (3 links, 3 destinations).
  Empty `<li>`s removed from two ruled lists. Sectors nav owns the sector menu
  instead of linking into `/sectors/hospitality`; `/sectors` redirects to the
  index. Hero and project imagery raised to **q=82**. `"MIxed Uses"` corrected
  via `statNameOverrides` — it was in the a11y tree, never on screen.
- **PASS 1, colour.** Drafting-vellum paper (`#f0eee8 / #e7e4dc / #dedbd2`),
  ink `#16150f`, lacquer accent `#8c1d22` everywhere but the wordmark, which
  stays `#ED1C24`. Secondary/tertiary text and every rule are ink at alpha.
  CTA band on ink with a 2px lacquer top rule and a hairline outline button.

## Traps that keep recurring in this codebase

1. **Unlayered CSS beats `@layer utilities`, not just `@layer base`.** A bare class that sets
   `position` defeats Tailwind's `absolute` and collapses a full-bleed layer to zero height.
   `.media-fill` exists for that reason. Third occurrence, third different form.
2. **`overflow-x: clip` on the body hides real overflow from `scrollWidth`.** `check-overflow.mjs`
   runs a second pass for this. Do not simplify it back to one.

3. **A scrim tied to a percentage of its hero will drift.** Bind it to the text block —
   `.scrim-body` reaches its floor at a fixed distance from the top of the block it sits on. The
   failure is silent and only shows on the one photograph that is bright in the wrong place.
4. **Deleting a route leaves stale generated types in TWO dist dirs.** `tsconfig.json` includes
   both `.next/types` and `.next-audit/types`, so a build keeps failing on a module that no longer
   exists until both are cleared along with `tsconfig.tsbuildinfo`. `_audit/removed` and
   `_audit/proto-src` are now in `exclude` so archived components cannot gate the build.
5. **`check-contrast.ts` mirrors the tokens by hand.** Change a colour in `globals.css` and not
   there and it validates the old palette while reporting green. Alpha tokens are mirrored as
   their worst-case composite over `--paper-03`.
6. **Full-page screenshots are unreliable for `position: fixed` elements.** The header and the
   grain overlay render only in the first viewport, so a `shot-full.mjs` crop can show a stale
   header long after the change landed. Verify fixed chrome by reading computed style instead.

## Next up, in order

The v3 brief ran to eight passes. PASS 0 and PASS 1 shipped. The rest splits
three ways, and the split matters more than the list.

### A. Genuinely open — no conflict, ready to build

1. **PASS 5, remaining defaults.** The `/contact` map plate is still an OSM
   raster carrying OSM's blue and green into the palette — re-export monochrome
   (CARTO Positron, or Mapbox desaturated) and recolour the markers `--accent`.
   Custom scrollbar. `::selection` as ink-on-paper. Focus ring at 1px lacquer,
   offset 3. Sector country lists still carry underlines that read as broken
   links.
2. **PASS 6, space.** The 8px scale, and the rule that matters: tighten
   label→value and heading→subhead to 12px while opening group→group to 96px+.
   **Do not** apply the brief's 160/200px section padding — see C below.
3. **PASS 7, motion.** Line-mask reveal on display headings only; everything
   else opacity + 8px translate, once. Counters ease-out 1400ms. The curve and
   the duration scale are already unified — verify before changing anything.
4. **PASS 8, one table language.** The About sector table is the reference:
   hairline dividers, mono column heads, tabular figures, generous row height.
   The careers cards, the projects filter row and the offices list adopt it.

### B. Blocked on a decision

5. **The 500 / 73 contradiction (PASS 0.3).** `stats.ts` publishes "Projects
   Delivered: 500" while the record holds 73 and the site says "73 projects ·
   11 countries" on the same visit. Both figures are the client's. A footnote
   will not fix it. **The client was going to check.** Nothing else in PASS 0
   is outstanding.

### C. Conflicts — do NOT implement without the client saying so explicitly

Each of these reverses a decision the client or the site owner made, in their
own words, in the last few sessions. They are listed so the next session does
not quietly re-litigate them.

6. **PASS 2, the imagery grade.** `saturate(0.86)` plus an ink multiply is
   desaturation, and the portrait duotone is the same thing. The client rejected
   this explicitly — see "The one thing you must not undo" above.
7. **PASS 3, kill the marquee.** The client asked for the scrolling client
   strip. The `--ink` silhouette treatment is also not possible: the logos are
   opaque rasters with baked-in white boxes, not vectors, and they are seven
   other companies' trademarks.
8. **PASS 4, replace the body sans.** A third family breaks "two families plus
   a data mono, no new font downloads."
9. **PASS 8's index rail.** `SheetMarker` was removed at the client's request.
   The numbering already persists via `SheetRef` per section and `FooterSheet`
   in the footer bar.
10. **PASS 5's stat glyphs** (client asked to keep) and **filter pills** (they
    are selects now, not pills). **PASS 6's 160/200px padding** contradicts the
    standing instruction to keep sections compact so visitors reach services and
    projects without scrolling past filler.

### D. Older items still true

11. **The 10–11px metadata register vs Lighthouse.** `/` and `/projects` score
    96 BP because >40% of their text is under 12px. Folding `.meta` into
    `.micro` makes it worse; only taking both to 12px helps, and that changes
    the plotter register the direction is built on. Asked and declined twice.
12. **`/services/[slug]`** could take the featured-project treatment the sector
    pages have.
13. **Row-hover imagery** on the About sector table, never built.
14. **The mobile home hero keeps ~29% of its source width** at 390px. A
    per-slide `object-position` would fix the crop; capping the hero height
    would not, as full-bleed is the client's requirement.

## Reviewing this site — read `_audit/README.md` first

**Captures are written to `_audit/YYYY-MM-DD/`, dated at run time.** A long session can roll over
midnight and leave you cropping yesterday's PNG while the live DOM says something else. Check the
folder date before trusting an image; when a screenshot and a computed style disagree, the
computed style is right.

An external UI/UX review was written against four-day-old screenshots sitting loose in `_audit/`
and reported `/projects` as 46,793px when the live build measured 9,051px. Every one of its
"critical defects" was already fixed. Captures now live in `_audit/YYYY-MM-DD/`; anything in
`_audit/archive/` is historical and must never be cited as current.

## What could not be done, stated plainly

**The pre-art-direction home page was lost before this repo existed.** At the time there was no
version control and no page backup on disk, and `src/app/page.tsx` had been overwritten. What was
rebuilt is what the client's message described, not a reconstruction from memory presented as the
original. **This is now a git repository and that class of loss cannot happen again** — see the
v1.0 baseline at the top of this file.

**Archived, restorable, in `_audit/removed/`** — each was removed at the client's request and each
still compiles:

| File | Was |
| --- | --- |
| `CapabilityMatrix.tsx` | Disciplines × sectors with real project counts. Covers 6 of 8 disciplines — Sustainability and Project Management carry no scope tags |
| `quality-policy-page.tsx` | The `/quality-policy` route and its clause table. `qualityPremise` and `qualityPillars` remain exported in `content/site.ts` so it can be restored without re-transcribing copy |
| `ScopeField.tsx` | Discipline × project field and the INFOSIGHT masthead built from the same boxes |

These are excluded from `tsconfig` so they cannot gate a build.

## Blocked on the client — nothing here is a code problem

| # | Ask | Consequence if unmet |
| --- | --- | --- |
| 0 | **The 500 / 73 figure.** Is "Projects Delivered: 500" a wider count than the 73 published records, or is it wrong? | The two numbers contradict each other on the same visit. Highest-priority open item |
| 1 | **Vector logo** | `logo.png` and `logo-source.png` are both 346×17. 168px is the last fully crisp width at 2×; the header runs 184px (94% coverage, imperceptible) and beyond ~200px it softens visibly. The mark is red on every route now, so nothing is recoloured in CSS |
| 2 | **Transparent client logo files** | Six of the seven marks have white boxes baked in. Worked around with a white ground; `mix-blend-mode: multiply` would clean those six and destroy Emaar's inverted mark |
| 3 | **Vamsidhar's portrait** | 70×90px source, upscaled 4×; always softer than the other three |
| 4 | **Hero photography ≥2560px** | Five slides still excluded from rotation as too small |
| 5 | **Sign-off on project photography** replacing their stock service images | Currently swapped, logged in `AUDIT.md` |
| 6 | **Six project fields** — year, client, building type, floor area, value, team credits | Blocks the single biggest remaining upgrade |
| 7 | **Scope records for Sustainability & Project Management** | Those two disciplines have no project figures anywhere |
| 8 | Source fixes for `Acosutics`, `" Golden Triangle Project"`, Legislative Assembly category | Handled by display overrides that can then be deleted |

## Continuing in a new session

Paste this to pick up exactly where this one stopped:

```
Continue the Infosight site at ~/Desktop/infosight_india.

Read HANDOFF.md first, then AGENT.md and ART-DIRECTION.md. The current state,
what is green, and what is open are all in HANDOFF.md — do not re-derive them
from screenshots.

Work "Next up" section A, in order, one item at a time. After each item:
rebuild with `npm run build:audit`, restart on :4399, and run every gate in
Step 4 of .claude/skills/infosight-design/SKILL.md. Report before -> after
numbers from commands you actually ran; do not report a fix without a
measurement. Commit each item separately and push.

Do NOT touch anything in "Next up" section C without asking me first — those
reverse decisions the client already made.

The client-approved baseline is tag v1.0. If anything goes wrong, HANDOFF.md
opens with three restore paths.
```

## Where things live

Preview `npm run dev` → :4321 · Audit `npm run build:audit && npm run start:audit` → :4399

Art direction in `ART-DIRECTION.md`. Long record in `AUDIT.md`. Measured audit and plan in
`UX-AUDIT.md`. Reference research in `REFERENCES.md`. Brief-vs-reality analysis in
`REDESIGN-PLAN.md`. Prototype sources in `_audit/proto-src/`.

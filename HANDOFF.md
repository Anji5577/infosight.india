# HANDOFF.md — state as of 2026-08-19 (v3 session, section A complete)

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
| Accent | **0.12–0.44% scattered · no flooded band on any route.** Fell to 0.01–0.35% when the CTA band's lacquer top rule came off with the ink field, then rose again when its button went from ghost to filled |
| Images / project explorer | intact; filters, search and deep links behave |
| CLS | **0.000** every route |
| Build | **99 static pages**, zero TS errors |
| Lighthouse A / SEO | **100 / 100** |
| Lighthouse BP | 100, except **96 on `/` and `/projects`** — the 10–11px metadata register trips the `font-size` audit. A design decision, not a bug; see the note under "Blocked on the client" |
| Lighthouse Performance | 83–94 |
| LCP | 3.0–4.4s — **known accepted miss**, see `AGENT.md`. `/contact` 3.01 · `/services/acoustics` 3.39–3.55 · `/projects` 4.36. **`/` is bimodal at 2.93s or 4.36s** between runs, depending on which of the eight hero photographs wins the LCP race — a single Lighthouse run of the home page is not evidence of anything |

**Page heights @1440:** home 8369 · about 5191 · services 2030 · projects 7409 ·
careers 2495 · contact 2488.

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
- **PASS 5, remaining defaults.** The `/contact` office plate was a full-colour
  OSM raster — **42.08% chromatic**, now **0.037%**. It is not filtered but
  re-drawn: pixels are classified on blue-leading-red and painted with the
  paper tokens, so OSM's palette AND its several hundred place labels in six
  scripts both go, leaving the Gulf–India coastline and three lacquer marks.
  `::selection` is ink on paper, inverted under `.on-dark`. Focus ring 1px
  lacquer at offset 3, and **never removed** — five form controls were setting
  `outline-none`. Scrollbar is a paper track and an ink thumb. Sector country
  lists closed.
- **PASS 6, space.** One relationship, one value. label→value ran at nine
  different gaps (4/8/12/16/20/24/32/36/40px) and heading→subhead at five
  (0/6/12/20/32px); both are **12px** across 32 call sites. About's margin
  column opened from 40px to **96px** between its two unrelated groups. The
  brief's 160/200px section padding was deliberately NOT applied.
- **PASS 7, motion.** Rise 20px/22px → **8px**; reveal 720ms → **600ms**;
  stagger 70/80/85/90 → **80ms** everywhere; the line mask dropped a redundant
  second timeline (it ran opacity at 600ms under a transform at 900ms); `.btn`
  moved off its hard-coded 240ms quint, so `--ease-out-quint` now appears
  exactly once, in the page-enter keyframe, as globals.css always claimed.
  Counters verified already correct and left alone.
- **Client reverts, after review of the above.** Two things were put back and
  they must not be "re-fixed" by a later session without being asked:
  - **The closing CTA band is v1.0 again** — `band-alt` bone paper with a
    hairline top rule, not PASS 5's ink field with the 2px lacquer rule. The
    button markup never changed and never needed to: `btn btn-ghost` resolves
    to a white outline inside `.on-dark` and to an ink outline on `band-alt`,
    so restoring the ground restored the button, which is what was being
    pointed at. This section has now been three things — crimson flood, quiet
    paper, ink — and the client has chosen quiet paper twice.
  - **The careers roles are the v1.0 cards again**, not the ruled schedule
    below. `RoleList.tsx` is a straight `git checkout v1.0 --` of that file,
    with one change on top: the card ground is `--paper-02`, not the
    `--paper-00` pure white it had in v1.0. White was the one plain-white
    surface on a site whose whole ground is warm, and it read as a different
    sheet laid on the page. Both text colours used inside are already asserted
    against `--paper-02` in `check-contrast.ts`.
  - **The closing CTA button is `btn-primary`, filled.** On the quiet paper
    band the ghost outline was the same weight as the hairline above it and
    read as a caption rather than the action. It is now the same fill the two
    form Submit buttons use, so the primary action looks like itself
    everywhere. This is what took scattered accent from 0.01–0.35% back up to
    0.12–0.44%.
- **PASS 8, one table language.** *(The careers half of this was reverted —
  see above. The reference-table fix, the four closed lists, the projects
  filter row and the offices list all stand.)* `.spec-table`'s own column heads were Inter
  on a site whose every other label is mono — fixed first, since the reference
  has to be right before anything copies it. Its rules are now `.ruled` /
  `.ruled-row` / `.ruled-row-lg`. **Four** lists were drawing a rule above
  every row and none below the last; all four are closed. The careers cards
  became a ruled schedule on the reference's grid, the projects filter row went
  from three-selects-plus-an-orphan to four controls on one row, and the
  offices list took the reference's accent ordinal column.

## Traps that keep recurring in this codebase

0. **Next's optimized-image cache survives a rebuild.** `public/media/*` was
   correct on disk and `/_next/image` kept serving the previous bytes through
   `npm run build:audit`. `rm -rf .next-audit/cache/images` before believing a
   screenshot of any image you just regenerated — and measure the OPTIMIZED
   output, not the source file.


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
6. **Two mechanisms for one scrollbar cancel each other.** `scrollbar-color`
   inherits, so setting it on `html` reaches every scroller — and a scroller
   with a non-auto `scrollbar-color` makes Chromium ignore its
   `::-webkit-scrollbar` pseudo-elements entirely. The webkit block sits behind
   `@supports not (scrollbar-width: thin)` so exactly one is live per engine.
   Note also that macOS overlay scrollbars reserve no layout width, so the
   gutter cannot be measured on this machine at all.
7. **Tailwind's `transition-colors` includes `outline-color`.** Any focus ring
   on an element carrying it animates from `currentcolor` — the ring appears
   near-black and crossfades to the accent over 300ms. A focus indicator must
   not be on a timeline; name the colours you actually transition.
8. **An inline-block's baseline is its LAST line box.** A `<button>` inside a
   heading is inline-block by default, so in a `items-baseline` grid row a
   wrapped title reports its second line and every sibling cell drops to match.
   `block` on the button fixes it.
9. **Full-page screenshots are unreliable for `position: fixed` elements.** The header and the
   grain overlay render only in the first viewport, so a `shot-full.mjs` crop can show a stale
   header long after the change landed. Verify fixed chrome by reading computed style instead.

## Next up, in order

The v3 brief ran to eight passes. **PASS 0, 1, 5, 6, 7 and 8 have shipped —
section A is complete.** What is left splits three ways, and the split matters
more than the list.

### A. Genuinely open — no conflict, ready to build

Everything on the original list has shipped. What follows was found while
doing it, and each is a decision rather than a defect — hence "ask first".

1. **Display headings arrive two different ways.** Of 19 display headings, 8
   use the `SplitLines` line mask and 11 do not, so `.display-lg` on /services
   fades while the identical step on /about is set line by line. Converting the
   eleven is a coverage decision, not a bug fix: three of them sit over
   photography and are covered by `check-hero-contrast`, and `SplitLines` is a
   client component, so it adds JS to routes that currently ship none. Worth
   doing; worth being asked about first.

2. **`.eyebrow` and `.meta` are two registers a millimetre apart.** 10px/0.2em
   against 11px/0.14em, both mono, uppercase, muted, tabular. Form labels and
   filter labels use one; table column heads and metadata rows use the other.
   Collapsing them is the PASS 8 brief's "mono labels: this and only this", but
   it interacts with the Lighthouse note in D — see it before deciding.

3. **/careers has no page headline, and its `<h1>` is now the last heading on
   the page.** The client asked for "Design the systems behind landmark
   buildings." to be removed; it was the page's only `<h1>`, and a page with
   none is a hard failure of the axe best-practice gate. The `<h1>` therefore
   moved to **"Send us your work."** in `CareersClient` — real copy already on
   the page, promoted rather than invented, which is the same move the home
   page made when its hero tagline was removed.

   The cost, stated: that heading sits in the last section, so the outline runs
   h2 · h3 × 3 · h2 · h3 × 3 · h2 · h3 × 3 · **h1**. axe passes (its
   `heading-order` rule only flags skipped *increases*) and Lighthouse SEO is
   still 100, but a screen-reader user navigating by heading meets a job title
   before they meet the page's own heading. Two alternatives, both cheap:
   promote the "3 open roles" eyebrow to `<h1 class="micro">` — correct outline
   order, existing copy, weak as a title — or give the page a short new
   headline, which needs the client because copy is frozen.

### B. Blocked on a decision

4. **The 500 / 73 contradiction (PASS 0.3).** `stats.ts` publishes "Projects
   Delivered: 500" while the record holds 73 and the site says "73 projects ·
   11 countries" on the same visit. Both figures are the client's. A footnote
   will not fix it. **The client was going to check.**

5. **"A portfolio built across four continents" is wrong, and still live.**
   `src/app/projects/page.tsx:48`. Counted from the project records, the 11
   countries are United Arab Emirates, Saudi Arabia, Oman, India, Kuwait, Iraq,
   Qatar and Bahrain in Asia, and Ghana, Tanzania and Egypt in Africa — **two
   continents**, and the page's own subhead two lines below says "eleven
   countries and six sectors". This is PASS 0.4 of the v3 brief, which the
   brief exempts from the copy freeze as a defect rather than a copy change; it
   was not carried out in the PASS 0 commit. It is one string and the fix is
   obvious, but it is a factual claim on a public page, so it is listed here
   rather than changed unasked.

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

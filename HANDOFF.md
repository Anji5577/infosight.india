# HANDOFF.md — state as of the end of this session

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

All measured, not assumed:

| Gate | Result |
| --- | --- |
| axe-core, 12 routes | **zero violations** |
| Token contrast | **all pairs clear AA**, including the logo-red family and the derived scrim floor |
| **Hero text over live photography** | **156/156 clear AA** — every slide, 1440 and 390, five routes |
| Motion under `prefers-reduced-motion` | **all effects inert**; present without it |
| Horizontal overflow 360→2560 | **none**, both passes |
| Accent | **0.01–0.41% scattered · ≤1 flooded band per page** |
| CLS | **0.000** every route |
| Build | **99 static pages**, zero TS errors |
| Lighthouse A / BP / SEO | **100 / 100 / 100** (96 BP on `/projects` — the 10–11px metadata register trips Lighthouse's font-size audit; a design decision, not a bug) |
| Lighthouse Performance | 86–92 |
| LCP | 3.32–4.23s — **known accepted miss**, see `AGENT.md` |

## Shipped this session

- **Full-colour photography everywhere.** `.plate`, `.plate-deep`, `.plate-flat`, the `--plate-*`
  tokens and all fourteen call sites removed — not disabled. The `saturate(0.92)` that `.frame` had
  carried since long before the duotone went too
- **Full-bleed rotating hero restored**, in colour, title over the photograph, with the previous
  section rhythm
- **Client logos in their own colours** at full opacity, on a `--paper-00` ground so the white
  boxes baked into six of the seven source files disappear into it
- **The red is now the logo red.** `#ED1C24` is the wordmark; the system runs `--accent` `#D4171E`
  and `--accent-solid` `#E81B23` from its hue family — the latter is the closest value to the
  wordmark that still clears AA with white on it. `#D50032` is gone — it was the old site's *text*
  colour, mistaken for the brand
- **The footer is light** (warm bone). The page ends red → bone
- **Two heading registers only** — the home hero, and `.display-page` for every other page
- **`scripts/check-hero-contrast.mjs`** — samples the real rendered pixels behind every piece of
  hero text on every slide. It found a headline at **1.5:1** that four other green gates missed

## Two traps that keep recurring in this codebase

1. **Unlayered CSS beats `@layer utilities`, not just `@layer base`.** A bare class that sets
   `position` defeats Tailwind's `absolute` and collapses a full-bleed layer to zero height.
   `.media-fill` exists for that reason. Third occurrence, third different form.
2. **`overflow-x: clip` on the body hides real overflow from `scrollWidth`.** `check-overflow.mjs`
   runs a second pass for this. Do not simplify it back to one.

And one new one: **a scrim tied to a percentage of its hero will drift.** Bind it to the text block
— `.scrim-body` reaches its floor at a fixed distance from the top of the block it sits on. The
failure is silent and only shows on the one photograph that is bright in the wrong place.

## Next up, in order

The 2026-08-18 review pass is recorded in full at the end of `AUDIT.md`, including what was
declined and why. Items 2 and the `/careers` void from the previous list are **done**.

1. **The capability matrix is archived, not deleted.** `/services` was cut to a single block at
   the client's request, which removed the matrix — the best-drawn component on the site, and the
   only place the discipline × sector counts were plotted. Source is at
   `_audit/removed/CapabilityMatrix.tsx` and it still compiles; drop it back into any page that
   wants it. Note it covers only 6 of the 8 disciplines, because Sustainability and Project
   Management carry no project scope tags.
2. **Every body composition is a two-column split** — 26 of 26 twelve-column grids across nine
   routes have exactly two cells; only the split point varies. Proposal (D-2, not executed):
   build a label-rail shape and a full-bleed asymmetric shape and rotate all three so no two
   adjacent sections share a composition. Touches every route.
3. **The 10–11px metadata register vs legibility.** `/projects` fails Lighthouse's `font-size`
   audit at **score 0, 59.2% legible** (needs ≥60%), naming `.micro` (10px), `.meta` (11px) and
   `.text-[0.6875rem]`. Folding `.meta` into `.micro` makes it *worse*; the only Lighthouse-
   positive move is taking both to 12px, which is a direction change for the client to call.
   Asked and declined this pass.
4. **The lead paragraph on `PageHeader` routes is stranded** — on /careers, /contact and /quality
   one short paragraph floats in the right columns with nothing anchoring it.
5. **The same 470-character positioning paragraph runs verbatim on `/` and `/about`** — the only
   copy on the site that repeats at full length.
6. **`/services/[slug]`** could take the featured-project treatment the sector pages have.
7. **Row-hover imagery** on the About sector table (§14 of the premium brief, never built).
8. **The mobile home hero keeps ~29% of its source width** at 390px — the High Court frame shows
   roof louvres and sky with no legible building. A per-slide `object-position` would fix the
   crop; capping the hero height would not, as the full-bleed hero is the client's requirement.
   Raised and not selected this pass.
9. **`.data-face` renders at 10/11/12/13/14/15/52px** because it is a family utility applied to
   elements of differing size. Not audited.

## Reviewing this site — read `_audit/README.md` first

An external UI/UX review was written against four-day-old screenshots sitting loose in `_audit/`
and reported `/projects` as 46,793px when the live build measured 9,051px. Every one of its
"critical defects" was already fixed. Captures now live in `_audit/YYYY-MM-DD/`; anything in
`_audit/archive/` is historical and must never be cited as current.

## What could not be done, stated plainly

**The previous home page is gone.** This is not a git repository, there are no page backups on
disk, and the earlier `src/app/page.tsx` was overwritten by the art-direction pass. What was
restored is what the client's message actually described — the full-bleed photographic hero with
the title over it, and the section order positioning → capability index → integration figure →
stats → selected work → clients → why → CTA. **Nothing was reconstructed from memory and presented
as the original.**

`ScopeField` was added, removed, restored on request, then removed for good once the client saw it
on a white ground. Source archived at `_audit/removed/ScopeField.tsx`.

## Blocked on the client — nothing here is a code problem

| # | Ask | Consequence if unmet |
| --- | --- | --- |
| 1 | **Vector logo** | Only a 346×17px PNG exists; capped at 156px wide, and recoloured in CSS for dark heroes |
| 2 | **Transparent client logo files** | Six of the seven marks have white boxes baked in. Worked around with a white ground; `mix-blend-mode: multiply` would clean those six and destroy Emaar's inverted mark |
| 3 | **Vamsidhar's portrait** | 70×90px source, upscaled 4×; always softer than the other three |
| 4 | **Hero photography ≥2560px** | Five slides still excluded from rotation as too small |
| 5 | **Sign-off on project photography** replacing their stock service images | Currently swapped, logged in `AUDIT.md` |
| 6 | **Six project fields** — year, client, building type, floor area, value, team credits | Blocks the single biggest remaining upgrade |
| 7 | **Scope records for Sustainability & Project Management** | Those two disciplines have no project figures anywhere |
| 8 | Source fixes for `Acosutics`, `" Golden Triangle Project"`, Legislative Assembly category | Handled by display overrides that can then be deleted |

## Where things live

Preview `npm run dev` → :4321 · Audit `npm run build:audit && npm run start:audit` → :4399

Art direction in `ART-DIRECTION.md`. Long record in `AUDIT.md`. Measured audit and plan in
`UX-AUDIT.md`. Reference research in `REFERENCES.md`. Brief-vs-reality analysis in
`REDESIGN-PLAN.md`. Prototype sources in `_audit/proto-src/`.

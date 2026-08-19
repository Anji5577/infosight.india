# UI/UX audit — plan only, nothing built

Method: production build served on :4399, every route captured at 1440 desktop and 390 mobile,
plus measured DOM/scroll metrics. Findings below are measurements, not impressions.

---

## Finding 1 — Mobile `/projects` is unusable at 46,793px 🔴

The index renders all 73 projects as full-width cards with no pagination and no cap.

| View | Height | Screens to scroll | Images |
| --- | --- | --- | --- |
| Grid (default) | **46,793px** | **~55** | **87** |
| Index (list) | 10,161px | ~12 | 14 |
| Sector page | 26,793px | ~32 | 52 |

Reaching the last project means 55 phone-screens of swiping. The Index view already solves this —
it is 4.6× shorter and loads 6× fewer images — but Grid is the default everywhere and nothing
suggests switching.

**Severity: highest.** This is the flagship page, and the brief's §25 says mobile must be designed
for, not shrunk.

### Plan

1. **Default to Index on mobile, Grid on desktop.** Keep the toggle and keep honouring an explicit
   choice, but change the fallback when nothing is stored and no `?view=` is set.
2. **Cap the grid at 24 with a "Show all 73" control.** Progressive disclosure rather than an
   unbounded list. Preserve the URL-synced state so a shared link still lands correctly.
3. **Make the filter rail collapsible on mobile.** Three facet rows plus search occupy roughly the
   first 700px before a single project appears.

---

## Finding 2 — Sector pages are longer than the home page 🟠

`/sectors/hospitality` is **11,590px desktop / 26,793px mobile** — the longest route on the site,
against a 10,086px home page. It renders all 37 hospitality projects.

A sector landing page should establish the sector and route onward, not duplicate the archive.

### Plan

- Show **9 representative projects**, then a "View all 38 in the index" link to the already-built
  filtered URL (`/projects?sector=Hospitality`).
- Keeps the sector page as a door — which is the Arup principle it was built on — instead of a
  second archive.

---

## Finding 3 — Repetition across sector pages 🟡

All six sector pages share one template: hero → glance rail → full grid → other sectors. With
Educational & House of Worship holding a single project, that template produces a near-empty page.

### Plan

- Vary by size: sectors with ≥15 projects get a featured project plus a grid; sectors with <5 get a
  single editorial block, no grid, no empty rails.
- Suppress the "at a glance" rail where the numbers are trivially small (1 project, 1 country).

---

## Finding 4 — The services index is 7,885px of alternating rows 🟡

Eight near-identical image/text rows. The brief's §17 asks for a numbered editorial list; the home
page already has exactly that in `CapabilityIndex`, and it is better.

### Plan

- Lead `/services` with the numbered index (reusing `CapabilityIndex`), then the capability matrix,
  then a shorter set of discipline rows — or drop the rows entirely, since each discipline already
  has its own page.
- Expected saving: roughly 40% of the page height with no loss of content.

---

## Finding 5 — No way back up from long pages 🟡

At 10,000–46,000px there is no back-to-top, and the sheet marker in the corner is decorative only.

### Plan

- Make the existing `.sheet-marker` functional: click returns to top. It is already fixed,
  positioned and styled — it just needs a purpose. Costs no new UI.

---

## Finding 6 — Hero photography is below the resolution the design needs 🟠

Three of the thirteen hero slides are under 1000px wide, used full-bleed:

| Source | Slide |
| --- | --- |
| 770 × 433 | Amara Raja Corporate Office |
| 960 × 640 | Sabah Al Salem Stadium |
| 977 × 331 | King Salman Park |

**Not fixable in code.** Upscaling adds weight without detail.

### Plan

- Restrict the hero rotation to slides ≥1400px wide, and move the small ones into contexts where
  they are never full-bleed (cards, thumbnails).
- Formally request ≥2560px files for anything used full-bleed. Already on the client-asks list.

---

## Finding 7 — Two disciplines are structurally empty 🟡

Sustainability & Green Building and Project Management have **no tagged projects at all**. Their
pages correctly omit project rails and the capability matrix correctly omits their rows — so they
read as thinner than the other six, and a visitor cannot tell whether that means "no work" or "not
recorded".

### Plan

- Add one honest line to those two pages stating that project-level scope records do not currently
  track these disciplines. Turns an apparent gap into a known data limitation.
- Keep it on the client-asks list: the fix is upstream in their dashboard.

---

## What is already good — do not touch

Verified green and worth protecting: axe zero across 12 routes · every token pair clears AA ·
crimson 0.01–0.38% against a 5% budget · CLS 0.000 · no horizontal overflow 360→2560 · motion
inert under `prefers-reduced-motion` · 99 pages building clean · all imagery local.

The capability matrix, the Index sheet, the drawing-set detail layer and the warm-paper palette are
the strongest parts of the site. None of the above changes them.

---

## Ranked plan

| # | Change | Impact | Effort | Risk |
| --- | --- | --- | --- | --- |
| 1 | Mobile defaults to Index; cap grid at 24 | **Very high** | Low | Low |
| 2 | Sector pages show 9 + link to index | High | Low | Low |
| 3 | Collapsible filter rail on mobile | High | Medium | Low |
| 4 | Back-to-top via the sheet marker | Medium | Low | None |
| 5 | Services index led by the numbered list | Medium | Medium | Low |
| 6 | Hero restricted to ≥1400px slides | Medium | Low | None |
| 7 | Vary the sector template by size | Medium | Medium | Low |
| 8 | Honest note on the two untracked disciplines | Low | Low | None |

Items 1–4 are the ones worth doing first: together they remove roughly 36,000px of mobile scrolling
from the two most important routes, and none of them touches the design language.

**Nothing in this document has been implemented.**

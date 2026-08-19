# ART-DIRECTION.md — the stated attitude

## The sentence

> **Full-colour architectural photography, carried by monumental serif and 10px plotter metadata
> against warm paper.** The photographs are the client's own, in their own colour; the design's job
> is to give them scale, rhythm and a legible frame — not to reprocess them.

## Photography is in colour. This is settled.

A previous pass duotoned every photograph to espresso-and-bone under a halftone screen and made it
the site's signature. **The client saw it and rejected it, explicitly:**

> *"i need previous home and color images in all sections and photos i dont want black & white
> images"*

The treatment is gone — not softened, not partially retained, not reintroduced as an option.
Nothing in `globals.css` desaturates, duotones or hue-shifts an image; the 8% `saturate(0.92)` that
`.frame` had carried since long before the duotone went with it. **Do not propose bringing any of
it back.** If a future page needs unification across mismatched sources, do it with crop, scale,
sequencing and typography.

## What the duotone was actually solving, and what replaced it

It is worth being honest that the treatment was doing a real job, so the job does not get lost:

| The problem | How it is handled now |
| --- | --- |
| 73 chromatically incoherent sources | Crop discipline and consistent aspect ratios. The set is more varied than a duotone set. That is the client's photography, and it is theirs to vary |
| Type legible over any photograph | `--scrim-floor`, a scrim bound to the text block — see below |
| Low-resolution sources | Slot sizing. Nothing is asked to fill more width than it has pixels for; five hero slides under 1200px stay excluded by `fullBleedHeroSlides()` |

## The scrim is the load-bearing idea

While images were duotoned, contrast over a hero was a property of the ink clamp: one number in
`check-contrast.ts` covered every photograph the client might ever supply. In colour there is no
clamp, and the honest worst case is a frame that is pure white behind the headline.

Two rules follow, and both are enforced:

1. **`--scrim-floor: 0.62` is a measured minimum, not a taste value.** `check-contrast.ts` derives
   the smallest alpha at which `#FAF8F5` clears 4.5:1 over pure white — 0.574 — and asserts the
   floor against it.
2. **The scrim is bound to the text block, never to a percentage of the hero.** `.scrim-body`
   reaches the floor at a fixed 7rem from the top of the block it sits on, and the block's own
   padding-top is 7.5rem. A percentage gradient has to be re-tuned every time a headline wraps to
   another line, and when it drifts the failure is silent. That is exactly how the previous version
   broke.

`scripts/check-hero-contrast.mjs` then samples the **real rendered pixels** behind every piece of
hero text, on every slide, at two viewports — 158 measurements — because arithmetic can prove the
scrim is strong enough but not that it is actually underneath the text.

**The headline is sized so the scrim does not eat the frame.** At `display-hero` the tagline ran to
three lines, the text block covered 84% of the hero, and the colour the client asked for barely
registered. `.hero-full-title` holds two lines at desktop, leaving roughly the top 40% of every
frame completely clear.

## The red is the logo red

**The wordmark is `#ED1C24`** — solid, across all 1,332 of its non-transparent pixels.
`#D50032` had been taken from the old site's stylesheet, where it coloured text, and wrongly
adopted as the brand. It leans pink; side by side in the header the two visibly disagreed.

`#ED1C24` itself fails AA everywhere it would be used — 4.38:1 on white, 3.72:1 on `--paper-03`.
So the system runs two values from the logo's own hue family:

| Token | Value | Where | Measured |
| --- | --- | --- | --- |
| `--accent-solid` | `#E81B23` | fills, the flooded CTA band | 4.55:1 vs white |
| `--accent` | `#D4171E` | text, numerals, hairlines on paper | 4.52:1 on `--paper-03`, the worst paper |
| `.on-dark --accent` | `#FF7A6E` | espresso bands | 5.17:1 on `#372F27` |

`--accent-solid` is the **closest value to `#ED1C24` that still clears AA with white on it**, found
by scaling the logo colour toward black so the hue is preserved exactly. `#E91C23` passes at 4.511
but leaves 0.011 of margin; `#E81B23` is one step further at 4.553 and is indistinguishable from
both. `#D8181F` was the first candidate for `--accent` and reaches only 4.38:1 on `--paper-03`, so
it is one step darker.

**The logo image itself stays `#ED1C24`** — it is the client's asset; the system moves toward it,
not the other way round. Note that no colour at all clears 4.5:1 against `#ED1C24` except
near-black, which is why the band cannot simply take the literal logo value.

## Still in force from the art-direction pass

These were never the thing the client objected to, and they stay:

- **Violent scale contrast** — display type against a 10px monospace metadata register (`.micro`,
  and `.eyebrow`/`.meta` redefined to match)
- **Composed void** — emptiness is marked by a label or an index, never blank. It used to be
  marked by a rule as well; the client asked for the rules out, so the labels now carry it alone
- **The footer is short.** Four zones, the phone at display scale, and nothing beneath the last
  line. A long footer with a hole under it is the last thing a visitor sees
- **Choreography** — `Sequence`/`Seq`, one observer per composition, members staggered by index
- **Paper grain** — one fixed, non-blended layer over the document
- **No flooded band.** The closing CTA was a crimson field on all seven routes; the client asked
  for it without red ("dont use red there"), so it closes on quiet paper with the 120px line
  carrying it and a ghost button. `.on-accent` and its contrast assertions were deleted rather
  than left unused. The red now appears only as a mark — index numerals, clause numbers, the
  active nav rule and `.btn-primary` — measuring **0.01–0.43% scattered, no band, on every route**
- **The numbers band states containment, not seven totals.** Three lead figures, a vertical leader
  reading "of those projects delivered", then the four categories that sit inside the delivered
  count. A flat grid of seven implied 500 + 250 + 100 + 10 + 100 were independent
- **No chip wall** — project scope is one plotted metadata line

## The section rhythm

positioning → capability index → integration figure → stats → selected work → clients → why → CTA.

## The heading scale — four steps

| Step | Where | Size @1440 |
| --- | --- | --- |
| `.hero-full-title` | the home opening, nothing else | ~95px |
| `.display-page` | every h1 on the site | ~69px |
| `.display-lg` | every section h2 on the site | ~52px |
| `.display-md` | card and list titles | ~34px |
| `.display-sm` | captions, portrait names, list rows | ~24px |

Plus three deliberate one-offs that are their own size and nothing else uses:
`.display-plot` (~167px), `.cta-title` (~120px) and `.stat-figure` (~115px).

**`.discipline-title` is gone.** It sat at ~27px between `.display-sm` and
`.display-md` for a single element — the eight rows of the home/services
capability index — and it was a twelfth distinct serif size on a site claiming
four steps. The index uses `.display-sm`; the reason the step existed (34px made
the list read as eight headings) still holds at 24px. `.pull-quote` and
`.stat-phrase` also carried private clamps landing at ~30px and ~48px, sizes
used nowhere else; they now share `.display-sm` and `.display-lg` respectively
and keep only their own leading, tracking and balance.

Measured across ten routes: **nine distinct rendered serif sizes** (167, 120,
115, 95, 72, 69, 52, 34, 24), down from twelve.

**A step between two steps is the thing to resist.** `display-xl` existed between page and lg and
was deleted: section h2s using it were rendering *larger than their own page title* on /services,
/about and /quality-policy. `discipline-title` then reappeared between `display-sm` and
`display-md` for one element. Sizes applied without exception are most of what separates a page
that looks composed from one that looks assembled — and the failure mode is not adding a heading
step, it is letting a component define a private clamp that happens to land somewhere new.

## No decorative rules anywhere

`.dim-rule`, `.accent-rule` and `.rule-tick` are **gone** — class definitions and all 45 usages.
Nothing on the site now draws a hairline above a section label, an eyebrow or a list item.

What remains is **structural** only, and the distinction is the rule to hold: a border that
separates two things a reader must tell apart stays (table rules, the caption hairline under a
project image, the filter rail's divider, the footer's top edge). A line whose only job was to
announce that a section had begun is gone.

Sections open on their label. That is the whole opening mark now.

## Dark is for photography only

`.on-dark` now appears solely on the photographic hero sections. The numbers band and both core
values bands were espresso and are now warm bone; the footer is bone; the page ends red → bone.
A dark content band on a warm-paper site reads as a second palette unless a photograph is carrying
it.

**The previous home page is not recoverable.** This is not a git repository, there are no page
backups on disk, and the earlier `src/app/page.tsx` was overwritten. What was restored is what the
client actually meant: the full-bleed rotating photographic hero with the title over it, and the
section rhythm — positioning → capability index → integration figure → stats → selected work →
clients → why → CTA. Nothing was reconstructed from memory and presented as the original.

The `ScopeField` block — the discipline × project field, and the INFOSIGHT masthead built from the
same boxes — was added, removed, restored on request, and then removed again by the client after
seeing it on a white ground. Its source is at `_audit/removed/ScopeField.tsx`; the letterform
alphabet is recorded in `AUDIT.md`. Do not reintroduce either without being asked.

## The cost, stated

Restoring the full-bleed hero put the home page's Lighthouse Performance back from **96 to 86** and
LCP from **2.85s to 4.23s**. The hero is a 100vw photograph again; that is the whole reason it had
improved. It is the client's trade to accept, and it is the same accepted LCP miss recorded in
`AGENT.md` for every other route.

## Non-negotiable, unchanged

Invent nothing · real API numbers only · frozen API contract · light-only · two families plus data
mono · every effect inert under `prefers-reduced-motion` · element resets inside `@layer base` ·
`prefetch={false}` in repeated lists · axe zero · contrast AA · CLS <0.02 · no horizontal overflow
360→2560 · `check-overflow.mjs` keeps both passes · Lighthouse under plain node.

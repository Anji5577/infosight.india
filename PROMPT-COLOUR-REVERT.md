# INFOSIGHT — colour restoration pass

> Paste into Claude Code in `/Users/vejandlaanji/Desktop/infosight_india`.
> Read `AGENT.md` and `FLOW.md`. **`ART-DIRECTION.md` is partly overruled by this document** —
> where they conflict, this wins. Update `ART-DIRECTION.md` when you are done.

---

## This is a client decision, not a design debate

The previous session applied a **duotone + halftone treatment to every photograph** and made it the
site's signature. The client has now seen it and rejected it, explicitly and specifically:

> *"i need previous home and color images in all sections and photos i dont want black & white
> images"*

**Do not argue for the treatment. Do not preserve "a bit of it". Do not propose a compromise
duotone.** They chose those photographs in colour. The work is to restore colour and make the site
excellent *with* colour — which is harder, and is the actual job.

Verified live state at the time of writing: **14 `.plate` elements, 29 greyscaled images.**

---

## The four changes

### 1. Every photograph back to full colour

`.plate` in `globals.css` currently applies `filter: grayscale(1) contrast(1.07) brightness(1.02)`
plus two blend layers (`::before` lighten, `::after` darken with a 3.4px halftone
`radial-gradient`).

Remove the desaturation and the duotone blends. Photographs render in their original colour,
everywhere — heroes, project cards, sector pages, service pages, portraits, mega-menu previews.

**What you may keep**, only if it survives its own review: a very light paper grain over the page,
and a subtle contrast lift on images. **What you must not keep**: anything that removes or shifts
hue.

Do not simply delete the class and leave 14 call sites with a dead className. Either repurpose
`.plate` as a colour-safe frame or remove it properly and update every usage.

### 2. Client logos in colour

`src/components/home/ClientRow.tsx` line ~28 applies `opacity-70 grayscale` with colour restored
only on hover. **Remove both.** Aldar, Hilton, Landmark, Hyatt, Emaar, Marriott and Accor render in
their own colours at full opacity, always. These are the client's credibility marks; greyscaling
them is the designer overriding seven other brands' identities.

Six of the seven marks have **white boxes baked into the source files**. On the bone-coloured band
those boxes will now be visible. Fix it by giving the logo row a white or `--paper-00` ground so
the boxes disappear into it — **not** by reintroducing a filter, and **not** with
`mix-blend-mode: multiply`, which cleans six marks and destroys Emaar's inverted one.

### 3. The crimson band must be the real logo red — and this is not what you think

**The site's accent is `#D50032`. The logo is `#ED1C24`.** They have never matched.

`#D50032` was extracted from the old site's *CSS* — where it styled text — and was wrongly adopted
as the brand red. The wordmark PNG at `public/brand/logo.png` is a solid `#ED1C24` across all
1,332 non-transparent pixels. `#D50032` is a crimson that leans pink; `#ED1C24` is a warmer,
brighter red. Side by side in the header they visibly disagree, which is what the client is seeing.

**You cannot simply swap the token.** Measured:

| Value | White text on it | As text on `--paper-01` | As text on `--paper-03` |
| --- | --- | --- | --- |
| `#ED1C24` (true logo) | **4.38 ✗** | **4.24 ✗** | **3.72 ✗** |
| `#D50032` (current) | 5.42 ✓ | 5.24 ✓ | 4.60 ✓ |

AA needs 4.5 for body text. The literal logo red fails in all three positions.

**Required approach — a two-value system:**

- **`--accent-solid` → `#E51A22`** for the flooded CTA band and solid fills. Measured **4.66:1**
  against white — passes — and sits visually with the logo rather than against it.
- **Small accent text and hairlines on paper** need more headroom. Use **`#D8181F`** (4.99:1 on
  `--paper-01`) or darker. Verify every surface, including `--paper-03` and the espresso band.
- Candidates, all measured, pick from these rather than guessing:

  | Value | white on it | on paper-01 | on paper-03 |
  | --- | --- | --- | --- |
  | `#E51A22` | 4.66 | 4.51 | 3.96 |
  | `#DE1920` | 4.92 | 4.76 | 4.18 |
  | `#D8181F` | 5.16 | 4.99 | 4.38 |
  | `#D4171E` | 5.33 | 5.15 | 4.52 |

- The logo image itself stays `#ED1C24` — it is the client's asset. The system moves toward it.

**Update `scripts/check-contrast.ts` in the same commit.** It mirrors the tokens from
`globals.css`; if you change one and not the other it will silently validate the old palette. That
trap is documented in `FLOW.md` and has already caught someone.

### 4. "The previous home" — read this before promising it

The client asked for the previous home page back. **You must tell them this honestly: it is not
recoverable.** This is not a git repository, there are no page backups on disk, and the previous
`src/app/page.tsx` was overwritten by the art-direction pass.

What you can do, and should:

- The **rotating full-bleed photographic hero** still exists in `src/components/home/Hero.tsx`. The
  art-direction pass reduced it to a plate occupying ~44% of the viewport. Restore it to
  **full-bleed, in colour**, with the title over the photograph — that is what the client means by
  "previous home", and it is the part that actually matters.
- Restore the previous **section rhythm** on the home page: positioning → capability index →
  integration figure → stats → selected work → clients → why → CTA.
- **Ask before rebuilding anything else from memory.** Do not reconstruct half-remembered layout
  and present it as "the previous home".

Note the consequence and state it: the home page's Lighthouse Performance improved from 86 to 96
*because* the hero stopped being 100vw. Restoring full-bleed will likely give that back. That is
the client's trade to accept, not yours to prevent — measure it and report the number.

---

## Non-negotiable — unchanged

Every one of these is script-verified. Breaking one is a regression, not a trade-off.

- **Invent nothing.** Six fields per project. Two people-facts have already been published wrong
  this way — see `AGENT.md`.
- Real API numbers · frozen API contract · light-only · two families + data mono
- **axe zero** across all routes · **every contrast pair AA** · **CLS < 0.02** · **no horizontal
  overflow 360→2560** · build clean at 99 pages
- All motion inert under `prefers-reduced-motion`
- Element resets in `@layer base`; remember unlayered CSS also beats `@layer utilities` — that trap
  has bitten three times
- `check-overflow.mjs` must keep **both** passes; `overflow-x: clip` hides real overflow from
  `scrollWidth`
- Lighthouse runs under **plain node**, never tsx

The crimson budget may exceed 5% where the flooded band demands it — measure and record the figure.

---

## Output quality bar — you will be held to this

1. **Verify, never assert.** Every gate above, run, with output. "Should be fine" is not a result.
2. **Look at what you built.** Capture `/`, `/projects`, `/about`, `/sectors/hospitality` and
   `/services/acoustics` at 1440 and 390 *after* the change. Colour photography behaves differently
   from duotone — scrims that worked over flat ink may fail over a bright sky, and text over
   photographs is the most likely place this breaks. Check every one.
3. **No dead code.** No orphaned `.plate` classes, no unused tokens, no commented-out duotone
   "in case". Remove it properly.
4. **State what you could not do.** The previous home page is gone; say so plainly rather than
   approximating it and hoping.
5. **Update the record** — `AUDIT.md`, `ART-DIRECTION.md`, `HANDOFF.md`, and the skill file. The
   duotone is documented across all of them as the signature move; leaving that in place will send
   the next agent straight back into it.

**The failure mode to avoid:** reverting the colour but leaving the composition built around
duotone plates, so the site ends up neither art-directed nor coherent. Colour photography needs
different scrims, different contrast handling, and different type placement. Do that work.

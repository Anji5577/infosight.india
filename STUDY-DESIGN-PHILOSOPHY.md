# Study brief — what makes a top 1% website

> A **study task**. Produce a written body of knowledge. Change no code, design nothing.
> The output is a reference another agent can design from.

This is not research about any particular client. It is the general question: **why do a small
number of websites feel expensive, authored and memorable, while the vast majority — including
technically excellent ones — feel like competent templates?**

Answer it at the level of nameable, repeatable decisions. "Use more whitespace" and "keep it
minimal" are the advice that produces the forgettable majority. Go past that.

---

## Part 1 — Take the canon apart

Study real sites directly: open them, scroll them, resize them, read their CSS and JS. Work from
measurements, not impressions.

**Where the craft ceiling is highest**
Awwwards Sites of the Day (current + Site of the Year winners) · FWA · Active Theory · Resn ·
Locomotive · Hello Monday · Studio K95 · Revelatio

**Architecture, engineering and industrial practices**
dhk Architects · schlaich bergermann partner · LERA · Heatherwick Studio · BIG · Snøhetta · MVRDV ·
Zaha Hadid Architects · Thornton Tomasetti

**Editorial and print-derived**
Pentagram · It's Nice That · Bloomberg Businessweek graphics · The Pudding · monograph publishers
(Lars Müller, Phaidon, Taschen architecture titles)

**Brands where restraint is the product**
Apple · Aesop · Teenage Engineering · Rimowa · Hermès · Kinfolk

For **at least ten**, record concretely:

| Question | What a useful answer looks like |
| --- | --- |
| Visual attitude in one sentence | Not "minimal" — *"forensic: everything measured, labelled, dated"* |
| Type scale ratio and largest display size in vw | Measured from the CSS, not estimated |
| Body measure in characters, and line-height | Actual numbers |
| Colour count in the palette | Usually far fewer than expected — count them |
| Imagery treatment | Duotone? Grain? Crop ratios? Any full-bleed? Any at all? |
| The single most memorable moment | Name it, describe the mechanics |
| What the first 1.5 seconds does | Loader, reveal sequence, or straight in |
| Scroll choreography | Scrubbed, triggered, pinned, or plain native |
| What breaks if you delete all motion | If nothing, the motion was decoration |
| How many distinct layout templates | High-end sites use fewer than you would guess |
| Library stack | Lenis? GSAP? WebGL? Or hand-written CSS? |

Record real values: clamp ranges, cubic-bezier curves, durations, blend modes, filter stacks,
z-index strategy, grid definitions.

---

## Part 2 — The questions design philosophy actually turns on

Write a real position on each. These are contested; most bad design comes from never having
thought them through.

### Typography
1. What separates typography that reads as *set* from typography that reads as *styled*?
2. When does a high-contrast serif read as luxury, and when as generic-editorial? What changes it?
3. Why do most sites cluster every size between 1rem and 3rem, and what happens when you refuse to?
4. What optical adjustments do good typographers make that CSS defaults get wrong — tracking at
   display sizes, hanging punctuation, optical alignment, line-break control?

### Composition
5. **Why does restraint read as premium on one site and unfinished on another?** This is the
   central question of the whole brief. Answer it mechanically.
6. What separates whitespace that feels *composed* from whitespace that feels *empty*?
7. What does compositional tension mean on a web page, and how is it produced — overlap, bleed,
   asymmetry, broken grid, scale collision?
8. Why does a uniform card grid read as a template, and what are the alternatives that still scale
   to hundreds of items?

### Colour and material
9. How are restrained palettes actually built? Where does the "one accent, used rarely" rule come
   from, and when is it wrong?
10. Why does flat CSS colour read as "made in a browser", and what fixes it — grain, noise, paper
    texture, subtle gradients, blend modes?
11. What is the relationship between warm and cool neutrals, and why does mixing them badly make a
    page feel incoherent?

### Imagery
12. **How do designers make mediocre photography look intentional?** Catalogue the real techniques —
    duotone and tritone, grain, halftone, extreme crop, blend modes, monochrome commitment,
    type-over-image — with examples of each done well.
13. When is full-bleed imagery right, and when does it just expose the source's weaknesses?
14. How do the best sites make 100+ mismatched images look like one art-directed set?

### Motion
15. What makes an interaction feel *authored* rather than *animated*? Compare choreographed
    sequences against per-element scroll fades.
16. What is motion actually for — orientation, continuity, feedback, delight — and which of those
    justify their cost?
17. Where is the line between impressive and untrustworthy for a serious, high-value audience?
18. Why do the same easing curves recur across award-winning work? What do they have in common?

### Information
19. What does a *data-dense* page look like when it is beautiful? Find the best examples of tables,
    indexes, specifications and archives, and extract the rules.
20. How do the best sites present a genuine gap or weakness without it reading as failure?

---

## Part 3 — The output that matters: do and do not

This is the deliverable the next designer will actually use. Every entry must be a **rule**, not a
preference, and must cite the site or work that justifies it.

A rule is specific enough to check compliance against:

- ✅ *"Display type never sits between 3rem and 8rem — go big or go small, never comfortable."*
- ❌ *"Use strong typography."*

### Build two lists

**DO — at least 25 rules**, grouped by typography, composition, colour, imagery, motion,
information density, and craft detail. Each with: the rule, the reasoning, and one reference.

**DO NOT — at least 25 rules**, being the specific moves that make a site read as cheap, generic
or template-built. Be blunt and concrete. Cover at minimum:

- the visual clichés of framework defaults
- what makes a "premium" attempt read as a SaaS landing page instead
- the motion mistakes that read as amateur
- the typographic tells of an untrained hand
- the layout habits that signal a template
- over-design: where more effort actively makes a page worse

For each **DO NOT**, state what to do instead.

---

## Part 4 — The judgement layer

Rules alone produce competent work, not exceptional work. Close with the harder material:

1. **When to break each rule you just wrote**, and how to tell the difference between breaking a
   rule and not knowing it.
2. **How to tell "restrained" from "underdesigned"** — a checklist someone can apply to their own
   work, since this is the failure almost nobody catches in their own output.
3. **What "taste" consists of**, decomposed into things that can be learned and practised rather
   than treated as innate.
4. **How to critique your own design honestly**, including the specific self-deceptions designers
   fall into ("it's meant to be subtle", "the client's assets are bad", "it's clean").

---

## Deliverable

Write **`DESIGN-PHILOSOPHY.md`**:

1. A one-paragraph statement of what separates top-tier from competent web design
2. Part 1 findings — the comparison table, filled with measured values
3. The **DO** list — 25+ rules, each justified and referenced
4. The **DO NOT** list — 25+ rules, each with the alternative
5. Part 4's judgement material
6. A one-page checklist someone can run against a finished design

Plus `_research/` — annotated screenshots, each captioned with the technique it demonstrates.

---

## How to judge your own output

Two tests:

1. **Could a competent developer with no design training use this to make materially better
   decisions?** If it relies on the reader already having taste, it has failed.
2. **Would applying it visibly change a site you consider merely competent?** If the rules could
   equally describe average work, they are too vague. Start again.

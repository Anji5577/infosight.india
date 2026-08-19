# INFOSIGHT — art direction pass

> Paste into Claude Code in `/Users/vejandlaanji/Desktop/infosight_india`.
> Read `AGENT.md`, `FLOW.md`, `HANDOFF.md` first. They are accurate — follow them.

---

## Read this before anything else

The site is **engineered well and art-directed badly**. It is accessible, fast, factually honest,
and completely unmemorable. The client has said three times that it looks basic. They are right.

The previous agent built a doctrine of restraint — anchored on LERA and schlaich bergermann,
deliberately quiet engineering practices — and defended it instead of changing course. Every
decision defaulted to whatever could be *proven* by a script (axe, contrast ratios, a 5% accent
budget) over whatever had to be *judged*. Safe choices accumulated into a forgettable page.

**Your job is the opposite of that.** Same content, same accessibility, same honesty — a
completely different level of visual ambition.

### The skill file is superseded on one point

`.claude/skills/infosight-design/SKILL.md` still says "quiet confidence" and "the work
authenticates itself". **Keep every hard guardrail in it. Discard the restraint doctrine.** Update
that section of the skill when you are done, so the next agent inherits the corrected direction.

---

## What "top 1%" actually means, operationally

Not "cleaner". Not "more whitespace". These, specifically:

1. **Art direction, not layout.** A stated visual attitude that governs every page. Right now the
   site has a *system* (tokens, grid, type scale) but no *attitude*. Systems prevent ugliness;
   attitude creates memorability. Decide what this practice feels like — precise, forensic,
   monumental, engineered — and push it until it is unmistakable.

2. **Violent scale contrast.** Nothing mid-sized. Display type at 12–20vw against 10px metadata.
   The current hero maxes at 7.5vw and every heading sits in a comfortable middle register. That
   comfort is the problem.

3. **Compositional risk.** Overlap. Bleed off-canvas. Let type cross an image edge. Break the grid
   on purpose, in a way that reads as authored rather than broken. The current site never once
   does something a template could not.

4. **One signature moment.** A single thing someone screenshots. The capability matrix is the
   closest the site has and it is a *table*. Find or build something with more force.

5. **Choreography, not element fades.** Sequenced arrivals where one motion causes the next.
   Currently everything fades up independently on scroll, which reads as "animated" rather than
   "directed".

6. **Materiality.** Paper grain, a fine noise overlay, print-like halftone on imagery. Flat CSS
   colour is the single loudest signal of "made in a browser". This is cheap to add and changes
   the entire register.

7. **Density against void.** Dense technical blocks — specs, indexes, matrices — slammed against
   genuinely vast emptiness. The current spacing is evenly generous everywhere, which reads as
   pleasant and reads as nothing.

---

## The constraint you must design *around*, not report

**The client's photography is poor and will not improve.** Three hero sources are under 1000px;
five are excluded from rotation entirely. Project images are inconsistent in colour, crop and
quality. One leadership portrait is 70×90px.

The previous agent measured this, wrote it on a client-asks list, and stopped. **That was the
failure.** Award-winning sites are routinely built on mediocre source material by *treating* it:

- **Duotone or tritone** every project image into the brand palette. Instantly unifies 73
  mismatched photographs into one art-directed set, and low resolution matters far less once an
  image is not competing on realism.
- **Grain and halftone.** A print screen over a soft image reads as deliberate; the same image
  clean reads as low-quality.
- **Aggressive masking and cropping.** A 770px image cropped to a tall slot at 300px wide is
  sharp. The same image full-bleed at 1440px is mush. Design slots that fit the assets you have.
- **Type over image.** When the composition is carried by typography, photography becomes texture
  and its resolution stops being the story.
- **Deliberate monochrome.** Consider desaturating all project imagery to near-monochrome with a
  single crimson accent. It is a strong, coherent, and very common high-end choice — and it makes
  source inconsistency invisible.

Try at least three of these and evaluate them side by side with screenshots. Do not skip this
because the source files are weak. **That is precisely when art direction earns its keep.**

---

## What must not change

Every one of these is verified by a script. Breaking one is a regression, not a trade-off.

- **Invent nothing.** Six fields per project exist. No year, client, value, scale, team.
  Two people-facts were already published wrong this way — read `HANDOFF.md`.
- Real API numbers only · frozen API contract · light-only · two families + data mono
- Every motion effect inert under `prefers-reduced-motion`
- Element resets inside `@layer base`
- `prefetch={false}` in repeated lists
- axe **zero** · contrast **AA** · CLS **<0.02** · no horizontal overflow 360→2560 · build clean

### Two rules that need loosening, deliberately

- **The 5% crimson budget** was set by the previous agent, not the client. If art direction calls
  for a full crimson band or a crimson-flooded section, take it — as long as contrast still passes.
  Measure the new figure and record the decision.
- **"No gradients, no radius above 4px"** were self-imposed. Keep them if they serve the direction;
  break them consciously if they do not. Document either way.

---

## How to work

1. **Look first.** Capture every route at 1440 and 390 with `scripts/shot-sel.mjs`. Then write down
   what is boring, in specific terms — not "needs polish".
2. **Choose a direction and commit.** Write it in one sentence before touching code. If you cannot
   state it in a sentence, you do not have one.
3. **Prototype the hero three ways.** Screenshot all three. Compare. Pick. Do not iterate blindly
   on the first idea.
4. **Push each move too far, then pull back.** The failure mode here has been stopping short.
   Overshoot deliberately, look, then moderate.
5. **Gate, then look again.** Passing checks is necessary and nowhere near sufficient. The last
   question is always *"would this sit in an Awwwards gallery?"* — and the honest answer today
   is no.

Update `AUDIT.md` and the skill file as you go.

---

## The test

Screenshot the home page. Put it beside `dhk.co.za`, `k95.it` and `heatherwick.com`.

If it looks like a well-built corporate site next to three designed ones, **you have not finished.**
That is the current state. Change it.

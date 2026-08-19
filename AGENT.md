# AGENT.md — read this first

You are continuing work on the **Infosight** website. This file tells you what the project is,
what the rules are, and what will bite you. Read it before touching anything.

There is a project skill at `.claude/skills/infosight-design/SKILL.md` that loads automatically for
UI work. If you are doing anything visual, invoke it.

---

## What this is

A rebuild of `https://info-sight.in` for **Infosight Infrastructure Consultants LLP**, an ELV
design consultancy (acoustics, security, SRA, IT/ICT, IBMS, AV, sustainability, project
management) working across the GCC, India and Africa.

- **Stack** Next.js 15 App Router · TypeScript · Tailwind 4 · 99 static pages
- **Content** harvested from the client's live API into typed modules in `content/`
- **The old site is a content source only.** Zero visual inspiration is taken from it

## The one rule that matters most

> **Invent nothing.**

The API stores exactly six fields per project: `name`, `category`, `country`, `scope_of_work`,
`description`, `image`. There is **no** year, client, contract value, floor area, team, or project
type. No project record carries Sustainability or Project Management in its scope.

This has already caused two real bugs:

1. `relatedProjects()` once fell back to showing six unrelated projects under a heading reading
   *"Sustainability in practice"* — a claim the data does not support.
2. Suresh Kumar G was published as *"Director — Consulting"*. His real title is **Executive
   Director**. It was invented and shipped.

If a design idea needs a field that does not exist, build the derivable part and add the rest to
the client-asks list in `AUDIT.md`. **A page that is shorter and true beats a page that is richer
and fabricated.**

## Hard guardrails

| Rule | Why |
| --- | --- |
| Real numbers only | Stats are 20 · 500 · 250 · 100 · 10+ · GCC & Beyond · 100, from the API. A brief once specified 497/248/99 — those were invented |
| API contract frozen | `/api/contact` takes `{name, email, organization, subject, message}` and returns the literal string `success`. `/api/apply` is multipart. The client's admin dashboard writes these shapes |
| Light only | No dark theme, no toggle. Dark exists only as `.on-dark` punctuation, and it is **espresso `#2B241D`, never black** |
| Accent ≤5% **scattered** | `shoot.ts --crimson` measures red OUTSIDE the deliberate `.on-accent` band and asserts at most one band per page. Measuring it against the whole page scored the identical band 3.77% on a long route and 16.63% on a short one. Currently 0.01–0.41% scattered. The red is the **logo** red family — `--accent` `#D4171E` for text and marks, `--accent-solid` `#E81B23` for fills and `.on-accent`, the closest value to the wordmark that clears AA with white on it. **Never `#D50032`**: that came from the old site's stylesheet where it coloured text, and was mistaken for the brand for months |
| Two families + data mono | Instrument Serif, Inter, system monospace for technical metadata. No new font downloads |
| Motion off under reduce | Verified by `check-motion.ts` in both directions |
| Element resets in `@layer base` | Unlayered CSS beats layered CSS regardless of specificity and will silently kill every Tailwind margin utility |
| `prefetch={false}` in repeated lists | Route prefetching flooded the critical path and cost 7 Lighthouse points |
| No | emoji · radius >4px on cards · coloured shadows · gradient **backgrounds** · glassmorphism · custom cursor · entrance animation · **any filter that desaturates, duotones or hue-shifts a photograph** — the client rejected that explicitly, see `ART-DIRECTION.md`. (Scrims over photography are gradients and are load-bearing; the ban is on decorative colour ramps) |

## Things that will bite you

1. **Never run plain `next build` while `next dev` is serving the preview.** It corrupts the dev
   module graph and blanks every page. Use `npm run build:audit` (`.next-audit`, port 4399).
2. **`pkill -f "next start"` does not match the audit server.** Kill by port:
   `lsof -ti tcp:4399 | xargs -r kill -9`. A stale instance serves a build whose CSS hash no longer
   exists, and every page renders unstyled — it looks exactly like a CSS bug.
3. **Lighthouse must run under plain `node`, not `tsx`** — the tsx loader injects a `__name` helper
   into Lighthouse's own page-evaluated code and breaks it. Same class of failure hits any
   `page.evaluate` containing a named inner function.
4. **Screenshot captures must keep a realistic viewport.** Growing it to document height loads lazy
   images but inflates every `svh` hero, so the review stops resembling the real page. Force
   `[data-reveal]`, `[data-mask]` and `[data-split]` to `shown`, or revealed content photographs as
   blank space and you will "fix" a page that was never broken.
5. **Wrapping an element in a motion component drops any prop it does not forward.** `SplitLines`
   once ate the hero `h1`'s `color`, rendering it near-black on a dark photo — invisible.
6. **Chrome/CDP is intermittently flaky here.** A harness run that throws once and passes on retry
   is usually flake, not a regression. Confirm before chasing it.
7. **Unlayered CSS beats `@layer utilities`, not just `@layer base`.** A bare class that sets
   `position` silently defeats Tailwind's `absolute`, and a full-bleed layer collapses to zero
   height. `.media-fill` exists for that reason. Three occurrences in three different forms.
8. **`overflow-x: clip` on the body hides overflow from `document.scrollWidth`.** A caption ran off
   a 390px phone with the gate reporting a clean page. `check-overflow.mjs` runs a second pass for
   exactly this — do not simplify it back.
9. **A scrim tied to a percentage of its hero will drift.** Bind it to the text block instead —
   `.scrim-body` reaches its floor at a fixed distance from the top of the block it sits on. The
   failure mode is silent: white type on the one photograph that happens to be bright there.
10. **`check-contrast.ts` mirrors the tokens from `globals.css` by hand.** Change a colour in one
   and not the other and it will validate the old palette while reporting green.

## Known limits, already decided

- **LCP <2.0s is not met** and will not be, under Lighthouse's simulated 1.6 Mbps mobile profile.
  Every LCP element is a full-bleed architectural photograph by design. Tested at q=50: moved LCP
  0.05s. Do not degrade imagery chasing it — and do not shrink the home hero to win Lighthouse
  points. That was tried, it bought 10 points and 1.4s, and it produced the composition the client
  rejected. The full-bleed hero is the client's stated requirement; 4.23s is the accepted cost.
- **The client's hero photography is too small.** Five slides are under 1200px and are excluded
  from rotation by `fullBleedHeroSlides()`. They return automatically if better files arrive.
- **Vamsidhar Babu Komatineni's portrait is 70×90px**, pre-upscaled to 280×360 at sync time. It
  will always be softer than the other three. Only a real photograph fixes it.

## Orientation

| File | What it holds |
| --- | --- |
| `AGENT.md` | This file |
| `ART-DIRECTION.md` | The stated visual attitude, and which alternatives were prototyped and killed. **Read before any visual work** |
| `FLOW.md` | How the project is structured and how work moves through it |
| `HANDOFF.md` | Current state and what to pick up next |
| `AUDIT.md` | Everything done so far, why, and every bug found — the long record |
| `UX-AUDIT.md` | The most recent measured UI/UX audit and its plan |
| `REFERENCES.md` | The eight reference sites and what was taken from each |
| `REDESIGN-PLAN.md` | Brief-vs-reality analysis, including where the brief conflicts with the data |
| `.claude/skills/infosight-design/SKILL.md` | The design system, auto-loaded for UI work |

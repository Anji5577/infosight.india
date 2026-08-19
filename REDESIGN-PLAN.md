# Premium redesign brief — analysis and plan

Per §35: analyse the existing codebase first, propose, then implement incrementally without
breaking functionality. This is that analysis.

---

## 1. Current architecture

| Aspect | State |
| --- | --- |
| Stack | Next.js 15 App Router · TypeScript · Tailwind 4 · 99 static pages |
| Routes | `/` `/about` `/services` `/services/[slug]` ×8 `/projects` `/projects/[slug]` ×73 `/sectors/[slug]` ×6 `/quality-policy` `/careers` `/contact` |
| Components | 26, all reusable — `Figure`, `ProjectCard`, `CapabilityIndex`, `StatsBand`, `CapabilityMatrix`, `ProjectsExplorer`, `SheetRef`, `Masked`, `SplitLines`, `SmoothScroll` |
| Design tokens | Complete — paper stack, ink scale, crimson split (`--accent` / `--accent-solid`), fluid type scale, spacing, easing, breakpoints |
| Data | Harvested from the client's live API into typed modules in `content/`; `scripts/sync-content.ts` re-pulls on demand |
| Backend | **Untouched.** API contract frozen, admin dashboard unaffected |
| Verification | axe zero (12 routes × 2 themes) · contrast AA · crimson ≤0.38% vs 5% budget · CLS 0.000 · no overflow 360→2560 |

---

## 2. Brief coverage — what already exists

A large part of this brief is already built. Listing it so the redesign does not redo working work
(§33).

| § | Requirement | Status |
| --- | --- | --- |
| 9 | Interactive numbered discipline index, hover → image + description | **Done** — `CapabilityIndex` |
| 11 | Project hover: image scale ~1.04, metadata reveal, 300–600ms easing | **Done** |
| 12 | Dynamic filtering, no page reload, archive-not-ecommerce feel | **Done** — sector · region · discipline · search, URL-synced |
| 14 | "Who we build for" as an editorial table | **Done** — computed from project records |
| 15 | Dark statistics band with count-up | **Done** — `StatsBand` |
| 18 | Serif display + sans body + small-caps metadata | **Done** — Instrument Serif · Inter · system mono for data |
| 19 | Warm off-white / near-black / sparing accent | **Done** — accent measured at 0.01–0.38% |
| 20–21 | Generous whitespace, 12-column asymmetric grid | **Done** |
| 22 | Large imagery, no identical rounded cards, no glassmorphism | **Done** — radius ≤4px, no coloured shadows |
| 23 | Subtle micro-interactions | **Done** — masked reveals, line-split headings, arrow motion |
| 24 | Curated scroll sequence | **Done** — hero → positioning → disciplines → integration → stats → work → clients → why → CTA |
| 25 | Responsive, no hover-dependent function | **Done** — verified 360→2560 |
| 26 | Accessibility incl. reduced motion | **Done** — axe zero, all motion inert under reduce |
| 27 | Performance | **Done** — AVIF, subset fonts, lazy loading, ~3KB motion library |
| 28 | Spacious dark footer | **Done** |
| 30 | No overdesign | **Done** — custom cursor and entrance animation removed at client request |
| 32 | Design tokens | **Done** |

---

## 3. Genuinely new work — unblocked, buildable now

| § | Item | Notes |
| --- | --- | --- |
| 7 | **Projects mega-menu** — By Sector / Featured projects with thumbnails | Services already has a mega-menu; Projects does not. Highest-value unblocked item |
| 16 | **People cards** upgraded, individual profile pages | Blocked in part — see §5 below |
| 17 | **Expertise page** as a large numbered editorial list with per-discipline capabilities | `/services` exists; needs the numbered-index treatment already used on the home page |
| 13 | **Project case-study template** — visual story with varied composition | Partially buildable; the information rail is blocked — see §5 |
| 10 | Editorial project index with a large featured project | Partially done; missing metadata is blocked |

---

## 4. Three direct conflicts in the brief

These need a decision because the brief contradicts either itself or the client's real data.

### 4.1 The statistics in §15 do not match the client's data

The brief lists **497** projects delivered, **248** hotels, **99** residential. The client's live API
records:

| Brief says | API actually says |
| --- | --- |
| 497 projects delivered | **500** |
| 248 hotels designed | **250** |
| 99 residential projects | **100** |
| 20+ years | 20 |
| 10+ GCC & beyond | 10+ Govt. Projects · "GCC & Beyond" is a separate Global Reach stat |

**Decision taken: keep the client's real numbers.** Changing published figures to invented ones
would be fabricating credentials, and §4 says not to change company information. If the client
wants 497/248/99, they should update their admin dashboard and the site will follow.

### 4.2 §5 proposes a new headline, §4 says do not change positioning

§5 suggests `Engineering intelligence behind exceptional spaces.` The client's actual tagline,
transcribed from their own site, is **"Translating technology into a seamless experience."**
These cannot both be honoured. Needs a decision.

### 4.3 §6 nav omits pages that exist and adds pages that do not

| Brief nav | Reality |
| --- | --- |
| Projects · Disciplines · About · People · Insights · Careers · Contact | **Insights does not exist** — no articles, no content of any kind |
| | **People** is currently a section on `/about`, not a route |
| | Brief omits **Quality** (a real page) and **Sectors** (six real pages) |
| | Brief omits **Home**, which was explicitly requested one message ago |

---

## 5. Blocked on client data — cannot be built honestly

The API stores exactly six fields per project: `name`, `category`, `country`, `scope_of_work`,
`description`, `image`.

| Brief asks for | Field | Status |
| --- | --- | --- |
| §10, §13 | **Year** | Does not exist |
| §13 | **Client** | Does not exist |
| §13 | **Scale** (floor area) | Does not exist |
| §7, §10 | **Project Type** distinct from sector (High-rise, Sports, Healthcare, Masterplanning) | Does not exist |
| §13 | **Services** separate from disciplines | Does not exist |
| §6 | **Insights** articles | None exist |
| §16 | Individual people profiles, photography | One of three leaders has no usable portrait (70×90px source); bios are one sentence each |

Every one of these would have to be invented. They will not be. The project case-study template
(§13) will be built with everything derivable, and the missing rail documented as a client ask —
this is already recorded in `AUDIT.md`.

**Separately: the hero photography is too low-resolution for full-bleed use.** Three of the
thirteen slides are under 1000px wide. §22 makes imagery the hero of the design; that ceiling is
set by the source files, not the code.

---

## 6. Proposed implementation order

Incremental, no functionality broken, each step verified against the existing gates.

1. **Projects mega-menu** (§7) — By Sector, By Discipline, Featured projects with thumbnails.
2. **Expertise page** (§17) — numbered editorial index with per-discipline capability and projects.
3. **Project case-study template** (§13) — varied image composition; information rail limited to
   real fields.
4. **People** (§16) — upgraded cards; profile routes only if the client supplies bios and photos.
5. **Featured-project moment** (§10) — one large editorial project block above the archive.
6. **Row-hover imagery** on the sectors table (§14).

Gates that must stay green throughout: axe zero, contrast AA, crimson ≤5%, CLS <0.02, no
horizontal overflow 360→2560, Lighthouse A/BP/SEO ≥95, build clean.

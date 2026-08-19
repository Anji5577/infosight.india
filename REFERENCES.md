# Reference sites — ELV / engineering design consultancy

Curated for **this** site's remaining gaps, not a list of famous firms. Every entry below was
either opened and reviewed directly, or drawn from a named published analysis — noted per entry.
Large-but-conventional corporate sites are deliberately excluded; a list of everyone is useless.

---

## Tier 1 — directly transferable, reviewed first-hand

### 1. Heatherwick Studio — `heatherwick.com/projects`
**Why it matters here:** it solves the exact problem Infosight has — a large portfolio someone
needs to actually get through.

- A **LIST view toggle** alongside the image grid, plus **search**. With 73 projects, browsing by
  picture is pleasant but useless if you are looking for one specific job.
- Metadata is ruthlessly minimal in the index: project name + `City, Country`. Nothing else
  competes with the photograph.
- Consistent aspect ratios and generous image area — the index is built for scanning, not reading.

**Take:** build the list/index view. This is the single highest-value idea on the list, and it is
already noted as a candidate in `PROMPT-V2.md`.

### 2. schlaich bergermann partner — `sbp.de`
**Why it matters here:** the closest philosophical match to the drawing-set concept, from a pure
engineering practice.

- **Restraint is the design.** Minimal copy, photography-first, no marketing voice. "We design
  outstanding projects" is the whole value statement.
- Identity comes from **built work rather than corporate positioning** — the rotating
  "we are consultants / engineers / designers / visionaries" line instead of a team page.
- **Typology as credibility**: Bridges, Stadia, Buildings, Towers. Capability is demonstrated by
  category of work, not described abstractly.
- Leads with **"3,800 projects realized worldwide"** — one hard number doing the work of a page
  of claims.

**Take:** Infosight's stats band already does the number. What is missing is sbp's *typology-led*
framing — right now disciplines and sectors are separate ideas; sbp fuses them.

### 3. LERA — `lera.com`
**Why it matters here:** its information architecture is almost exactly Infosight's.

- **Dual indexing by type AND region** — Mixed-Use Towers, Museums, Healthcare × East Asia, North
  America, Europe. That is precisely the sector + country filter pair already built.
- Copy is functionally descriptive with no hyperbole. Longevity is signalled quietly
  ("LERA 100") rather than boasted.
- Almost no animation. Content-first. The restraint reads as confidence.

**Take:** confirmation that the filter model is right, and a benchmark for tone. LERA is the
closest peer to aim at for *voice*.

---

## Tier 2 — worth studying, per a published 2026 analysis

From [Whitelam Media's review of engineering firm websites](https://whitelam.media/insights/best-engineering-firm-websites-2026).
Not independently verified beyond the homepage in each case.

### 4. Arup — `arup.com`
Dual navigation by **service and by market**, so a hotel developer and an acoustician both find
their way in. Project case studies carry **the data procurement teams actually need**. Noted
weakness: the complexity can overwhelm smaller buyers.

**Take:** Infosight's project pages carry scope and country but no delivery data. Procurement-grade
detail is what separates a portfolio from a brochure.

### 5. HDR — `hdrinc.com`
Cited as having the strongest **project page template**: photography, narrative, schedule data and
team credits together, with prose that "reads like real journalism, not marketing".

**Take:** the single best model for upgrading `/projects/[slug]`, which is currently one API
paragraph and a metadata rail.

### 6. Buro Happold — `burohappold.com`
Cited for a **unified brand voice across disciplines** — it reads as one practice, not a
federation of departments — and for a homepage that makes an actual argument about what
engineering is for.

**Take:** most relevant risk for Infosight. Eight disciplines can easily read as eight separate
businesses; the capability index is what holds them together.

### 7. Thornton Tomasetti — `thorntontomasetti.com`
Gives its computational design group (**CORE Studio**) a dedicated surface rather than burying it
in a services list.

**Take:** a model for giving Acoustics or SRA real depth instead of parity with the other six.

### 8. MKA — `mka.com`
A **filterable project archive by typology**, competing with far larger firms on information
architecture alone. (Homepage reviewed directly; the archive itself was not reachable.)

---

## Deliberately excluded, and why

| Site | Why not |
| --- | --- |
| **AKT II** (`akt-uk.com`) | The published analysis praised it as "photography-led with typography that signals design credibility". **I opened it and that is not what it is** — the homepage is news-centric, uses animated GIF icons for expertise areas, and does not lead with projects at all. Conventional for the sector. Included here only to correct the record |
| AECOM, Jacobs, Stantec, WSP, AtkinsRéalis, Dewberry | Large-scale corporate sites. Genuinely good at *information architecture* for 30+ sectors, but visually conventional. Study their navigation if the project count grows past a few hundred; do not take design cues |
| Mott MacDonald | Same — strong impact-area organisation, ordinary execution |
| Nagata Acoustics, Müller-BBM | The obvious acoustics peers, and the closest competitors by discipline. Both have functional, dated sites. Useful as evidence that **the bar in this specific niche is low** — which is the opportunity |

---

## What to actually do next, ranked

1. **List/index view on `/projects`** (Heatherwick). Highest value: 73 projects is too many to
   browse only as pictures.
2. **Richer project detail pages** (HDR). Currently one paragraph. Even completion year, client
   and building type would transform them — but this needs data the API does not hold yet.
3. **Typology-led framing** (sbp). Fuse discipline and sector rather than filtering by them
   separately.
4. **One discipline given real depth** (Thornton Tomasetti). Acoustics is the obvious candidate —
   it has 44 projects behind it, the most of any discipline with a genuine specialism story.

Items 2 and 3 need content the client does not currently store. Worth raising alongside the other
outstanding asks.

---

## Sources

- [Whitelam Media — The 15 best engineering firm websites in 2026](https://whitelam.media/insights/best-engineering-firm-websites-2026)
- [Heatherwick Studio projects](https://www.heatherwick.com/projects/)
- [schlaich bergermann partner](https://www.sbp.de/en/)
- [LERA Consulting Structural Engineers](https://www.lera.com/)
- [AKT II](https://www.akt-uk.com/)
- [MKA](https://www.mka.com/)
- [Buro Happold](https://www.burohappold.com/)
- [Arup — acoustic consulting](https://www.arup.com/en-us/services/acoustic-consulting/)
- [Müller-BBM Group](https://www.mbbm.com/en/)
- [Awwwards — architecture nominees](https://www.awwwards.com/inspiration_search/architect/)

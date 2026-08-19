# INFOSIGHT — Website Rebuild Prompt (run with `/loop`)

> Paste everything below the line into Claude Code.
> Recommended: `/loop` (no interval — let the model self-pace) so it iterates through the phases and self-reviews.

---

## MISSION

Rebuild **Infosight Infrastructure Consultants LLP** (`https://info-sight.in/`) as a top-1%-tier, luxury, editorial-grade consulting website.

**Two hard rules:**

1. **The existing site is a CONTENT SOURCE ONLY.** Fetch every fact, name, project, image, service description, address and number from it. Take **zero** design inspiration from it — not the layout, not the type, not the spacing, not the components, not the gradients, not the card styles, not the swiper, not the emoji icons, not the AOS animations. Assume everything visual about the current site is wrong and start from a blank canvas.
2. **Keep the brand colours only.** The logo is a crimson-red wordmark. Everything else — typography, grid, motion, imagery treatment, component language — is yours to design at a Zaha-Hadid-monograph / Foster+Partners / Arup / Buro Happold level of restraint.

The audience is developers, hotel groups and government clients spending eight figures. The site must feel like it belongs to a firm that designs the acoustics for a national high court. **Quiet luxury, not flashy.** Confidence through whitespace, typography and photography — never through gradients, glows or bounce animations.

---

## PHASE 0 — HARVEST THE CONTENT (do this first, in full)

The live site is a React SPA; its HTML is empty. **Do not scrape the rendered page.** Pull structured JSON directly from its public API:

```
https://infosightapi.emedha.in/api/projects           → 73 projects (name, category, country, scope_of_work, description, image)
https://infosightapi.emedha.in/api/services           → 8 service detail pages (heading, paragraph, bullet_points, image)
https://infosightapi.emedha.in/api/services-menus     → the 8 service names + ids
https://infosightapi.emedha.in/api/clients            → 7 client logos (name + image URL)
https://infosightapi.emedha.in/api/why-choose-cards   → the stat counters
https://infosightapi.emedha.in/api/hero-sliders       → 13 hero images (title, location, image, order_no)
https://infosightapi.emedha.in/api/careers            → 3 open roles with full JD sections
```

A verified snapshot of all of these is already saved at `_source-snapshot/*.json` — use it as ground truth / offline fallback if any endpoint is down. Re-fetch live to confirm nothing changed.

**Download every image to `public/media/` and serve locally.** Do not hotlink `infosightapi.emedha.in` in production markup. Convert to WebP/AVIF, generate responsive `srcset` widths (480/960/1440/1920), and produce a blurhash or 20px LQIP placeholder for each. Preserve the original filename → new filename mapping in `content/media-map.json`.

Static copy (About, Contact, Quality Policy, leadership bios, footer) is embedded in the JS bundle at `https://info-sight.in/static/js/main.1b9e265e.js` — extract it from there. All of the verified copy is also transcribed in **APPENDIX A** below; treat the appendix as authoritative and cross-check against the live bundle.

---

## BRAND SYSTEM

### Colour — derived from the logo, nothing else

Sample the actual logo pixels from `_source-snapshot/logo192.png` and confirm, but these are the verified brand values already in use:

```
--infosight-crimson    #D50032   /* primary — the logo wordmark red */
--infosight-red        #E40613   /* secondary red, used across the current site */
--infosight-deep       #8E0021   /* darkened crimson for hovers/pressed */
--infosight-oxblood    #660309   /* deepest tint, for dark-on-dark accents */
```

Build the rest of the palette as a **near-monochrome architectural neutral scale** so the crimson stays rare and therefore expensive-looking:

```
--ink-950  #0A0A0B    /* near-black, primary dark surface */
--ink-900  #121214
--ink-800  #1C1C1F
--ink-600  #4A4A50
--ink-400  #8A8A93
--ink-200  #D6D6DA
--ink-100  #ECECEF
--paper    #FAFAF8    /* warm off-white, NOT pure #FFF */
--paper-0  #FFFFFF
```

**Crimson discipline — enforce this:** crimson appears on no more than ~5% of any viewport. Permitted uses: the logo, one primary CTA per screen, active nav underline, section eyebrow rules, hover states, stat numerals, and thin 1–2px accent rules. **Forbidden:** crimson section backgrounds, crimson gradients, crimson body text, crimson card fills, crimson headings, red-tinted glass, red glows.

Ship full light and dark themes. Dark is `--ink-950` surfaces with `--paper` text; light is `--paper` with `--ink-900`. Define every colour as a token on `:root`; override tokens only inside `@media (prefers-color-scheme: dark)` and `[data-theme="dark"]`. All text must clear **WCAG AA (4.5:1)**; large display type at minimum 3:1. Verify crimson-on-white and crimson-on-ink contrast programmatically and adjust the tint if it fails.

### Typography

Two families maximum.

- **Display / headings:** a high-contrast editorial serif or a precise geometric grotesk with tight tracking. Suggested pairings — `Canela`/`Ivar` style serif, or `Neue Haas Grotesk`/`Suisse Int'l` style grotesk. Free equivalents: **Instrument Serif**, **Fraunces**, or **Söhne**-alike → use **Inter Tight** / **General Sans** / **Satoshi**.
- **Body / UI:** **Inter** or **Söhne**-alike at 16–18px base, `line-height: 1.65`, `letter-spacing: -0.011em`.
- Self-host fonts as WOFF2 with `font-display: swap` and preload the display weight. No Google Fonts CDN calls.
- Fluid type scale using `clamp()`, ratio ~1.25 mobile → ~1.333 desktop. Hero display can reach `clamp(2.75rem, 7vw, 7.5rem)`.
- **Kill the current site's typography entirely** — no Poppins, no 2.5rem centred red `h2` with a decorative underline.

### Layout & grid

- 12-column grid, `max-width: 1440px` content, generous asymmetric gutters. Use `72px`/`96px`/`128px` vertical section rhythm on desktop, `48px`/`64px` on mobile.
- **Asymmetry is the point.** Do not centre everything. Offset headings against images, let captions hang in the margin, use editorial two-column text blocks with a 60/40 split.
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 / 160.
- Radii: `2px` or `4px` maximum on interactive elements, `0` on image containers. **No `border-radius: 12px+` soft cards.** Sharp corners read as architectural.
- Elevation: use hairline `1px solid var(--ink-200)` borders and generous whitespace instead of drop shadows. If a shadow is needed: `0 1px 2px rgba(10,10,11,.04), 0 8px 24px rgba(10,10,11,.06)` — never coloured, never larger.

### Motion

- Everything `cubic-bezier(0.22, 1, 0.36, 1)` (or `cubic-bezier(0.16,1,0.3,1)`), 200–400ms for UI, 600–900ms for scroll reveals.
- Scroll reveals: **opacity + 16–24px translateY only.** No zoom-in, no flip, no bounce, no stagger longer than 60ms per item.
- Hero images: slow `scale(1.0 → 1.06)` Ken Burns over 8–10s, or a masked reveal. Cross-fade between slides, never slide-push.
- Hover on project cards: image scales `1.0 → 1.04` inside a fixed `overflow:hidden` frame, caption metadata fades in, a crimson hairline draws left-to-right.
- **Respect `prefers-reduced-motion: reduce`** — disable all transforms and autoplay, keep opacity fades under 150ms.
- No AOS library. Use IntersectionObserver + CSS, or Framer Motion if the stack is React.

### Imagery

The project photography is the hero of this site — architectural renders of towers, stadiums, high courts, resorts. Treat it like a monograph:

- Full-bleed and edge-to-edge where possible. Let images breathe at 16:9, 4:5 and 3:2 — vary the aspect ratios deliberately.
- Apply a consistent grade: subtle desaturation (`saturate(0.92)`) plus a `--ink-950` overlay at 20–45% where text sits on top. Never a red overlay.
- Every image gets a real `alt` written from the project name, country and scope.
- Lazy-load everything below the fold; `fetchpriority="high"` on the LCP hero image only.

---

## TECH STACK

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS**, static-export friendly.
- Content: fetch at build time into typed modules under `content/` (`projects.ts`, `services.ts`, `clients.ts`, `careers.ts`, `stats.ts`, `site.ts`). Include a `scripts/sync-content.ts` that re-pulls the API + images and regenerates those modules, so the client can refresh content later.
- Keep the existing admin API contract intact — the client has an admin dashboard at `/admin-login` writing to `infosightapi.emedha.in`. **Do not break the data shape.** Build the front end to consume the same field names (`name`, `category`, `country`, `scope_of_work`, `description`, `image`, `heading`, `paragraph`, `bullet_points`, `menu_name`, `client_name`, `post`, `experience`, `sections`, `order_no`).
- The contact form (`POST /api/contact`) and careers application (`POST /api/apply`, multipart with a `resume` file) must keep working against the same endpoints.
- Accessibility: semantic landmarks, skip link, visible focus rings (2px crimson outline with 2px offset), full keyboard nav, `aria-live` on form results, correct heading order, `prefers-reduced-motion`.
- Performance budget: **LCP < 2.0s, CLS < 0.02, INP < 150ms**, Lighthouse ≥ 95 across Performance / Accessibility / Best Practices / SEO on mobile.
- SEO: per-page `metadata`, OpenGraph images generated per project, JSON-LD `Organization` + `ProfessionalService` + `BreadcrumbList` + `JobPosting` (for the 3 open roles), `sitemap.xml`, `robots.txt`.

---

## SITE MAP & SECTION SPEC

Routes: `/`, `/about`, `/services`, `/services/[slug]` (8), `/projects`, `/projects/[slug]` (73), `/quality-policy`, `/careers`, `/contact`. Keep `/admin-login` and `/admin-dashboard` functional.

### Global — Header

Transparent over the hero, then a solid `--paper`/`--ink-950` bar with a hairline bottom border on scroll. Logo left (crimson wordmark, use the real asset). Nav: Home · About · Services (mega-menu, 8 items in 2 columns with a preview image) · Projects · Quality · Careers · Contact. One outlined CTA "Start a Conversation". Locale-agnostic, no country flags. Mobile: full-screen overlay menu, staggered link reveal, large 32px+ type.

### `/` Home

1. **Hero** — full-viewport. Cinematic cross-fade through the 13 hero slides (see Appendix A). Bottom-left overlay shows the current project title + location in small caps with a crimson hairline above it; a slim progress indicator, not dots. Headline: **"Translating technology into a seamless experience."** Sub: *Engineering • AV • ICT • Security*. Two CTAs: "View Our Work" (crimson solid) and "Our Services" (ghost).
2. **Positioning statement** — a single large editorial paragraph, offset left, huge type, plenty of air:
   > Established in 2007, Infosight is a trusted design consulting firm delivering specialised expertise across Acoustics, Security, Security Risk Assessment, IT/ICT, IBMS, Audio-Visual, Sustainability and Project Management.
3. **Capabilities** — the 8 disciplines as a numbered editorial index (01–08), not as icon cards. Row layout on desktop: number, name, one-line descriptor, arrow. Hover expands a preview image to the right. No emoji icons — use thin 1.5px stroke line icons or numerals only.
4. **Stats band** — full-bleed `--ink-950` section, count-up on scroll, crimson numerals, thin dividers: 20 Years of Experience · 500 Projects Delivered · 250 Hotels Designed · 100 Residential Projects · 10+ Govt. Projects · 100 Mixed-Use · Global Reach (GCC & Beyond).
5. **Selected work** — 6–8 flagship projects in an asymmetric editorial grid (mixed 4:5 and 16:9 tiles, deliberately uneven). Feature: High Court Amaravati · Legislative Assembly Amaravati · Amaravati Central Park · Sabah Al Salem Stadium · Hilton Waldorf Astoria Palm Jumeirah · King Salman Park Royal Arts Complex · Oceanarium Jeddah · Armani Beach Residences. Link to `/projects`.
6. **Clients** — 7 logos (Accor, Marriott, Hilton, Hyatt, EMAAR, ALDAR, Landmark Group) in a restrained monochrome row that goes full-colour on hover. Caption: *Trusted by brands who shape excellence with us.*
7. **Why Infosight** — the four differentiators as a 2×2 editorial block: Technical Expertise · Precision in Design · Timely Delivery · Methodical Approach (copy in Appendix A).
8. **CTA band** — dark, single line, one crimson button.

### `/about`

Hero image + kicker. Then: the 2007 founding story and the 150+ years cumulative experience statement; the "Our team of consultants and design engineers…" paragraph; the international-brands track record paragraph; a stats strip; **Our Management** — three leaders as large portrait cards with generous whitespace (K S N Prasad, Managing Director; Vamsidhar Babu Komatineni, Managing Director – India; Suresh Kumar G) with their bios; and the four Core Values (Leadership, Excellence, Proficiency, Commitment) as a typographic strip, **no emoji**.

### `/services` and `/services/[slug]`

Index page: the 8 disciplines as full-width editorial rows, each with its hero image, name, and lead paragraph, alternating image left/right.

Detail pages (slugs): `acoustics`, `security`, `sra`, `it-ict`, `ibms`, `av`, `sustainability-green-building`, `project-management`.

Each detail page: full-bleed hero with the discipline image + name; the lead paragraph set large; then the capability bullets rendered as a **clean two-column checklist with thin crimson tick marks** — strip the `•\t` prefixes from the API strings. Add a sticky in-page nav for long lists, a "Related Projects" strip filtered by `scope_of_work` matching the discipline, and prev/next discipline links at the foot.

### `/projects` — the centrepiece. All 73 projects, with images.

- Filter bar: **All · Hospitality (39) · Residential (15) · Corporate & Government (6) · Recreational (6) · Mixed Use (6) · Educational & House of Worship (1)**. Secondary filter by country: UAE, Saudi Arabia, India, Oman, Kuwait, Qatar, Egypt, Ghana, Iraq, Bahrain, Tanzania. Optional filter by scope (Acoustics / Security / SRA / IT / AV / IBMS).
- Grid: masonry-ish editorial layout, 3 columns desktop / 2 tablet / 1 mobile, with an occasional full-width feature row. Animate filter transitions with FLIP or a layout animation — no jump-cut re-render.
- Card: image in a fixed frame, project name in display type, country + category as small caps metadata, scope-of-work as thin outlined chips. Crimson hairline draws on hover.
- Detail page `/projects/[slug]`: full-bleed hero image, project name, a metadata rail (Category · Country · Scope of Work), the full description set as an editorial column at ~65ch, and a "More in {category}" strip. Slugify names into stable URLs.
- **Every one of the 73 projects must be present with its real image and real description.** Verify the count programmatically in the build and fail the build if it is not 73.
- Fix the obvious data typos in the display layer only (leave the API untouched): "Acosutics" → "Acoustics" (Al Areen Palace), trim the leading space on " Golden Triangle Project", and note that "Legislative Assembly, Amaravati" is mis-categorised as Hospitality — display it under Corporate & Government via an override map in `content/overrides.ts`, and leave a comment explaining why.

### `/quality-policy`

Header + the Quality Management premise paragraph. Then the five policy pillars as a restrained editorial list (Customer Focus, Management Commitment, Employee Integration, Teamwork, Individual Responsibility — copy in Appendix A) and the four Core Values.

### `/careers`

Header: *Explore opportunities to grow and build your future with us.* List the 3 open roles (Senior IBMS Design Engineer · Senior BIM Engineer · Senior ELV (Security, IT, AV) Design Engineer) as expandable rows showing experience, full description and the JD `sections`. Application form posts multipart to `/api/apply` with fields `name`, `email`, `mobile`, `organization`, `job_title`, `message`, `resume`. Validate file type/size client-side, show inline errors, and confirm with an accessible success state — **no SweetAlert modals**.

### `/contact`

Split layout: form left, offices right. Three offices, each as a clean block with a crimson location mark:

- **UAE** — 1402, BB1 Tower, Mazaya Business Avenue, Jumeirah Lake Towers, Dubai, UAE · +971 505141005 · suresh@info-sight.net
- **Andhra Pradesh – India** — Infosight, NH16, Tadepalli, Guntur District, Andhra Pradesh – 520012, India · +91 90357 27034 · vamsi@info-sight.net
- **Karnataka – India** — No.6, J S Complex, Attibele, Sarjapur – Bangalore, Pin 562107, India · +91 90357 27034 · vamsi@info-sight.net

Form fields: name, email, mobile, subject, message → `POST /api/contact`. Button copy: **"Start a Conversation"** (replace "Let's Get Talking!"). Map embed styled to a desaturated/dark theme, lazy-loaded behind a click-to-load placeholder so it doesn't cost LCP.

### Global — Footer

Dark `--ink-950`. Four columns: logo + tagline + LinkedIn (`https://www.linkedin.com/company/infosight-infrastructure-consultants-llp/`); the 8 disciplines; company links; the three offices condensed. Bottom bar: *© 2026 Infosight Infrastructure Consultants LLP. All rights reserved.* — update the stale 2025 copyright and make the year dynamic.

---

## THE LOOP — iterate until every box is ticked

Work through these passes. After each pass, run the checks, write findings to `AUDIT.md`, fix what failed, and continue. Do not declare done until every item passes.

**Pass 1 — Content integrity**
- [ ] All 73 projects rendered, each with its real image, category, country, scope and description. Count asserted in the build.
- [ ] All 8 services with full paragraphs and every bullet, `•\t` prefixes stripped.
- [ ] All 13 hero slides, 7 client logos, 7 stats, 3 job posts present.
- [ ] All three office addresses, both phone numbers, both emails, LinkedIn URL correct.
- [ ] Every image downloaded locally, converted, `srcset` generated, no hotlinks remain.
- [ ] Zero lorem ipsum, zero placeholder text, zero invented facts.

**Pass 2 — Design integrity**
- [ ] Zero visual DNA carried over from the old site. Open the old site and the new one side by side; if any section reads as a restyle rather than a redesign, rebuild it.
- [ ] Crimson occupies ≤5% of every viewport. Screenshot each page and check.
- [ ] No emoji anywhere. No decorative red underlines. No `border-radius` above 4px on cards. No coloured shadows. No Poppins.
- [ ] Typography scale is consistent; no more than two font families; optical alignment on display type.
- [ ] Layouts are asymmetric and editorial, not a grid of identical centred cards.

**Pass 3 — Responsive & theme**
- [ ] Verify at 360, 390, 768, 1024, 1280, 1440, 1920 and 2560px. No horizontal scroll anywhere; wide tables/lists scroll inside their own container.
- [ ] Light and dark themes both complete and correct; system-default state renders properly with no unstyled flash.
- [ ] Touch targets ≥44px; mobile menu fully keyboard and screen-reader operable.

**Pass 4 — Accessibility & performance**
- [ ] Lighthouse ≥95 on all four categories, mobile emulation, on `/`, `/projects`, `/services/acoustics` and `/contact`.
- [ ] axe-core reports zero violations.
- [ ] Contrast verified for crimson on every surface it touches.
- [ ] `prefers-reduced-motion` fully honoured.
- [ ] LCP < 2.0s, CLS < 0.02.

**Pass 5 — Functional**
- [ ] Contact form and careers application both submit successfully against the live API and handle failure states gracefully.
- [ ] Every internal link resolves; all 73 project slugs and 8 service slugs generate.
- [ ] `sitemap.xml`, `robots.txt`, JSON-LD and OG images all validate.
- [ ] `npm run build` completes clean with zero TypeScript errors and zero console warnings at runtime.

**Pass 6 — The 1% test**
Look at the finished site and ask honestly: *would this sit comfortably in a portfolio next to Arup, Buro Happold or Foster + Partners?* Name the three weakest moments on the site, fix them, and repeat this pass until the answer is yes.

Take screenshots at each pass and report them. When everything passes, summarise what changed, what data was corrected, and anything the client needs to supply (higher-resolution logo, professional leadership portraits, any missing project photography).

---

## APPENDIX A — VERIFIED COPY (transcribed from the live bundle)

**Company:** Infosight Infrastructure Consultants LLP · **Founded:** 2007
**Tagline:** "Translating technology into a seamless experience." · **Kicker:** Engineering • AV • ICT • Security

**Positioning:** Established in 2007, Infosight is a trusted design Consulting Firm delivering specialized expertise across Acoustics, Security, Security Risk Assessment (SRA), IT/ICT, Integrated Building Management Systems (IBMS), Audio-Visual (AV), Sustainability, and Project Management. Serving Hospitality, Corporate, Government, and Healthcare sectors, our work is backed by over 150 years of cumulative experience, with designs engineered for precision, scalability, and long-term performance.

**Leadership depth:** Established in 2007, the firm is led by a founder with over 40 years of experience in the GCC market. Our senior associates contribute an additional 15–20 years of domain expertise each, bringing together more than 150 years of cumulative professional experience within the organization.

**Team capability:** Our team of consultants and design engineers specializes in the design of integrated ELV systems, encompassing Acoustics, Security, SRA, IT/ICT, IBMS, AV, Sustainability & Green Building, Project Management and supported by many years of hands-on experience across these domains. We deliver dedicated expertise, ensuring performance-driven and compliant design solutions.

**Track record:** With a strong track record of collaboration with renowned international brands such as Marriott, Accor, Hilton, Hyatt, Kempinski, Pullman, Starwood, Meraas, Musanada, Dubai Properties, Aldar, Majid Al Futtaim, Amity, Landmark, and Masdar, we offer best-in-class infrastructure domain knowledge. Our experience spans Hospitality, Government, Corporate and Enterprise, Education, Residential, and Sports and Stadium developments.

**Why Infosight:**
- *Technical Expertise* — Developing technical expertise in every field we involve is our key objective.
- *Precision in Design* — Exactness in design is what we try to achieve through series of coordination with all stakeholders.
- *Timely Delivery* — Keeping up with the delivery expectations of our customers is our most valuable intent.
- *Methodical Approach* — Our design process goes through a methodical approach to ensure details are covered as agreed with our customers.

**Quality Management premise:** Infosight's Quality Management system is founded based on the premise that quality measures will result in less reworks, higher productivity, lower cost and increased stakeholder satisfactions while meeting our agreed expectations with our customers.

**Quality Policy pillars:**
- *Customer Focus* — The satisfaction of customers shall be the primary focus of quality management activities.
- *Management Commitment* — Company management is fully committed to their Quality Policy through active participation in quality improvement activities.
- *Employee Integration* — Employees are integral to the quality process and management shall work closely with them to meet customer's needs.
- *Teamwork* — Staff shall be encouraged to participate in quality improvement activities through teamwork.
- *Individual Responsibility* — All staff shall have individual responsibility for understanding and applying this quality policy in the performance of their tasks.

**Core Values:** Leadership · Excellence · Proficiency · Commitment

**Management:**
- **K S N Prasad**, Managing Director — Mr. Prasad has more than 3 decades of rich and varied experience in the field of IT infrastructure, low-current systems, ICT, AV, and various ELV systems.
- **Vamsidhar Babu Komatineni**, Managing Director – India — Mr. Vamsidhar is a highly accomplished professional with over 36 years of diverse experience spanning manufacturing, consultancy, real estate, and training.
- **Suresh Kumar G** — Mr. Suresh Kumar has over 27 years of experience in the field of technology and more than 17 years of consulting experience in the IT/AV/security/ELV fields.
- *(An Instrumentation & Electronics Engineer with twelve years in security consulting and management is also listed on the current site — confirm the name with the client before publishing.)*

**Section leads to reuse:**
- Projects — *Discover our curated collection of projects, each a reflection of refined craftsmanship, elegant design, and uncompromising quality.*
- Clients — *Trusted by brands who shape excellence with us.*
- Careers — *Explore opportunities to grow and build your future with us.*
- Contact — *Reach out to us for tailored consulting services.*

**Hero slides (in order):** Amaravati Central Park (Andhra Pradesh, India) · High Court, Amaravati (India) · Legislative Assembly, Amaravati (Andhra Pradesh, India) · Amara Raja Corporate Office (Andhra Pradesh, India) · Marriott Fairfield (Dehradun, India) · Amara Hospital (Andhra Pradesh, India) · Yas W Hotel Refurbishment (Abu Dhabi, UAE) · The Island Project – MGM, Bellagio & Aria Hotels (UAE) · W Hotel and ALEF Residences, The Palm (Dubai, UAE) · King Abdul Aziz Road (KAAR) – 2 Kempinski, 1 Taj & 1 Hilton (KSA) · New Palace of Justice (Kuwait) · Sabah Al Salem Stadium (Kuwait) · King Salman Park – 2 Mosque & Post Office (KSA)

**Full project list, service copy, client logos, stats and job descriptions:** see `_source-snapshot/*.json` — 73 projects, 8 services with complete bullet lists, 7 clients, 7 stats, 3 roles, all with live image URLs.

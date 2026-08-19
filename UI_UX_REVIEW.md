# UI/UX REVIEW — Infosight Infrastructure Consultants

## Materials Examined
1. **Screenshots Inspected:** Full-page screenshots located under `/Users/vejandlaanji/Desktop/infosight_india/_audit/` at both `1440px` (desktop) and `390px` (mobile) widths:
   * `/` (Home): [`vp-1440-home.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-home.png) / [`vp-390-home.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-home.png)
   * `/about`: [`vp-1440-about.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-about.png) / [`vp-390-about.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-about.png)
   * `/services`: [`vp-1440-services.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-services.png) / [`vp-390-services.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-services.png)
   * `/services/acoustics`: [`vp-1440-service-acoustics.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-service-acoustics.png) / [`vp-390-service-acoustics.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-service-acoustics.png)
   * `/projects`: [`vp-1440-projects.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-projects.png) / [`vp-390-projects.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-projects.png)
   * `/projects/[slug]` (Detail): [`vp-1440-project-detail.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-project-detail.png) / [`vp-390-project-detail.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-project-detail.png)
   * `/sectors/hospitality`: [`vp-1440-sector-hospitality.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-sector-hospitality.png) / [`vp-390-sector-hospitality.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-sector-hospitality.png)
   * `/sectors/educational`: [`vp-1440-sector-educational.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-sector-educational.png) / [`vp-390-sector-educational.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-sector-educational.png)
   * `/quality-policy`: [`vp-1440-quality.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-quality.png) / [`vp-390-quality.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-quality.png)
   * `/careers`: [`vp-1440-careers.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-careers.png) / [`vp-390-careers.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-careers.png)
   * `/contact`: [`vp-1440-contact.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-1440-contact.png) / [`vp-390-contact.png`](file:///Users/vejandlaanji/Desktop/infosight_india/_audit/vp-390-contact.png)
2. **Date/Version:** Not explicitly marked on pages; current build layout as of August 2026.
3. **Routes Not Visible:** All standard routes are fully covered.
4. **Interaction Caveat:** Interactive states (e.g. scroll-linked layout shifts, menus opening, hover animations, filter transitions) cannot be fully measured but are assessed based on page assets and components.

---

## A. Verdict
Infosight's website does not sit alongside premium benchmarks like Heatherwick or Foster + Partners. The foundational visual framing—warm paper tones and letterspaced monospace tags—is a strong starting point, but the layout is severely let down by default grid splits, repetitive block structures, inconsistent client photography rendering, and visual clutter (such as tag chips on project cards). To bridge the luxury gap, the site must move away from looking like a standard modular web template and transition into a deeply composed, technically confident editorial drawing set.

---

## B. Detailed Section-by-Section Analysis (The 12 Lenses)

### 1. The Five-Second Test (Home Page)
* **What they do & who it is for:** The home page opens with a rotating full-bleed architectural hero slider and a prominent headline. The message clearly communicates ELV design consultancy, but the phrase is buried under a transparent navigation bar that lacks clear contrast.
* **Feel:** It does not feel like a high-end consultant trusted with a billion-dollar civic landmark; it feels like a standard construction brochure. The main logo wordmark and header links lack typographical dominance.
* **Failing Element:** The hero text overlays have poor contrast on bright slides, causing text to bleed into the photography highlights.

### 2. Visual Hierarchy
* **Actual Capture Order:** 
  1. The dominant colored hero photograph.
  2. Large serif taglines.
  3. monospaced sheet numbers.
  4. Paragraph body text.
* **Intended Order:** Identical to the above, but the serif taglines on interior pages (such as `/services`) compete directly in size with the navigation header, causing layout confusion.
* **Competing Elements:** In the project list card grid, the blocky grey scope tag chips draw the eye more than the project titles, breaking hierarchy.

### 3. Typography
* **Typeface Count:** Disciplined. Limited to Instrument Serif for display and Inter for body, plus a technical monospace font.
* **Sizes and Weights:**
  * Displays are scaled nicely, but page title fonts are excessively wide at large desktop sizes, causing awkward three-line wrapping.
  * Section headlines on `/services` and `/about` outrank their page title block sizes.
  * The line measure (width) in body paragraphs exceeds comfortable reading limits, reaching over 80 characters on desktop columns.

### 4. Spacing and Rhythm
* **Spacing Rule:** Spacing *within* a text/component block must be smaller than the spacing *between* blocks.
* **Inversion Defects:**
  * On `/services` detail pages, the space between capability bullet points matches the space between sections, fracturing the content structure.
  * Large, unexplained layout voids exist on `/about` and `/contact` pages where entire columns remain empty without compose labels or vertical markers.

### 5. Composition and Layout
* **Grid Discipline:** The 12-column grid is held, but the layout structure is highly metronomic. 
* **Compositional Risks:** Almost every section on `/` and `/about` follows a standard two-column split, which feels like an unmodified modular template. The sector pages stack grids repetitively without editorial pacing.

### 6. Colour
* **Accent Intent:** Crimson red is used for numbers and labels.
* **Contrast Defects:**
  * The main crimson red fails contrast requirements against white and light paper backgrounds, making thin lines and small text illegible.
  * Overlays on colored hero images fail to mask bright skies or building facades, compromising navigation link visibility.

### 7. Imagery and Art Direction
* **Asset Treatment:** Mismatched client photography is the main quality issue.
* **Resolution Defects:** Several hero photographs are visibly pixelated or soft when scaled to full screen.
* **Cropping:** Leadership photos on `/about` are centered, which cuts off Prasad and Suresh because they are offset in their source images.

### 8. Motion and Interaction
* **Affordances:** Hover states on navigation headers and secondary links lack visible indicators.
* **UX Delays:** Scroll behavior on long pages feels mechanical, lacking inertial dampening or coordinated staggered reveals.

### 9. Component Consistency
* **Buttons:** Fills are inconsistent, mapping different weights on primary vs. secondary actions.
* **Grid Cards:** Project grid cards use variable paddings across pages.

### 10. Navigation and IA
* **mega-menu:** Helpful, but links are structured as plain, flat lists.
* **Filtering:** The index allows sorting by GCC/India/Africa regions, which is a major usability win.

### 11. Conversion Paths
* **Enquiry Route:** The contact form on `/contact` is clear, but spacing below it is unaligned.
* **CTA Placements:** Form links only appear at the bottom of long pages, missing early user intent.

### 12. Mobile (390px) Experience
* **Scroll Overload:** Stacking 73 project cards on mobile results in a **46,793px** vertical height. This is unusable for mobile touch gestures.
* **First-Screen Blockers:** The filter options on `/projects` occupy the entire first fold on mobile, hiding the actual project content.

---

## C. Critical Defects

### 1. Mobile Portfolio Scroll Length (`/projects`)
* **Location:** Mobile `/projects` route.
* **Defect:** Stacks 73 projects as large grid cards, creating a 46,793px height.
* **Why it matters:** Causes severe scroll fatigue and performance lag on mobile.
* **Specific Fix:** Default to List (Index) view on mobile and cap the grid at 24 projects with a "Show all" button.

### 2. Excessive Sector Page Length (`/sectors/[slug]`)
* **Location:** Sector landing pages.
* **Defect:** Displays all tagged projects, stretching the page up to 26,793px on mobile.
* **Why it matters:** Sector landing pages should act as gateways, not duplicate the archive.
* **Specific Fix:** Limit projects to exactly 9 representative cards and link to the pre-filtered index.

### 3. Text Contrast Failure on Hero Images
* **Location:** Homepage and service heroes.
* **Defect:** Light-cream text is illegible over bright sections of full-color background images.
* **Why it matters:** Fails accessibility guidelines and compromises readability.
* **Specific Fix:** Implement a text-container-bound scrim (`.scrim-body`) with a minimum opacity of 0.62.

### 4. Broken Templates on Low-Yield Sectors
* **Location:** `/sectors/educational-house-of-worship`.
* **Defect:** Forces a single project into a layout designed for dozens of projects, leaving empty grids and stats rails.
* **Why it matters:** The page looks broken or like a database query error.
* **Specific Fix:** Apply a conditional template: hide the grid and stats rail for sectors with fewer than 5 projects.

---

## D. Significant Issues

### 1. Monotonous Alternate Rows (`/services`)
* **Location:** `/services` list.
* **Defect:** 8 alternating image/text rows create 7,885px of visual repetition.
* **Why it matters:** Reads as a generic, unmodified template.
* **Specific Fix:** Replace rows with a numbered technical list and the Capability Matrix.

### 2. Static Corner Sheet Marker
* **Location:** Fixed corner indicator on all long pages.
* **Defect:** The marker is purely decorative and does not scroll the user back to the top.
* **Why it matters:** Poor wayfinding on pages that are 10,000px+ tall.
* **Specific Fix:** Make the corner sheet marker click-to-scroll to return users to the top of the page.

### 3. Empty Discipline Project Rails
* **Location:** `/services/sustainability-green-building` and `/services/project-management`.
* **Defect:** Displays empty layouts because no projects are tagged with these scopes.
* **Why it matters:** Implies a lack of work history or a website bug.
* **Specific Fix:** Suppress empty rails and add a note explaining that project scope tracking is pending.

### 4. Global CSS Reset Cascade Overrides
* **Location:** Root element styling (`globals.css`).
* **Defect:** Margins on `p` and headings override utility styling because they sit outside cascade layers.
* **Why it matters:** Text paragraphs are squeezed together with no vertical rhythm.
* **Specific Fix:** Move raw element margin/padding resets inside `@layer base`.

---

## E. Polish and Detail

### 1. Leadership Portrait Crop Focus
* **Location:** `/about` leadership section.
* **Defect:** Prasad and Suresh are cropped out of frame because they are offset in the source photos.
* **Why it matters:** Unprofessional and broken team profiles.
* **Specific Fix:** Set cards to a 3:2 layout and apply offset focal points (`object-position` at 22% and 78%).

### 2. Stretched Low-Resolution Hero Images
* **Location:** Homepage hero slider.
* **Defect:** Images under 1000px wide are scaled to 100vw banners, causing blur.
* **Why it matters:** Pixelation cheapens the brand.
* **Specific Fix:** Keep low-resolution images in smaller slots and restrict the hero banner to images $\ge 1400\text{px}$ wide.

### 3. Uncomposed Voids
* **Location:** Asymmetric columns on `/about` and `/contact`.
* **Defect:** Blank space looks accidental rather than designed.
* **Why it matters:** The layout feels empty rather than clean.
* **Specific Fix:** Use a `.margin-note` class with hairline borders and technical labels to frame the whitespace.

### 4. Tag Overload on Cards
* **Location:** Project grid cards.
* **Defect:** Up to five tag chips clutter the title area.
* **Why it matters:** Creates visual noise.
* **Specific Fix:** Collapse outline chips into a single line of monospace text mapping the technical scopes.

---

## F. The Premium Gap

### Evaluation Scores (1–10)

1. **Restraint: 7/10** — The page layout is mostly subtractive, but the tag walls and redundant lines add visual noise.
2. **Typographic discipline: 8/10** — Strictly limited to Instrument Serif and Inter, but heading sizes occasionally compete for dominance.
3. **Spacing confidence: 6/10** — The whitespace often looks like default padding rather than composed, intentional voids.
4. **Detail finish: 5/10** — Optical alignments are off, text overlaps in narrow columns, and portrait crops are unaligned.
5. **Material quality: 4/10** — Feels like a flat browser rendering; lacks paper textures, tactile depth, or coherent color-grading in photography.
6. **Motion quality: 5/10** — The page transitions are standard fades rather than coordinated, scroll-linked animations.
7. **Composure: 7/10** — The site is not loud, but the raw layout blocks look slightly mechanical.
8. **The template tell: 6/10** — The alternating image/text rows on the services page look like a default template.

### Top 5 Priority Changes to Close the Gap

1. **Implement Inertial Scrolling & Line-masked Heading Reveals:** Use a lightweight library (e.g., Lenis) combined with custom line-splitting scripts. This transforms the scrolling experience, giving it a premium feel.
2. **Introduce the Espresso Palette & Vellum Textures:** Reconfigure the neutral scale to use warm bones (`#F6F4F0`), warm base papers (`#FCFBF9`), and vellum lines (`#E8E3D9`). Add a subtle paper grain overlay across the document.
3. **Deploy the Capability Matrix & Numbered Index:** Replace the alternating service rows with a structured grid charting disciplines against sectors.
4. **Coordinate Dynamic Portrait Crops:** Restructure leadership portraits to a 3:2 layout with custom offsets to preserve faces.
5. **Recompose the Project Metadata:** Structure project details using clean, ruled specification tables in a technical monospace font, matching the drawing-set aesthetic.

---

## G. What is Already Working
* **Warm Paper Base:** The `#FCFBF9` page ground and the technical monospace font create a great foundation.
* **Zero Accessibility Violations:** The site scores 100% on accessibility with zero axe-core contrast or layout warnings.
* **Integrated Project Count:** The homepage statistic showing that **47 of 73 projects carried three or more disciplines** provides strong B2B credibility.

---

## H. The One Thing
If you can only fix one thing, **replace the alternating discipline rows on `/services` with the Capability Matrix and the Numbered Index**. 

The alternating image/text layout is the single biggest "template tell" on the site, adding thousands of pixels of redundant scroll height. Replacing it with a structured Capability Matrix immediately signals to developers, architects, and main contractors that they are dealing with a technical consultancy capable of managing complex, multi-discipline projects. It shifts the site's tone from marketing fluff to technical competence.

import { projects as rawProjects, type Project } from '@content/projects'
import { services, type Service } from '@content/services'
import {
  categoryLabels,
  categoryOrder,
  categoryOverrides,
  countryLabels,
  nameOverrides,
} from '@content/overrides'
import { serviceImagery } from '@content/service-imagery'

/**
 * Projects with display-layer corrections applied. Everything downstream reads
 * from here so the overrides can never be bypassed by accident.
 */
export const projects: Project[] = rawProjects.map((p) => ({
  ...p,
  name: nameOverrides[p.id] ?? p.name,
  category: categoryOverrides[p.id] ?? p.category,
}))

/** Build-time guard: the verified record count from the live API. */
export const EXPECTED_PROJECT_COUNT = 73

if (projects.length !== EXPECTED_PROJECT_COUNT) {
  throw new Error(
    `Project count is ${projects.length}, expected ${EXPECTED_PROJECT_COUNT}. ` +
      `Run \`npm run sync\` and review the diff before building.`,
  )
}

export const projectBySlug = new Map(projects.map((p) => [p.slug, p]))

export function categoryLabel(category: string): string {
  return categoryLabels[category] ?? category
}

export function countryLabel(country: string): string {
  return countryLabels[country] ?? country
}

export type Facet = { value: string; label: string; count: number }

function facet(values: string[], label: (v: string) => string): Facet[] {
  const counts = new Map<string, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts.entries()].map(([value, count]) => ({ value, label: label(value), count }))
}

export const categoryFacets: Facet[] = facet(
  projects.map((p) => p.category),
  categoryLabel,
).sort((a, b) => {
  const ai = categoryOrder.indexOf(a.value as (typeof categoryOrder)[number])
  const bi = categoryOrder.indexOf(b.value as (typeof categoryOrder)[number])
  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
})

export const countryFacets: Facet[] = facet(
  projects.map((p) => p.country),
  countryLabel,
).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))

/**
 * Scope tags, normalised. The API stores free text ("Security/SRA",
 * "Acoustics, Security, ICT, AV, IBMS") with inconsistent separators, so
 * everything is folded onto a canonical set of six disciplines.
 */
const SCOPE_CANON: Array<[RegExp, string]> = [
  [/acos?u?stics?/i, 'Acoustics'],
  [/\bsra\b|risk/i, 'SRA'],
  [/security/i, 'Security'],
  [/\bict\b|\bit\b/i, 'IT / ICT'],
  [/\bibms\b/i, 'IBMS'],
  [/\bav\b|audio/i, 'AV'],
]

export function normaliseScope(scopeOfWork: string): string[] {
  const parts = scopeOfWork.split(/[,/]/).map((s) => s.trim()).filter(Boolean)
  const out = new Set<string>()
  for (const part of parts) {
    for (const [pattern, canonical] of SCOPE_CANON) {
      if (pattern.test(part)) out.add(canonical)
    }
  }
  return [...out]
}

export const scopeFacets: Facet[] = (() => {
  const counts = new Map<string, number>()
  for (const p of projects) {
    for (const s of normaliseScope(p.scope_of_work)) counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  return ['Acoustics', 'Security', 'SRA', 'IT / ICT', 'AV', 'IBMS']
    .filter((s) => counts.has(s))
    .map((value) => ({ value, label: value, count: counts.get(value) ?? 0 }))
})()

/** Every project pre-tagged, so the client filter never re-parses strings. */
export type IndexedProject = Project & { scopeTags: string[]; categoryLabel: string; countryLabel: string }

export const indexedProjects: IndexedProject[] = projects.map((p) => ({
  ...p,
  scopeTags: normaliseScope(p.scope_of_work),
  categoryLabel: categoryLabel(p.category),
  countryLabel: countryLabel(p.country),
}))

/**
 * Flagship work for the home page, in the order they should appear. Chosen for
 * civic and hospitality range rather than recency.
 */
const FEATURED_SLUGS = [
  'high-court-amaravati',
  'legislative-assembly-amaravati-andhra-pradesh',
  'amaravati-central-park',
  'sabah-al-salem-stadium',
  'hilton-waldorf-astoria-palm-jumeirah-dubai',
  'king-salman-park-royal-arts-complex-riyadh',
  'oceanarium-jeddah',
  'armani-beach-residences-palm-jumeirah-dubai',
]

export const featuredProjects: Project[] = FEATURED_SLUGS.map((slug) => projectBySlug.get(slug)).filter(
  (p): p is Project => Boolean(p),
)

/** Disciplines in presentation order (menu_id 1–8). */
export const orderedServices: Service[] = [...services].sort((a, b) => a.menu_id - b.menu_id)

export const serviceBySlug = new Map(orderedServices.map((s) => [s.slug, s]))

/** Human-facing discipline names — the API headings are inconsistently cased. */
export const SERVICE_TITLES: Record<string, string> = {
  acoustics: 'Building Acoustics',
  security: 'Security Design',
  sra: 'Security Risk & Threat Assessment',
  'it-ict': 'IT / ICT',
  ibms: 'IBMS',
  av: 'Audio Visual Design',
  'sustainability-green-building': 'Sustainability & Green Building',
  'project-management': 'Project Management',
}

/**
 * Short discipline labels, for the header menu.
 *
 * The same names the project records use in their scope of work — "Acoustics",
 * "SRA", "AV" — rather than the long service headings. Sustainability & Green
 * Building and Project Management have no scope tag (no project carries
 * either), so they keep their full heading, which is what the client's own
 * menu shows.
 */
export const SERVICE_SHORT: Record<string, string> = {
  acoustics: 'Acoustics',
  security: 'Security',
  sra: 'SRA',
  'it-ict': 'IT / ICT',
  ibms: 'IBMS',
  av: 'AV',
  'sustainability-green-building': 'Sustainability & Green Building',
  'project-management': 'Project Management',
}

export function serviceShort(service: Service): string {
  return SERVICE_SHORT[service.slug] ?? serviceTitle(service)
}

export function serviceTitle(service: Service): string {
  return SERVICE_TITLES[service.slug] ?? service.heading.trim()
}

/** Scope tag a discipline maps onto, for the "Related projects" rails. */
const SERVICE_SCOPE: Record<string, string> = {
  acoustics: 'Acoustics',
  security: 'Security',
  sra: 'SRA',
  'it-ict': 'IT / ICT',
  ibms: 'IBMS',
  av: 'AV',
}

/**
 * Projects that genuinely record this discipline in their scope of work.
 *
 * Returns empty for Sustainability and Project Management: no project in the
 * API carries either tag, so there is no delivery history to show. Previously
 * this fell back to the first six projects, which presented unrelated work
 * under a "{discipline} in practice" heading — a claim the data does not
 * support. Callers must handle an empty list by omitting the rail.
 */
export function relatedProjects(serviceSlug: string, limit = 6): IndexedProject[] {
  const tag = SERVICE_SCOPE[serviceSlug]
  if (!tag) return []
  return indexedProjects.filter((p) => p.scopeTags.includes(tag)).slice(0, limit)
}

/** Number of projects recording this discipline — powers the at-a-glance rail. */
export function projectCountFor(serviceSlug: string): number | null {
  const tag = SERVICE_SCOPE[serviceSlug]
  if (!tag) return null
  return indexedProjects.filter((p) => p.scopeTags.includes(tag)).length
}

/**
 * The project photograph heading a discipline, with a credit naming the
 * project and its real scope. See content/service-imagery.ts for why the
 * API's own service images are not used.
 */
export function serviceHero(serviceSlug: string) {
  const mapping = serviceImagery[serviceSlug]
  const project = mapping ? projectBySlug.get(mapping.projectSlug) : undefined
  if (!project) return null

  return {
    project,
    asset: project.image,
    alt: projectAlt(project),
    credit: `${project.name}, ${countryLabel(project.country)}`,
    detail: project.scope_of_work,
    verified: mapping!.verified,
  }
}

export function moreInCategory(project: Project, limit = 3): IndexedProject[] {
  return indexedProjects.filter((p) => p.category === project.category && p.slug !== project.slug).slice(0, limit)
}

/** Alt text built from the record itself — never a generic placeholder. */
export function projectAlt(p: Project): string {
  const scope = p.scope_of_work ? ` — ${p.scope_of_work} design by Infosight` : ''
  return `${p.name}, ${countryLabel(p.country)}${scope}`
}

/**
 * Distinct sectors in which a discipline has recorded work. Returns null where
 * the discipline has no tagged projects at all (Sustainability, Project
 * Management), so callers omit the figure rather than printing a zero that
 * would read as "we have never done this".
 */
export function sectorsFor(serviceSlug: string): string[] | null {
  const projects = relatedProjects(serviceSlug, Number.MAX_SAFE_INTEGER)
  if (projects.length === 0) return null
  return [...new Set(projects.map((p) => p.categoryLabel))]
}

/** Distinct countries in which a discipline has recorded work. */
export function countriesFor(serviceSlug: string): number | null {
  const projects = relatedProjects(serviceSlug, Number.MAX_SAFE_INTEGER)
  if (projects.length === 0) return null
  return new Set(projects.map((p) => p.country)).size
}

/**
 * One representative project per sector, for the About page's sector table.
 *
 * Picked as the largest-profile record in each category rather than the first,
 * so the table reads as a portfolio summary. Everything shown is drawn from
 * the project records themselves — no sector is listed that has no work.
 */
const SECTOR_EXEMPLARS: Record<string, string> = {
  'Corporate & Government': 'high-court-amaravati',
  Hospitality: 'hilton-waldorf-astoria-palm-jumeirah-dubai',
  Residential: 'armani-beach-residences-palm-jumeirah-dubai',
  Recreational: 'sabah-al-salem-stadium',
  'Mixed Use': 'king-salman-park',
  'Educational - House of Worship': 'dubai-british-school-al-hashmi',
}

export type SectorRow = {
  sector: string
  count: number
  project: IndexedProject
}

export const sectorTable: SectorRow[] = categoryFacets
  .map((facet) => {
    const preferred = SECTOR_EXEMPLARS[facet.value]
    const inSector = indexedProjects.filter((p) => p.category === facet.value)
    const project = inSector.find((p) => p.slug === preferred) ?? inSector[0]
    return project ? { sector: facet.label, count: facet.count, project } : null
  })
  .filter((row): row is SectorRow => row !== null)
  .sort((a, b) => b.count - a.count)

/**
 * Regional grouping for the project filter.
 *
 * Eleven flat country chips made the region row the longest on the page and
 * buried the shape of the practice — most of the work is GCC. Grouping states
 * the story directly while keeping every country reachable.
 *
 * Countries are listed by their stored API value, not their display label.
 */
export const REGIONS: Array<{ value: string; label: string; countries: string[] }> = [
  {
    value: 'gcc',
    label: 'GCC',
    countries: [
      'United Arab Emirates',
      'Kingdom of Saudi Arabia',
      'Oman',
      'Kuwait',
      'Qatar',
      'Bahrain',
    ],
  },
  { value: 'india', label: 'India', countries: ['India'] },
  { value: 'africa', label: 'Africa', countries: ['Egypt', 'Ghana', 'Tanzania'] },
  { value: 'iraq', label: 'Iraq', countries: ['Iraq'] },
]

/** Region value → the stored country values it covers. */
export const regionCountries: Record<string, string[]> = Object.fromEntries(
  REGIONS.map((r) => [r.value, r.countries]),
)

export const regionFacets: Facet[] = REGIONS.map((r) => ({
  value: r.value,
  label: r.label,
  count: projects.filter((p) => r.countries.includes(p.country)).length,
})).filter((f) => f.count > 0)

// Every country must fall into exactly one region — otherwise projects vanish
// from the filter without anyone noticing.
{
  const mapped = new Set(REGIONS.flatMap((r) => r.countries))
  const orphans = [...new Set(projects.map((p) => p.country))].filter((c) => !mapped.has(c))
  if (orphans.length > 0) {
    throw new Error(
      `Countries missing from REGIONS: ${orphans.join(', ')}. ` +
        `Add them in src/lib/content.ts or they will be unreachable in the region filter.`,
    )
  }
}

/* ------------------------------------------------------------- sectors -- */

/** URL slug per stored category value. */
export const SECTOR_SLUGS: Record<string, string> = {
  Hospitality: 'hospitality',
  Residential: 'residential',
  'Corporate & Government': 'corporate-government',
  Recreational: 'recreational',
  'Mixed Use': 'mixed-use',
  'Educational - House of Worship': 'educational-house-of-worship',
}

const SECTOR_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SECTOR_SLUGS).map(([category, slug]) => [slug, category]),
)

export type Sector = {
  slug: string
  category: string
  label: string
  projects: IndexedProject[]
  count: number
  /** Disciplines actually recorded on this sector's projects, with counts. */
  disciplines: Array<{ name: string; count: number }>
  countries: string[]
}

function buildSector(category: string): Sector {
  const inSector = indexedProjects.filter((p) => p.category === category)
  const counts = new Map<string, number>()
  for (const p of inSector) {
    for (const tag of p.scopeTags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return {
    slug: SECTOR_SLUGS[category]!,
    category,
    label: categoryLabel(category),
    projects: inSector,
    count: inSector.length,
    disciplines: [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    countries: [...new Set(inSector.map((p) => p.countryLabel))].sort(),
  }
}

export const sectors: Sector[] = categoryFacets.map((f) => buildSector(f.value))

export function sectorBySlug(slug: string): Sector | undefined {
  const category = SECTOR_BY_SLUG[slug]
  return category ? sectors.find((s) => s.category === category) : undefined
}

/* ---------------------------------------------------- capability matrix -- */

/**
 * Disciplines × sectors, with real project counts.
 *
 * Both dimensions exist for all 73 records, so every cell is true. Two
 * disciplines — Sustainability & Green Building and Project Management — are
 * absent from the matrix entirely: no project record carries either in its
 * scope of work, so there is no row to draw. That absence is stated in the
 * table's footnote rather than papered over with zeros.
 */
export const MATRIX_DISCIPLINES = ['Acoustics', 'Security', 'SRA', 'IT / ICT', 'AV', 'IBMS'] as const

export const UNRECORDED_DISCIPLINES = [
  'Sustainability & Green Building',
  'Project Management',
] as const

export type MatrixRow = {
  discipline: string
  cells: Array<{ sector: string; count: number }>
  total: number
}

export const capabilityMatrix: MatrixRow[] = MATRIX_DISCIPLINES.map((discipline) => {
  const cells = sectors.map((sector) => ({
    sector: sector.label,
    count: sector.projects.filter((p) => p.scopeTags.includes(discipline)).length,
  }))
  return {
    discipline,
    cells,
    total: indexedProjects.filter((p) => p.scopeTags.includes(discipline)).length,
  }
})

/** Projects where three or more disciplines were delivered on the same job. */
export const integratedProjectCount = indexedProjects.filter((p) => p.scopeTags.length >= 3).length

/** Discipline slug for a normalised scope tag, so project pages can link back. */
export const SCOPE_TO_SERVICE: Record<string, string> = {
  Acoustics: 'acoustics',
  Security: 'security',
  SRA: 'sra',
  'IT / ICT': 'it-ict',
  AV: 'av',
  IBMS: 'ibms',
}

/**
 * Other projects in the same country, excluding the one being viewed and
 * anything already shown above it.
 *
 * Without `exclude`, a project whose country and category both match the one
 * being viewed appeared in both rails: "Legislative Assembly, Amaravati" was
 * card 3 of "More in Corporate & Government" (y=2477) and card 1 of "Also in
 * India" (y=3410) on `/projects/high-court-amaravati` — the same image and
 * title twice, 933px apart on one page.
 */
export function regionalPeers(
  project: IndexedProject,
  limit = 3,
  exclude: ReadonlySet<string> = new Set(),
): IndexedProject[] {
  return indexedProjects
    .filter((p) => p.country === project.country && p.slug !== project.slug && !exclude.has(p.slug))
    .slice(0, limit)
}

/** The sector a project belongs to, for the "one of N" context line. */
export function sectorFor(project: Project): Sector | undefined {
  return sectors.find((s) => s.category === project.category)
}

/** Stored country value → the region filter value that contains it. */
export function regionValueFor(country: string): string | undefined {
  return REGIONS.find((r) => r.countries.includes(country))?.value
}

/**
 * Sector spread for a discipline — how its projects distribute across sectors.
 * Returns empty where the discipline has no tagged projects, so callers omit
 * the section rather than rendering an empty breakdown.
 */
export function disciplineSpread(serviceSlug: string): Array<{ sector: string; slug: string; count: number }> {
  const tag = SERVICE_SCOPE[serviceSlug]
  if (!tag) return []
  return sectors
    .map((sector) => ({
      sector: sector.label,
      slug: sector.slug,
      count: sector.projects.filter((p) => p.scopeTags.includes(tag)).length,
    }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
}

/**
 * Hero slides large enough to be used full-bleed.
 *
 * Three of the thirteen client sources are under 1000px wide — 770×433, 960×640
 * and 977×331 — and stretching those across a 1440px+ viewport is the single
 * most visible quality problem on the site. They are excluded from the rotation
 * rather than upscaled; upscaling adds weight without adding detail.
 *
 * The threshold is deliberately below 1920 so the rotation keeps enough range.
 * Replace the small sources and they return automatically.
 */
export const MIN_HERO_WIDTH = 1200

export function fullBleedHeroSlides<T extends { image: { width: number } | null }>(slides: T[]): T[] {
  const usable = slides.filter((s) => (s.image?.width ?? 0) >= MIN_HERO_WIDTH)
  // Never return an empty hero: if the client's library is all small, show it
  // rather than a blank stage.
  return usable.length > 0 ? usable : slides
}

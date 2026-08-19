/**
 * sync-content.ts — Phase 0 harvester.
 *
 * Pulls every piece of content from the live Infosight API, downloads all
 * imagery into /public/media, generates responsive WebP/AVIF derivatives plus
 * a 20px LQIP, and writes typed content modules into /content.
 *
 * The remote field names are preserved verbatim (name, category, country,
 * scope_of_work, description, image, heading, paragraph, bullet_points,
 * menu_name, client_name, post, experience, sections, order_no) so the
 * client's existing admin dashboard keeps working untouched.
 *
 *   npm run sync            # live fetch, falls back to _source-snapshot
 *   npm run sync -- --offline
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const API = 'https://infosightapi.emedha.in/api'
const ROOT = path.resolve(import.meta.dirname, '..')
const SNAPSHOT = path.join(ROOT, '_source-snapshot')
const MEDIA_DIR = path.join(ROOT, 'public', 'media')
const CONTENT_DIR = path.join(ROOT, 'content')

const WIDTHS = [480, 960, 1440, 1920]
const OFFLINE = process.argv.includes('--offline')

/** Expected record counts. The build asserts against these. */
export const EXPECTED = {
  projects: 73,
  services: 8,
  servicesMenus: 8,
  clients: 7,
  stats: 7,
  heroSliders: 13,
  careers: 3,
} as const

type Json = Record<string, unknown>

async function fetchEndpoint(endpoint: string, snapshotFile: string): Promise<Json[]> {
  if (!OFFLINE) {
    try {
      const res = await fetch(`${API}/${endpoint}`, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(30_000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as Json[]
      if (Array.isArray(data) && data.length > 0) {
        await fs.writeFile(path.join(SNAPSHOT, snapshotFile), JSON.stringify(data, null, 2))
        console.log(`  live   ${endpoint.padEnd(18)} ${data.length} records`)
        return data
      }
      console.warn(`  ⚠ ${endpoint} returned empty — falling back to snapshot`)
    } catch (err) {
      console.warn(`  ⚠ ${endpoint} unreachable (${(err as Error).message}) — using snapshot`)
    }
  }
  const raw = await fs.readFile(path.join(SNAPSHOT, snapshotFile), 'utf8')
  const data = JSON.parse(raw) as Json[]
  console.log(`  cached ${endpoint.padEnd(18)} ${data.length} records`)
  return data
}

/* ---------------------------------------------------------------- imagery */

const mediaMap: Record<string, string> = {}

function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72)
}

type MediaAsset = {
  src: string
  width: number
  height: number
  lqip: string
}

/**
 * Downloads a remote image, writes a local WebP master plus 480/960/1440/1920
 * derivatives, and returns the local path with a base64 LQIP placeholder.
 * Remote URLs are never emitted into the rendered markup.
 */
async function ingestImage(remoteUrl: string, slug: string): Promise<MediaAsset | null> {
  if (!remoteUrl) return null
  if (mediaMap[remoteUrl]) {
    const cached = await readMeta(mediaMap[remoteUrl])
    if (cached) return cached
  }

  let buffer: Buffer
  try {
    const res = await fetch(remoteUrl, { signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    buffer = Buffer.from(await res.arrayBuffer())
  } catch (err) {
    console.warn(`  ⚠ image failed ${slug}: ${(err as Error).message}`)
    return null
  }

  const image = sharp(buffer, { failOn: 'none' })
  const meta = await image.metadata()
  const width = meta.width ?? 1600
  const height = meta.height ?? 900

  await fs.mkdir(MEDIA_DIR, { recursive: true })

  // Full-size master.
  await sharp(buffer, { failOn: 'none' })
    .rotate()
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(MEDIA_DIR, `${slug}.webp`))

  // Responsive derivatives — skipped where the source is already smaller.
  for (const w of WIDTHS) {
    if (w >= width) continue
    await sharp(buffer, { failOn: 'none' })
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(path.join(MEDIA_DIR, `${slug}-${w}.webp`))
  }

  // 20px LQIP, inlined as a data URI so there is no extra request.
  const lqipBuffer = await sharp(buffer, { failOn: 'none' })
    .rotate()
    .resize({ width: 20 })
    .webp({ quality: 40 })
    .toBuffer()
  const lqip = `data:image/webp;base64,${lqipBuffer.toString('base64')}`

  const asset: MediaAsset = { src: `/media/${slug}.webp`, width, height, lqip }
  mediaMap[remoteUrl] = slug
  await fs.writeFile(path.join(MEDIA_DIR, `${slug}.json`), JSON.stringify(asset))
  return asset
}

async function readMeta(slug: string): Promise<MediaAsset | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(MEDIA_DIR, `${slug}.json`), 'utf8')) as MediaAsset
  } catch {
    return null
  }
}

/* ------------------------------------------------------------ normalising */

/** API bullet strings arrive prefixed with "•\t" — strip it for display. */
function cleanBullet(raw: string): string {
  return raw
    .replace(/^[\s•·\-–—]+/, '')
    .replace(/\t/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseBullets(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((b) => cleanBullet(String(b))).filter(Boolean)
  if (typeof raw !== 'string') return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.map((b) => cleanBullet(String(b))).filter(Boolean)
  } catch {
    /* fall through to newline splitting */
  }
  return raw.split('\n').map(cleanBullet).filter(Boolean)
}

function ts(value: string): string {
  return JSON.stringify(value)
}

/* -------------------------------------------------------------------- run */

/** Offices, as published. Shared by the full sync and by --plate-only. */
const OFFICE_PINS = [
  { label: 'Dubai', lat: 25.0693, lon: 55.1409 },
  { label: 'Tadepalli', lat: 16.4776, lon: 80.6031 },
  { label: 'Bangalore', lat: 12.7845, lon: 77.7715 },
]

async function main() {
  /* The office plate is built from OSM's public tile server and needs nothing
     from the client's API, so it can be rebuilt on its own. A full sync
     rewrites all 73 project records and every other content module, which is
     not something to do just to reframe a map. */
  if (process.argv.includes('--plate-only')) {
    console.log('\n▸ Rebuilding office plate only\n')
    await fs.mkdir(MEDIA_DIR, { recursive: true })
    await buildOfficePlate(OFFICE_PINS)
    return
  }

  console.log('\n▸ Harvesting Infosight content\n')
  await fs.mkdir(CONTENT_DIR, { recursive: true })
  await fs.mkdir(MEDIA_DIR, { recursive: true })

  const [projects, services, servicesMenus, clients, stats, heroSliders, careers] = [
    await fetchEndpoint('projects', 'projects.json'),
    await fetchEndpoint('services', 'services.json'),
    await fetchEndpoint('services-menus', 'services-menus.json'),
    await fetchEndpoint('clients', 'clients.json'),
    await fetchEndpoint('why-choose-cards', 'why-choose-cards.json'),
    await fetchEndpoint('hero-sliders', 'hero-sliders.json'),
    await fetchEndpoint('careers', 'careers.json'),
  ]

  console.log('\n▸ Ingesting imagery (this takes a minute)\n')

  /* ---- projects ---- */
  const projectRecords: string[] = []
  const usedSlugs = new Set<string>()
  for (const p of projects) {
    const rawName = String(p.name ?? '').trim()
    let slug = slugify(rawName)
    // Guarantee stable, unique URLs even if two projects share a name.
    let n = 2
    while (usedSlugs.has(slug)) slug = `${slugify(rawName)}-${n++}`
    usedSlugs.add(slug)

    const asset = await ingestImage(String(p.image ?? ''), `project-${slug}`)
    const scope = String(p.scope_of_work ?? '')
      .split(/[,/]/)
      .map((s) => s.trim())
      // "Acosutics" is misspelt in the API record for Al Areen Palace.
      .map((s) => (/^acos?u?stics$/i.test(s) ? 'Acoustics' : s))
      .filter(Boolean)

    projectRecords.push(`  {
    id: ${Number(p.id)},
    slug: ${ts(slug)},
    name: ${ts(rawName)},
    category: ${ts(String(p.category ?? '').trim())},
    country: ${ts(String(p.country ?? '').trim())},
    scope_of_work: ${ts(String(p.scope_of_work ?? '').trim())},
    scope: ${JSON.stringify(scope)},
    description: ${ts(String(p.description ?? '').trim())},
    image: ${asset ? JSON.stringify(asset) : 'null'},
  },`)
  }

  /* ---- services ---- */
  const menuById = new Map<number, string>()
  for (const m of servicesMenus) menuById.set(Number(m.id), String(m.menu_name ?? ''))

  const SERVICE_SLUGS: Record<number, string> = {
    1: 'acoustics',
    2: 'security',
    3: 'sra',
    4: 'it-ict',
    5: 'ibms',
    6: 'av',
    7: 'sustainability-green-building',
    8: 'project-management',
  }
  // Short descriptors for the numbered capability index on the home page.
  const SERVICE_KICKERS: Record<number, string> = {
    1: 'Noise, insulation and room acoustic comfort',
    2: 'Perimeter, surveillance, access and command',
    3: 'Risk, threat and vulnerability assessment',
    4: 'Structured cabling, networks and telephony',
    5: 'Integrated building management architecture',
    6: 'Conferencing, presentation and broadcast',
    7: 'LEED, BREEAM, Estidama and Mostadam strategy',
    8: 'Peer review, supervision and delivery control',
  }

  const serviceRecords: string[] = []
  const ordered = [...services].sort((a, b) => Number(a.menu_id) - Number(b.menu_id))
  for (const s of ordered) {
    const menuId = Number(s.menu_id)
    const slug = SERVICE_SLUGS[menuId] ?? slugify(String(s.heading ?? ''))
    const asset = await ingestImage(String(s.image ?? ''), `service-${slug}`)
    serviceRecords.push(`  {
    id: ${Number(s.id)},
    menu_id: ${menuId},
    slug: ${ts(slug)},
    menu_name: ${ts(menuById.get(menuId) ?? '')},
    heading: ${ts(String(s.heading ?? '').trim())},
    kicker: ${ts(SERVICE_KICKERS[menuId] ?? '')},
    paragraph: ${ts(String(s.paragraph ?? '').trim())},
    bullet_points: ${JSON.stringify(parseBullets(s.bullet_points), null, 2).replace(/\n/g, '\n    ')},
    image: ${asset ? JSON.stringify(asset) : 'null'},
  },`)
  }

  /* ---- clients ---- */
  const clientRecords: string[] = []
  for (const c of clients) {
    const name = String(c.client_name ?? '').trim()
    const asset = await ingestImage(String(c.image ?? ''), `client-${slugify(name)}`)
    clientRecords.push(`  { id: ${Number(c.id)}, client_name: ${ts(name)}, image: ${asset ? JSON.stringify(asset) : 'null'} },`)
  }

  /* ---- hero sliders ---- */
  const heroRecords: string[] = []
  const heroOrdered = [...heroSliders].sort((a, b) => Number(a.order_no) - Number(b.order_no))
  for (const h of heroOrdered) {
    const title = String(h.title ?? '').trim()
    const asset = await ingestImage(String(h.image ?? ''), `hero-${slugify(title)}`)
    heroRecords.push(`  {
    id: ${Number(h.id)},
    order_no: ${Number(h.order_no)},
    title: ${ts(title)},
    location: ${ts(String(h.location ?? '').trim())},
    image: ${asset ? JSON.stringify(asset) : 'null'},
  },`)
  }

  /* ---- leadership portraits ----
     These live in the legacy JS bundle rather than the API, so they are
     ingested by explicit URL. Vamsidhar's original is only 70×90px, which is
     unusable at any real size — the About page renders a monogram plate for
     him instead and the client has been asked for a proper portrait. */
  const PORTRAITS: Array<{ key: string; url: string }> = [
    { key: 'ksn-prasad', url: 'https://info-sight.in/static/media/p1.ad916c08036690d54f18.jpg' },
    { key: 'suresh-kumar-g', url: 'https://info-sight.in/static/media/p3.a762cc11fd893e6480ff.jpg' },
    // Vamsidhar's only portrait is 70×90px — the smallest asset on the whole
    // site. It is used, but rendered contained at a size it can actually hold
    // rather than upscaled six times to fill a card.
    { key: 'vamsidhar', url: 'https://info-sight.in/static/media/p2.05ddf76b80d5d3fe3033.png' },
    { key: 'roshan-m-thomas', url: 'https://info-sight.in/static/media/p4.b76dbc2bb19ea01cb568.jpg' },
  ]
  const portraitRecords: string[] = []
  for (const p of PORTRAITS) {
    const asset = await ingestImage(p.url, `portrait-${p.key}`)
    portraitRecords.push(`  ${JSON.stringify(p.key)}: ${asset ? JSON.stringify(asset) : 'null'},`)
  }

  // Vamsidhar's 70×90 source is far too small to display at card scale. A
  // single high-quality Lanczos upscale with an unsharp pass reads noticeably
  // cleaner than letting the browser stretch the original, so a 4× derivative
  // is baked once here rather than resampled on every view.
  await upscalePortrait('portrait-vamsidhar', 4)
  await fs.writeFile(
    path.join(CONTENT_DIR, 'portraits.ts'),
    `// GENERATED by scripts/sync-content.ts — do not edit by hand.
import type { MediaAsset } from './types'

export const portraits: Record<string, MediaAsset | null> = {
${portraitRecords.join('\n')}
}
`,
  )

  /* ---- office locator plate ----
     The Contact page previously shipped an empty bordered rectangle as the
     map placeholder, which was the worst element on the site. This renders a
     real static plate at build time — desaturated OpenStreetMap tiles behind
     the three office pins — that expands to the live Google embed on click.
     Tiles come from OSM's public tile server and are baked into the build, so
     no third party is contacted when a visitor loads the page. */
  await buildOfficePlate(OFFICE_PINS)

  /* ---- stats + careers (no imagery) ---- */
  const statRecords = stats.map(
    (s) => `  { id: ${Number(s.id)}, name: ${ts(String(s.name ?? '').trim())}, status: ${ts(String(s.status ?? '').trim())} },`,
  )

  const careerRecords = careers.map((c) => {
    // Section bodies arrive as one "•"-delimited blob; split into real items
    // so they can be rendered as a list rather than a wall of text.
    const sections = (Array.isArray(c.sections) ? c.sections : []).map((raw) => {
      const s = raw as { heading?: string; content?: string }
      const body = String(s.content ?? '')
      const items = body
        .split(/\n|(?=•)/)
        .map((line) => cleanBullet(line))
        .filter(Boolean)
      return { heading: String(s.heading ?? '').trim(), items }
    })

    return `  {
    id: ${Number(c.id)},
    slug: ${ts(slugify(String(c.post ?? '')))},
    post: ${ts(String(c.post ?? '').trim())},
    experience: ${Number(c.experience) || 0},
    vacancies: ${Number(c.vacancies) || 1},
    description: ${ts(String(c.description ?? '').trim())},
    sections: ${JSON.stringify(sections, null, 2).replace(/\n/g, '\n    ')},
  },`
  })

  /* ---- emit modules ---- */
  const banner = `// GENERATED by scripts/sync-content.ts — do not edit by hand.
// Run \`npm run sync\` to refresh from https://infosightapi.emedha.in/api.
import type { MediaAsset } from './types'
`

  await fs.writeFile(
    path.join(CONTENT_DIR, 'projects.ts'),
    `${banner}
export type Project = {
  id: number
  slug: string
  name: string
  category: string
  country: string
  scope_of_work: string
  scope: string[]
  description: string
  image: MediaAsset | null
}

export const projects: Project[] = [
${projectRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'services.ts'),
    `${banner}
export type Service = {
  id: number
  menu_id: number
  slug: string
  menu_name: string
  heading: string
  kicker: string
  paragraph: string
  bullet_points: string[]
  image: MediaAsset | null
}

export const services: Service[] = [
${serviceRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'clients.ts'),
    `${banner}
export type Client = { id: number; client_name: string; image: MediaAsset | null }

export const clients: Client[] = [
${clientRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'hero.ts'),
    `${banner}
export type HeroSlide = {
  id: number
  order_no: number
  title: string
  location: string
  image: MediaAsset | null
}

export const heroSlides: HeroSlide[] = [
${heroRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'stats.ts'),
    `// GENERATED by scripts/sync-content.ts — do not edit by hand.

export type Stat = { id: number; name: string; status: string }

export const stats: Stat[] = [
${statRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'careers.ts'),
    `// GENERATED by scripts/sync-content.ts — do not edit by hand.

export type CareerSection = { heading: string; items: string[] }
export type Career = {
  id: number
  slug: string
  post: string
  experience: number
  vacancies: number
  description: string
  sections: CareerSection[]
}

export const careers: Career[] = [
${careerRecords.join('\n')}
]
`,
  )

  await fs.writeFile(
    path.join(CONTENT_DIR, 'media-map.json'),
    JSON.stringify(mediaMap, null, 2),
  )

  /* ---- assertions ---- */
  const counts = {
    projects: projects.length,
    services: services.length,
    servicesMenus: servicesMenus.length,
    clients: clients.length,
    stats: stats.length,
    heroSliders: heroSliders.length,
    careers: careers.length,
  }
  console.log('\n▸ Counts')
  let failed = false
  for (const [key, expected] of Object.entries(EXPECTED)) {
    const actual = counts[key as keyof typeof counts]
    const ok = actual === expected
    if (!ok) failed = true
    console.log(`  ${ok ? '✓' : '✗'} ${key.padEnd(14)} ${actual} (expected ${expected})`)
  }
  const missingImages = Object.keys(mediaMap).length
  console.log(`\n  ${missingImages} images ingested into public/media\n`)

  if (failed) {
    console.error('✗ Record counts drifted from the verified snapshot.')
    console.error('  Review the diff before shipping, then update EXPECTED in this file.')
    process.exitCode = 1
  } else {
    console.log('✓ Content sync complete.\n')
  }
}

/** Slippy-map tile maths — lon/lat to tile coordinates at a given zoom. */
function lonToTile(lon: number, z: number) {
  return ((lon + 180) / 360) * Math.pow(2, z)
}
function latToTile(lat: number, z: number) {
  const rad = (lat * Math.PI) / 180
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z)
}

/**
 * Separable box-sum majority filter over a near-binary 8-bit mask.
 *
 * Each pixel is replaced by the mean of its (2r+1)² neighbourhood and then
 * thresholded at the midpoint, so isolated thin strokes vanish and large
 * regions keep their edges.
 *
 * The two radii are separate on purpose. `vote` has to be wide enough to
 * outvote a label stroke and no wider — at r=3 the threshold quantised the
 * Arabian and Konkan coasts into visible 7px steps, and the plate is served
 * at close to 1:1, so those steps were on screen. `smooth` then restores the
 * anti-aliasing the threshold destroyed, and must stay narrow or it eats the
 * Gulf's small features back out again.
 */
function majorityFilter(src: Buffer, w: number, h: number, vote: number, smooth: number): Buffer {
  const pass = (input: Uint8Array | Buffer, r: number): Uint8Array => {
    const rowSum = new Int32Array(w * h)
    // horizontal
    for (let y = 0; y < h; y++) {
      const o = y * w
      let acc = 0
      for (let x = 0; x <= r && x < w; x++) acc += input[o + x]
      for (let x = 0; x < w; x++) {
        rowSum[o + x] = acc
        const add = x + r + 1
        const drop = x - r
        if (add < w) acc += input[o + add]
        if (drop >= 0) acc -= input[o + drop]
      }
    }
    // vertical
    const out = new Uint8Array(w * h)
    for (let x = 0; x < w; x++) {
      let acc = 0
      let count = 0
      for (let y = 0; y <= r && y < h; y++) {
        acc += rowSum[y * w + x]
        count += Math.min(w - 1, x + r) - Math.max(0, x - r) + 1
      }
      for (let y = 0; y < h; y++) {
        const rows = Math.min(h - 1, y + r) - Math.max(0, y - r) + 1
        const cols = Math.min(w - 1, x + r) - Math.max(0, x - r) + 1
        out[y * w + x] = Math.round(acc / (rows * cols))
        const add = y + r + 1
        const drop = y - r
        if (add < h) acc += rowSum[add * w + x]
        if (drop >= 0) acc -= rowSum[drop * w + x]
      }
      void count
    }
    return out
  }

  const mean = pass(src, vote)
  const voted = new Uint8Array(w * h)
  for (let i = 0; i < voted.length; i++) voted[i] = mean[i] >= 128 ? 255 : 0
  return Buffer.from(pass(voted, smooth))
}

/**
 * Renders a wide, desaturated world plate with a crimson mark at each office.
 * Written to public/media/office-plate.webp and served locally.
 */
async function buildOfficePlate(offices: Array<{ label: string; lat: number; lon: number }>) {
  /* Zoom 5 with a one-tile margin, not zoom 3 with two.
     At Z=3 the three offices span about half a tile and the ±2 margin made the
     plate a 5×5-tile world map: Europe, Africa and East Asia framing three
     pins that occupied under a fifth of the frame in each axis, with place
     names in Cyrillic, Japanese, Greek and Latin — a complete foreign type and
     colour system on a page that draws every other line itself. Z=5 puts the
     Gulf–India corridor across the frame instead. */
  const Z = 5
  const TILE = 256
  const xs = offices.map((o) => lonToTile(o.lon, Z))
  const ys = offices.map((o) => latToTile(o.lat, Z))
  const minX = Math.floor(Math.min(...xs)) - 1
  const maxX = Math.ceil(Math.max(...xs)) + 1
  const minY = Math.floor(Math.min(...ys)) - 1
  const maxY = Math.ceil(Math.max(...ys)) + 1

  const cols = maxX - minX
  const rows = maxY - minY
  const width = cols * TILE
  const height = rows * TILE

  const composites: Array<{ input: Buffer; left: number; top: number }> = []
  for (let x = minX; x < maxX; x++) {
    for (let y = minY; y < maxY; y++) {
      const url = `https://tile.openstreetmap.org/${Z}/${((x % Math.pow(2, Z)) + Math.pow(2, Z)) % Math.pow(2, Z)}/${y}.png`
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'infosight-site-build/1.0 (static office plate)' },
          signal: AbortSignal.timeout(20_000),
        })
        if (!res.ok) continue
        composites.push({
          input: Buffer.from(await res.arrayBuffer()),
          left: (x - minX) * TILE,
          top: (y - minY) * TILE,
        })
      } catch {
        /* a missing tile just leaves paper behind it */
      }
    }
  }

  if (composites.length === 0) {
    console.warn('  ⚠ office plate: no tiles fetched — keeping any existing plate')
    return
  }

  /* Re-drawn on the paper ramp, not filtered.
     The tiles arrive carrying two things that do not belong on this site.
     The first is OSM's palette — #B7CFD4 water, #E0DAC6 land, green parks,
     yellow motorway casings — a cool blue-green scheme that exists nowhere
     else in the system. The second is OSM's typography: at Z=5 the frame
     carries several hundred place labels set in Arabic, Cyrillic, Devanagari,
     Tamil, Han and Latin. A site that holds itself to two families and a data
     mono cannot import a dozen more through a raster.

     `greyscale()` fixes neither. Measured, it left the plate 0.035%
     chromatic but every label still legible, and it flattened water (luma
     200) against land (luma 218) to a 7-level difference — it destroyed the
     one feature worth keeping and kept the ones worth losing.

     So the plate is not filtered, it is re-drawn. Each pixel is classified by
     the one signal that separates OSM's sea from everything else — blue
     leading red — and painted with the site's own paper tokens: sea toward
     --paper-03, land toward --paper-01, lerped across the 24-step band so
     coastlines stay anti-aliased rather than stepping. Labels, roads,
     borders, parks and sand are all red-leading or neutral, so all of them
     resolve to land and disappear.

     What survives is a coastline, and at this frame the coastline is the
     Gulf–India corridor: Arabia, the Persian Gulf, the Indian peninsula and
     Sri Lanka. That is the geography the three marks sit in, and it reads
     without a single word on it. */
  const composited = await sharp({
    create: { width, height, channels: 3, background: '#e7e4dc' },
  })
    .composite(composites)
    // Encode explicitly — a `create` pipeline otherwise yields raw pixel data
    // that the next sharp() call cannot read back.
    .png()
    .toBuffer()

  const { data: px, info } = await sharp(composited)
    .raw()
    .toBuffer({ resolveWithObject: true })

  /* Waterness, as a single-channel mask. OSM sea leads blue by roughly 25–30;
     land, labels, roads, parks and sand all lead red or sit neutral. The 8→32
     band keeps the coast soft instead of aliasing it into a staircase. */
  const px1 = info.channels
  const mask = Buffer.alloc(info.width * info.height)
  for (let i = 0, m = 0; i < px.length; i += px1, m++) {
    mask[m] = Math.min(255, Math.max(0, ((px[i + 2] - px[i] - 8) / 24) * 255))
  }

  /* A label set over the sea is neutral, so the blue-lead test reads it as
     land and it survives as a pale ghost in open water — "Lakshadweep" and
     "Banda Aceh" were both legible after the first pass.

     The fix is a majority filter, not a blur. A blur only smears a ghost into
     a fainter ghost; a majority vote deletes a 1–2px glyph stroke outright,
     because a stroke is a minority of its own neighbourhood, while a
     coastline is a majority on both sides of itself and does not move.

     Done here rather than with sharp's `median()`: median on a raw
     single-channel buffer came back with a scrambled row stride and wiped the
     coastline entirely. On a mask this close to binary a box-sum majority is
     the same operation and is separable, so it costs two linear passes
     instead of a 25-element sort per pixel. */
  const cleaned = majorityFilter(mask, info.width, info.height, 2, 1)

  const LAND = [0xef, 0xed, 0xe7] // just under --paper-01
  const SEA = [0xda, 0xd6, 0xcb] // just under --paper-03
  for (let i = 0, m = 0; i < px.length; i += px1, m++) {
    const t = cleaned[m] / 255
    px[i] = Math.round(LAND[0] + (SEA[0] - LAND[0]) * t)
    px[i + 1] = Math.round(LAND[1] + (SEA[1] - LAND[1]) * t)
    px[i + 2] = Math.round(LAND[2] + (SEA[2] - LAND[2]) * t)
  }

  const base = await sharp(px, {
    raw: { width: info.width, height: info.height, channels: px1 },
  })
    .png()
    .toBuffer()

  const pins = offices
    .map((o) => {
      const px = Math.round((lonToTile(o.lon, Z) - minX) * TILE)
      const py = Math.round((latToTile(o.lat, Z) - minY) * TILE)
      /* --accent, the lacquer #8C1D22 — the one place any colour is allowed
         on this plate. Not #D4171E (the previous accent, superseded when the
         palette moved to lacquer) and never #D50032, which came from the old
         site's stylesheet where it coloured text and was mistaken for the
         brand. Both were baked into earlier plates. Against a ground that now
         tops out around #F0EEE8 the mark reads at a glance without being
         loud; the ring is what makes three 9px dots findable at any width. */
      return `<circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#8C1D22" stroke-width="1" opacity="0.55"/>
              <circle cx="${px}" cy="${py}" r="4.5" fill="#8C1D22"/>`
    })
    .join('')

  const overlay = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${pins}</svg>`,
  )

  await fs.mkdir(MEDIA_DIR, { recursive: true })
  await sharp(base)
    .composite([{ input: overlay }])
    .webp({ quality: 86 })
    .toFile(path.join(MEDIA_DIR, 'office-plate.webp'))

  const lqip = await sharp(base).resize({ width: 20 }).webp({ quality: 40 }).toBuffer()
  await fs.writeFile(
    path.join(MEDIA_DIR, 'office-plate.json'),
    JSON.stringify({
      src: '/media/office-plate.webp',
      width,
      height,
      lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
    }),
  )
  console.log(`  office plate  ${width}×${height} from ${composites.length} tiles`)
}

/**
 * Rescales an already-ingested portrait by `factor` using Lanczos plus a light
 * unsharp mask, and rewrites its metadata. For sources too small to fill their
 * frame, one good resample beats the browser's own scaling.
 */
async function upscalePortrait(slug: string, factor: number) {
  const file = path.join(MEDIA_DIR, `${slug}.webp`)
  try {
    const meta = await sharp(file).metadata()
    const width = Math.round((meta.width ?? 0) * factor)
    const height = Math.round((meta.height ?? 0) * factor)
    if (!width || !height) return

    const buffer = await sharp(file)
      .resize({ width, height, kernel: 'lanczos3' })
      .sharpen({ sigma: 0.8, m1: 0.6, m2: 2 })
      .webp({ quality: 90, effort: 6 })
      .toBuffer()
    await fs.writeFile(file, buffer)

    const lqip = await sharp(buffer).resize({ width: 20 }).webp({ quality: 40 }).toBuffer()
    await fs.writeFile(
      path.join(MEDIA_DIR, `${slug}.json`),
      JSON.stringify({
        src: `/media/${slug}.webp`,
        width,
        height,
        lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
      }),
    )
    console.log(`  upscaled ${slug} to ${width}×${height}`)
  } catch (err) {
    console.warn(`  ⚠ upscale failed for ${slug}: ${(err as Error).message}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

/**
 * Display-layer grouping for the long capability lists.
 *
 * Several disciplines ship 14–17 bullets as one undifferentiated run, which is
 * hard to scan. These buckets are a *presentation* device only — the API is
 * untouched, every bullet still appears exactly once, and anything that does
 * not match a bucket falls through to "Delivery" rather than being dropped.
 *
 * The order below is the order the groups render in, so it reads as a workflow:
 * understand the problem, design the answer, prove it complies.
 */

export type CapabilityGroup = { heading: string; items: string[] }

const BUCKETS: Array<{ heading: string; test: RegExp }> = [
  {
    heading: 'Assessment',
    test: /assess|audit|survey|analys|identif|evaluat|review|risk|threat|vulnerab|measurement/i,
  },
  {
    heading: 'Design',
    test: /design|planning|architect|schematic|specification|diagram|layout|strategy|modelling|simulation|topolog/i,
  },
  {
    heading: 'Compliance',
    test: /complian|standard|regulat|certif|leed|breeam|estidama|mostadam|well|igbc|griha|report|documentation|submission/i,
  },
]

export function groupCapabilities(bullets: string[]): CapabilityGroup[] {
  // Below this length the list is perfectly scannable as one run.
  if (bullets.length < 10) return [{ heading: '', items: bullets }]

  const groups = new Map<string, string[]>()
  const order = [...BUCKETS.map((b) => b.heading), 'Delivery']
  for (const heading of order) groups.set(heading, [])

  for (const bullet of bullets) {
    const bucket = BUCKETS.find((b) => b.test.test(bullet))
    groups.get(bucket?.heading ?? 'Delivery')!.push(bullet)
  }

  // A bucket holding one or two items does not read as a group — it reads as a
  // mistake. Fold thin buckets into Delivery so every visible heading has real
  // mass behind it.
  const MIN_PER_GROUP = 3
  for (const heading of BUCKETS.map((b) => b.heading)) {
    const items = groups.get(heading)!
    if (items.length > 0 && items.length < MIN_PER_GROUP) {
      groups.get('Delivery')!.push(...items)
      groups.set(heading, [])
    }
  }

  const result = order
    .map((heading) => ({ heading, items: groups.get(heading)! }))
    .filter((g) => g.items.length > 0)

  // If grouping did not actually split the list — one bucket holding nearly
  // everything, or only one bucket left — the flat list is clearer.
  const largest = Math.max(...result.map((g) => g.items.length))
  if (result.length < 2 || largest > bullets.length * 0.7) {
    return [{ heading: '', items: bullets }]
  }

  return result
}

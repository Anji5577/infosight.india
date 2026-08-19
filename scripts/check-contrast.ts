/**
 * Verifies every text/surface pair in the token system against WCAG AA.
 *
 *   npx tsx scripts/check-contrast.ts
 *
 * Runs on the token values directly, so it catches a failing pair before it
 * ever reaches a page — axe can only flag combinations that actually render.
 */

type RGB = [number, number, number]

function hex(value: string): RGB {
  const h = value.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function luminance([r, g, b]: RGB): number {
  const channel = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function ratio(a: string, b: string): number {
  const la = luminance(hex(a))
  const lb = luminance(hex(b))
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

/* ---- tokens, mirrored from globals.css ---------------------------------- */

/* --text-secondary, --text-muted and --rule-strong are ink at reduced alpha in
   globals.css. They are mirrored here as their WORST-CASE composite — over
   --paper-03, the deepest paper — so this file still compares plain hex and the
   figure it reports is the one that has to hold. */
const LIGHT = {
  'paper-00': '#ffffff',
  'paper-01': '#f0eee8',
  'paper-02': '#e7e4dc',
  'paper-03': '#dedbd2',
  'text-primary': '#16150f',
  'text-secondary': '#5a5851',
  'text-muted': '#626059',
  accent: '#8c1d22',
  'accent-solid': '#8c1d22',
  'rule-strong': '#7e7c74',
}

/**
 * The site is light-only. This second set is the `.on-dark` punctuation band —
 * the stats strip, footer and CTA — which still has to clear AA on its own.
 */
const DARK = {
  'paper-00': '#372f27',
  'paper-01': '#2b241d',
  'paper-02': '#322a22',
  'paper-03': '#211b16',
  'text-primary': '#faf8f5',
  'text-secondary': '#c4bcb0',
  'text-muted': '#a99f90',
  accent: '#ff7a6e',
  'accent-solid': '#e81b23',
  'rule-strong': '#8a7f70',
}

const SURFACES = ['paper-00', 'paper-01', 'paper-02', 'paper-03'] as const
/** Body-size text must clear 4.5:1; UI boundaries and large type clear 3:1. */
const TEXT: Array<{ token: keyof typeof LIGHT; min: number; note: string }> = [
  { token: 'text-primary', min: 4.5, note: 'body' },
  { token: 'text-secondary', min: 4.5, note: 'body' },
  { token: 'text-muted', min: 4.5, note: 'small text' },
  { token: 'accent', min: 4.5, note: 'accent text and numerals' },
  { token: 'rule-strong', min: 3, note: 'form underlines / UI boundary' },
]

let failures = 0

for (const [themeName, tokens] of [
  ['light', LIGHT],
  ['on-dark band', DARK],
] as const) {
  console.log(`\n▸ ${themeName}`)
  for (const surface of SURFACES) {
    for (const { token, min, note } of TEXT) {
      const r = ratio(tokens[token], tokens[surface])
      const ok = r >= min
      if (!ok) failures++
      console.log(
        `  ${ok ? '✓' : '✗'} ${token.padEnd(16)} on ${surface.padEnd(9)} ${r.toFixed(2)}:1 (needs ${min}, ${note})`,
      )
    }
  }

  // Solid fills carry their own text colour rather than the page ink.
  const fill = ratio('#ffffff', tokens['accent-solid'])
  const ok = fill >= 4.5
  if (!ok) failures++
  console.log(`  ${ok ? '✓' : '✗'} white on accent-solid fill  ${fill.toFixed(2)}:1 (needs 4.5)`)
}

/* The flooded crimson band was removed from the site at the client's
   instruction, so its pairs are no longer rendered anywhere and asserting them
   would be validating a combination the site does not use. `--accent-solid`
   itself is still checked above, where `.btn-primary` fills with it. */

/* ---- the photograph scrim ------------------------------------------------
   Photographs render in full colour, so nothing clamps how bright a pixel
   behind the type can be. The honest worst case is a frame that is pure white
   there, and the scrim alone has to carry the contrast.

   This block derives the minimum alpha the scrim must hold under a headline
   for #FAF8F5 to clear AA over pure white, then checks --scrim-floor against
   it. It is the arithmetic only; scripts/check-hero-contrast.mjs samples the
   real rendered pixels behind every hero headline on every slide, which is
   what actually catches a scrim that has drifted off its text. */
console.log('\n▸ photograph scrim (worst case = a pure-white frame)')
{
  const SCRIM_FLOOR = 0.68 // mirrored from --scrim-floor in globals.css
  const SCRIM_INK: RGB = [12, 10, 8] // mirrored from --scrim-ink
  const INK = '#faf8f5' // --text-inverse, the type over every hero

  const over = (alpha: number, backdrop: RGB): RGB =>
    backdrop.map((c, i) => Math.round(alpha * SCRIM_INK[i] + (1 - alpha) * c)) as RGB

  const toHex = (rgb: RGB) => '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('')

  // Smallest alpha at which white type still clears 4.5:1 over a white frame.
  let required = 1
  for (let a = 0; a <= 1.0001; a += 0.001) {
    if (ratio(INK, toHex(over(a, [255, 255, 255]))) >= 4.5) {
      required = Math.round(a * 1000) / 1000
      break
    }
  }

  const achieved = ratio(INK, toHex(over(SCRIM_FLOOR, [255, 255, 255])))
  const ok = SCRIM_FLOOR >= required
  if (!ok) failures++
  console.log(`  minimum alpha for AA over a white frame: ${required.toFixed(3)}`)
  console.log(
    `  ${ok ? '✓' : '✗'} --scrim-floor ${SCRIM_FLOOR} → ${achieved.toFixed(2)}:1 (needs 4.5)`,
  )

  // Mid-grey is the common case rather than the bound — reported, not gated.
  const typical = ratio(INK, toHex(over(SCRIM_FLOOR, [128, 128, 128])))
  console.log(`  · over a mid-grey frame: ${typical.toFixed(2)}:1 (informational)`)
}

console.log(
  failures === 0
    ? '\n✓ Every token pair clears WCAG AA.\n'
    : `\n✗ ${failures} token pair(s) below threshold.\n`,
)
if (failures) process.exitCode = 1

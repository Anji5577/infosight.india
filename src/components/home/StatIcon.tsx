/**
 * Icons for the numbers band.
 *
 * The client's reference uses solid red glyphs on rounded cards. The glyphs are
 * reproduced as line art instead — 1.25px strokes, no fills, no rounded plate —
 * because the rest of this site draws rather than illustrates, and a filled
 * icon set beside a plotter metadata register reads as two design systems.
 *
 * Matched by stat name. An unrecognised name falls back to a neutral mark
 * rather than rendering nothing, so a stat the client adds upstream still gets
 * a slot instead of leaving a hole in the row.
 */

type IconProps = { className?: string }

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Years of experience — an hourglass. */
function Hourglass() {
  return (
    <>
      <path d="M6 3h12M6 21h12" {...STROKE} />
      <path d="M7 3v3.2c0 2 1.8 3.6 3.4 4.8L12 12l1.6-1c1.6-1.2 3.4-2.8 3.4-4.8V3" {...STROKE} />
      <path d="M7 21v-3.2c0-2 1.8-3.6 3.4-4.8L12 12l1.6 1c1.6 1.2 3.4 2.8 3.4 4.8V21" {...STROKE} />
    </>
  )
}

/** Projects delivered — a stack of drawing sheets. */
function Sheets() {
  return (
    <>
      <rect x="3" y="7" width="14" height="14" {...STROKE} />
      <path d="M7 3h14v14" {...STROKE} />
      <path d="M6.5 11.5h7M6.5 15h7M6.5 18h4" {...STROKE} />
    </>
  )
}

/** Global reach — a meridian globe. */
function Globe() {
  return (
    <>
      <circle cx="12" cy="12" r="9" {...STROKE} />
      <path d="M3 12h18" {...STROKE} />
      <path d="M12 3c2.6 2.6 3.9 5.7 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.7-3.9-9S9.4 5.6 12 3Z" {...STROKE} />
    </>
  )
}

/** Hotels — a tower with a marked entrance. */
function Hotel() {
  return (
    <>
      <path d="M5 21V4h14v17" {...STROKE} />
      <path d="M3 21h18" {...STROKE} />
      <path d="M8.5 7.5h2M13.5 7.5h2M8.5 11h2M13.5 11h2M8.5 14.5h2M13.5 14.5h2" {...STROKE} />
      <path d="M10.5 21v-3h3v3" {...STROKE} />
    </>
  )
}

/** Residential — a pitched roof. */
function House() {
  return (
    <>
      <path d="M3.5 10.5 12 3.5l8.5 7" {...STROKE} />
      <path d="M5.5 12.5V21h13v-8.5" {...STROKE} />
      <path d="M10 21v-5h4v5" {...STROKE} />
    </>
  )
}

/** Government — a colonnade. */
function Civic() {
  return (
    <>
      <path d="M3 9.5 12 4l9 5.5" {...STROKE} />
      <path d="M3 21h18M5 21v-8.5M9.5 21v-8.5M14.5 21v-8.5M19 21v-8.5" {...STROKE} />
    </>
  )
}

/** Mixed use — overlapping plates. */
function Mixed() {
  return (
    <>
      <rect x="3" y="3" width="11" height="11" {...STROKE} />
      <rect x="10" y="10" width="11" height="11" {...STROKE} />
    </>
  )
}

/** Anything the client adds that this file has not seen. */
function Mark() {
  return (
    <>
      <circle cx="12" cy="12" r="8.5" {...STROKE} />
      <path d="M12 7.5v9M7.5 12h9" {...STROKE} />
    </>
  )
}

const BY_NAME: Record<string, () => React.ReactElement> = {
  'Years of Experience': Hourglass,
  'Projects Delivered': Sheets,
  'Global Reach': Globe,
  'Hotels Designed': Hotel,
  'Residential Projects': House,
  'Govt. Projects': Civic,
  // The API stores this with a stray capital — "MIxed Uses".
  'MIxed Uses': Mixed,
  'Mixed Uses': Mixed,
}

export function StatIcon({ name, className }: { name: string } & IconProps) {
  const Glyph = BY_NAME[name.trim()] ?? Mark
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <Glyph />
    </svg>
  )
}

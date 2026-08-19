/**
 * Sheet reference — the drawing-set mark that runs through every page.
 *
 * It is annotation, not information: nothing on the site depends on reading
 * it, so it is hidden from assistive technology rather than adding noise to
 * the accessibility tree.
 */

/** Sheet numbering, in navigation order. Detail pages inherit their parent. */
export const SHEETS: Record<string, number> = {
  '/': 1,
  '/about': 2,
  '/services': 3,
  '/projects': 4,
  '/careers': 5,
  '/contact': 6,
}

export const SHEET_TOTAL = 6

/**
 * The sheet number for a route — the single source of truth.
 *
 * Pages used to hardcode their own number into `PageHeader sheet={N}` while the
 * footer derived its mark from SHEETS. When /quality-policy was removed and the
 * numbering closed up, the map was updated and the hardcoded values were not:
 * /contact rendered `IS · 07 / 06` in the header against `IS · 06 / 06` in the
 * footer, and /careers `06` against `05`. Derive both from here and they cannot
 * disagree again. Detail routes inherit their parent sheet.
 */
export function sheetFor(pathname: string): number | undefined {
  if (SHEETS[pathname]) return SHEETS[pathname]
  if (pathname.startsWith('/projects/')) return SHEETS['/projects']
  if (pathname.startsWith('/services/')) return SHEETS['/services']
  if (pathname.startsWith('/sectors/')) return SHEETS['/projects']
  return undefined
}

export function sheetLabel(index: number, total: number = SHEET_TOTAL): string {
  return `IS · ${String(index).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
}

export function SheetRef({
  sheet,
  section,
  className,
}: {
  sheet: number
  /** Optional section mark, e.g. "SEC. 02". */
  section?: string
  className?: string
}) {
  return (
    <span className={`sheet-ref ${className ?? ''}`} aria-hidden>
      {sheetLabel(sheet)}
      {section ? ` · ${section}` : ''}
    </span>
  )
}

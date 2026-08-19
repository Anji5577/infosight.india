'use client'

import { usePathname } from 'next/navigation'
import { SHEETS, SHEET_TOTAL, sheetLabel } from './SheetRef'

/**
 * The sheet stamp in the footer bar.
 *
 * The index system is the most distinctive thing on this site and it appeared
 * only once per page, at the head of a section, where it read as a decoration.
 * Stamping it again at the foot makes the numbering bracket the document the
 * way a drawing set does — issued sheet, top and bottom.
 *
 * No new copy: this is the same computed label `SheetRef` already renders in
 * the page body. Decorative, so it is hidden from assistive technology.
 */
export function FooterSheet() {
  const pathname = usePathname()
  const sheet =
    SHEETS[pathname] ??
    (pathname.startsWith('/projects/') ? SHEETS['/projects'] : undefined) ??
    (pathname.startsWith('/services/') ? SHEETS['/services'] : undefined) ??
    (pathname.startsWith('/sectors/') ? SHEETS['/projects'] : undefined)

  if (!sheet) return null

  return (
    <span className="sheet-ref" aria-hidden>
      {sheetLabel(sheet, SHEET_TOTAL)}
    </span>
  )
}

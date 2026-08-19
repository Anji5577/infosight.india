import Link from 'next/link'
import {
  capabilityMatrix,
  SECTOR_SLUGS,
  sectors,
  UNRECORDED_DISCIPLINES,
} from '@/lib/content'

/**
 * Disciplines × sectors, with real project counts.
 *
 * Both dimensions exist for all 73 records, so every cell here is true. It is
 * the one view of the practice that no competitor site offers — the shape of
 * the work at a glance rather than a list of claims.
 *
 * Two disciplines are absent by necessity: no project record carries
 * Sustainability & Green Building or Project Management in its scope of work,
 * so there is no row to draw and the footnote says so plainly. Zero cells are
 * an em dash rather than a `0`, which would read as a failure rather than an
 * absence of record.
 *
 * Cell values use --text-primary, not the accent. A table of crimson numerals
 * would blow the 5% accent budget on its own.
 */
export function CapabilityMatrix() {
  return (
    <figure className="m-0">
      <div className="scroll-x">
        <table className="spec-table min-w-[52rem]">
          <caption className="visually-hidden">
            Number of projects recording each discipline, broken down by sector
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-[13rem]">
                Discipline
              </th>
              {sectors.map((sector) => (
                <th key={sector.slug} scope="col" className="text-right">
                  <Link
                    href={`/sectors/${SECTOR_SLUGS[sector.category]}`}
                    prefetch={false}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {sector.label}
                  </Link>
                </th>
              ))}
              <th scope="col" className="text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {capabilityMatrix.map((row) => (
              <tr key={row.discipline}>
                <th scope="row" className="display-sm font-normal">
                  {row.discipline}
                </th>
                {row.cells.map((cell) => (
                  <td key={cell.sector} className="data-face text-right text-[0.9375rem]">
                    {cell.count > 0 ? (
                      cell.count
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }} aria-label="none recorded">
                        —
                      </span>
                    )}
                  </td>
                ))}
                <td className="data-face text-right text-[0.9375rem]" style={{ fontWeight: 500 }}>
                  {row.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* .measure: this ran the full 1296px shell at 13px — about 215
          characters a line, the only text block on the site with no measure
          cap at all. The rule above it still spans the table it belongs to. */}
      <figcaption
        className="measure mt-5 border-t pt-3 text-[0.8125rem]"
        style={{ borderColor: 'var(--rule)', color: 'var(--text-muted)' }}
      >
        Counts are projects whose recorded scope of work names that discipline; a project
        delivering four disciplines appears in four rows.{' '}
        {UNRECORDED_DISCIPLINES.join(' and ')} are not shown — no project record names either in
        its scope of work, so there is no delivery history to plot.
      </figcaption>
    </figure>
  )
}

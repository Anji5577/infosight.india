import Link from 'next/link'
import { MATRIX_DISCIPLINES, UNRECORDED_DISCIPLINES, type IndexedProject } from '@/lib/content'

/**
 * The scope field — every project the practice has recorded, drawn at once.
 *
 * Six rows, one per discipline the project data actually records; one column
 * per project, in index order. A filled mark means that discipline was carried
 * on that job. Nothing is aggregated, smoothed or sampled: this is the raw
 * `scope_of_work` column of all 73 records, rendered as a field.
 *
 * It exists because the site needed one thing that is unmistakably *this*
 * practice and could not be lifted from a template. A studio that designs
 * invisible systems should be able to show its whole record as a drawing, and
 * the shape that emerges — Security and IT/ICT nearly solid, IBMS almost bare —
 * is an honest portrait rather than a decorative one.
 *
 * ACCESSIBILITY. The field is `aria-hidden`: 438 marks announced cell by cell
 * is hostile, and it carries no fact that is not stated in words directly
 * beneath it and tabulated properly in the capability matrix on /services. The
 * graphic is the illustration; the sentence and the matrix are the record.
 */
/**
 * A 5×7 bitmap alphabet, just the letters INFOSIGHT needs.
 *
 * The word band above the data grid is a masthead, NOT a chart. It exists
 * because the client wanted the wordmark rendered in the same box language,
 * and the alternative — rearranging the real marks to spell it — would have
 * made the caption beneath the grid a lie: the columns would no longer be
 * projects and the totals would no longer be counts. Two bands keeps the
 * contribution-graph look and the honest record, and costs nothing.
 */
const GLYPHS: Record<string, string[]> = {
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
}

const WORD = 'INFOSIGHT'

/**
 * Rows of the whole word. TWO blank columns between letters, not one: with a
 * single gap the serifed I ran straight into its neighbours and "SIGHT" read
 * as one block. 61 wide, 7 tall.
 */
const WORD_ROWS = Array.from({ length: 7 }, (_, r) =>
  WORD.split('')
    .map((ch) => GLYPHS[ch][r])
    .join('00'),
)

export function ScopeField({ projects }: { projects: IndexedProject[] }) {
  const rows = MATRIX_DISCIPLINES.map((discipline) => ({
    discipline,
    marks: projects.map((p) => p.scopeTags.includes(discipline)),
    total: projects.filter((p) => p.scopeTags.includes(discipline)).length,
  }))

  return (
    <div className="scope-field">
      {/* One horizontal scroller rather than shrinking the mark: below about
          5px a filled cell and a hairline stop being distinguishable, and the
          field turns into a grey smear. */}
      <div className="scroll-x" aria-hidden>
        <div className="scope-field-grid">
          {/* The masthead. Sits in the marks column so its cells line up with
              the data field below, and carries no label or total because it
              states nothing — the name is already on the page as the wordmark. */}
          <div className="contents">
            <span />
            <span
              className="word-field"
              style={{ '--word-cols': WORD_ROWS[0].length } as React.CSSProperties}
            >
              {WORD_ROWS.flatMap((row, r) =>
                row.split('').map((bit, c) => (
                  <span key={`${r}-${c}`} className={bit === '1' ? 'word-cell word-cell-on' : 'word-cell'} />
                )),
              )}
            </span>
            <span />
          </div>

          {rows.map((row) => (
            <div key={row.discipline} className="contents">
              <span className="micro scope-field-label">{row.discipline}</span>
              <span className="scope-field-marks">
                {row.marks.map((on, i) => (
                  <span key={i} className={on ? 'scope-mark scope-mark-on' : 'scope-mark'} />
                ))}
              </span>
              <span className="micro scope-field-total numeral">{row.total}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="micro mt-6">
        {projects.length} projects · {MATRIX_DISCIPLINES.length} recorded disciplines · one column
        per project
      </p>

      {/* The two blank disciplines are stated, not hidden. No project record
          carries them, and the field would otherwise imply they do not exist. */}
      <p className="body-lg measure mt-6" style={{ color: 'var(--text-secondary)' }}>
        {UNRECORDED_DISCIPLINES.join(' and ')} are practised but carry no scope entry in the project
        record, so they take no row here.{' '}
        <Link href="/services" className="underline underline-offset-4">
          The capability matrix
        </Link>{' '}
        tabulates the same data by sector.
      </p>
    </div>
  )
}

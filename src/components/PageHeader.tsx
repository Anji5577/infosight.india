import { Seq, Sequence } from './motion/Sequence'
import { SheetRef } from './SheetRef'
import { SplitLines } from './motion/SplitLines'

/**
 * Shared page opener, set as the head of a drawing sheet.
 *
 * The sheet reference and a dimension rule run the full measure, then the
 * title drops in at plot scale against 10px metadata. The lead hangs in the
 * right columns so no page opens centred and none opens at the same rhythm as
 * the section that follows it.
 *
 * `title` uses `.display-page`, the single heading size shared by every page
 * on the site except the home hero. Two registers total: the opening, and
 * everything else.
 */
export function PageHeader({
  eyebrow,
  title,
  lead,
  sheet,
  children,
}: {
  eyebrow: string
  title: string
  lead?: string
  /** Sheet number for the drawing-set mark. */
  sheet?: number
  children?: React.ReactNode
}) {
  return (
    <Sequence as="header" className="shell pt-28 pb-10 sm:pt-32" step={80}>
      {/* One rule, not two. The sheet reference used to sit on its own bordered
          row above the dimension rule, so every non-hero page opened with two
          stacked hairlines in its first 60px — and cost ~48px of height that
          /projects could not spare. The reference now annotates the same rule
          the eyebrow does. */}
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <Seq i={2} as="p" className="micro">
          {eyebrow}
        </Seq>
        {sheet ? (
          <Seq i={2} as="span" className="flex items-baseline gap-4">
            <SheetRef sheet={sheet} />
            <span className="micro">Infosight</span>
          </Seq>
        ) : null}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SplitLines as="h1" className="display-page block max-w-[16ch]">{title}</SplitLines>
        </div>
        {lead ? (
          <Seq i={4} className="self-end lg:col-span-4 lg:col-start-9">
            <p className="body-lg measure-tight" style={{ color: 'var(--text-secondary)' }}>
              {lead}
            </p>
          </Seq>
        ) : null}
      </div>
      {children}
    </Sequence>
  )
}

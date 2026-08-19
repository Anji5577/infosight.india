'use client'

import { useState } from 'react'
import type { Career } from '@content/careers'

/**
 * Open roles as a ruled schedule, adopting the language of the sector table on
 * /about: a hairline between rows with the block closed at both ends, mono
 * column heads, tabular figures, and a constant row height.
 *
 * It was three cards in a uniform 3-column grid. Two things were wrong with
 * that beyond the design system ruling out both the card and the uniform grid.
 * The first is that the cards disagreed with each other: role 03's post wraps
 * to two lines, so its experience figure sat 30px lower than the other two and
 * the three metadata lines never aligned. The second is that a card grid has
 * no columns, so the one comparison a candidate actually makes — which role
 * wants how many years, and how many positions are open — had to be made by
 * reading three boxes instead of scanning one column.
 *
 * As rows, the figures line up under their own heads and the roles are the
 * full width of the page rather than a third of it.
 *
 * What is deliberately NOT taken from the client's own site, as before: the
 * rounded corners, the drop shadows, the pink field and the pill-shaped
 * metadata chips.
 *
 * Disclosure semantics are unchanged — the post itself is the button, with
 * `aria-expanded` and a labelled region, so the whole job description stays
 * keyboard-reachable and no label copy had to be invented for a toggle. One
 * row is open at a time.
 */
export function RoleList({ roles, onApply }: { roles: Career[]; onApply: (post: string) => void }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div>
      {/* No column-head row here, and that is a deliberate limit rather than
          an omission. The reference table heads six columns of genuinely
          different data and needs the labels; this block has three rows, and
          heading them would mean inventing four strings of copy — "Role",
          "Summary", "Commitment" — on a site whose first rule is to invent
          nothing and whose brief freezes every string. The block's head is
          "3 open roles", which is already on the page above it, and the
          commitment column says what it is in its own words.

          What IS adopted: the hairline between rows with the block closed at
          both ends, tabular figures, a constant row height, and the aligned
          column grid — which is the part that does the work. */}
      <ul className="ruled">
        {roles.map((role, i) => {
          const expanded = open === role.id
          const panelId = `role-panel-${role.id}`
          const buttonId = `role-button-${role.id}`

          return (
            <li key={role.id} className="ruled-row-lg">
              {/* Every cell is placed explicitly rather than flowing, because
                  the two layouts do not share an order. Wide: five columns on
                  one row, ordinal · post · summary · commitment · state. Narrow:
                  ordinal, post and state on the first row, with summary and
                  commitment stacked beneath them in the post's own column.

                  Left to flow, the state mark landed alone on a fourth line at
                  390px — a bare `+` under a paragraph, 200px from the control
                  it reports on. */}
              <div className="grid grid-cols-[3rem_minmax(0,1fr)_2rem] items-baseline gap-x-8 gap-y-3 lg:grid-cols-[3rem_minmax(0,4fr)_minmax(0,8fr)_13rem_2rem]">
                <span
                  className="meta data-face col-start-1 row-start-1"
                  style={{ color: 'var(--accent)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                <h2 className="col-start-2 row-start-1">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : role.id)}
                    /* `block`, not the button default of inline-block. An
                       inline-block's baseline is the baseline of its LAST line
                       box, so on role 03 — whose post wraps to two lines — the
                       ordinal and the state mark aligned to the second line and
                       sat below the title they belong to. As a block the h2's
                       baseline is synthesised from the first line instead. */
                    className="display-sm block w-full text-left"
                  >
                    {role.post}
                  </button>
                </h2>

                <p
                  className="col-span-2 col-start-2 row-start-2 text-[0.9375rem] leading-relaxed lg:col-span-1 lg:col-start-3 lg:row-start-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {role.description}
                </p>

                {/* The two figures the client's own site puts in pills. Same
                    facts, in the plotter register, in their own column so they
                    can be read down rather than hunted for. */}
                <p className="meta data-face col-span-2 col-start-2 row-start-3 lg:col-span-1 lg:col-start-4 lg:row-start-1">
                  {role.experience}+ years · {role.vacancies}{' '}
                  {role.vacancies === 1 ? 'position' : 'positions'}
                </p>

                {/* Mirrors the button's state; the button itself is the post,
                    so this carries no separate control and no label. */}
                <span
                  className="col-start-3 row-start-1 justify-self-end transition-transform duration-300 lg:col-start-5"
                  style={{ transform: expanded ? 'rotate(45deg)' : 'none', color: 'var(--text-muted)' }}
                  aria-hidden
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </span>
              </div>

              <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!expanded}>
                {/* Indented to the second column on wide viewports so the open
                    panel reads as belonging to its row rather than to the
                    block. */}
                <div className="mt-8 grid gap-10 lg:grid-cols-[3rem_minmax(0,1fr)] lg:gap-x-8">
                  <span aria-hidden className="hidden lg:block" />
                  <div className="flex flex-col gap-8">
                    {role.sections.map((section) => (
                      <div key={section.heading}>
                        <h3 className="meta">{section.heading}</h3>
                        <ul className="ruled mt-3">
                          {section.items.map((item) => (
                            <li
                              key={item}
                              className="ruled-row text-[0.875rem] leading-relaxed"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    <div>
                      <button type="button" className="btn btn-ghost" onClick={() => onApply(role.post)}>
                        Apply for this role
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

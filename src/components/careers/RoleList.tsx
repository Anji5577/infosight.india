'use client'

import { useState } from 'react'
import type { Career } from '@content/careers'

/**
 * Open roles as a card per role, following the layout the client's own site
 * uses: the post, its experience and vacancy figures, the summary, then the
 * apply action — three across rather than a stack of full-width accordion rows.
 *
 * What is deliberately NOT taken from that reference: the rounded corners, the
 * drop shadows, the pink field and the pill-shaped metadata chips. AGENT.md
 * caps card radius at 4px and rules out shadows, and `.chip` is reserved for
 * the interactive filter controls on /projects. The card is a hairline box and
 * the figures sit in the plotter register instead.
 *
 * Disclosure semantics are unchanged — the post itself is the button, with
 * `aria-expanded` and a labelled region, so the whole job description stays
 * keyboard-reachable and no label copy had to be invented for a toggle.
 */
export function RoleList({ roles, onApply }: { roles: Career[]; onApply: (post: string) => void }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {roles.map((role, i) => {
        const expanded = open === role.id
        const panelId = `role-panel-${role.id}`
        const buttonId = `role-button-${role.id}`

        return (
          <li
            key={role.id}
            /* --paper-02, not --paper-00. The card was pure #FFFFFF sitting on
               drafting vellum, which reads as a different sheet of paper laid
               on the page rather than part of it — the one plain white surface
               on a site whose whole ground is warm. --paper-02 is the same
               ramp as the page, one step deeper, so the card is an inset panel
               instead of a foreign object and the hairline no longer has to
               carry the separation on its own. Both text colours used inside
               are already asserted against this ground in check-contrast.ts:
               secondary 7.50:1, muted 5.40:1. */
            className="flex h-full flex-col border p-7"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--paper-02)' }}
          >
            <span className="meta numeral" style={{ color: 'var(--accent)' }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <h2 className="mt-3">
              <button
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : role.id)}
                className="flex w-full items-start justify-between gap-4 text-left"
              >
                <span className="display-md">{role.post}</span>
                <span
                  className="mt-1.5 shrink-0 transition-transform duration-300"
                  style={{ transform: expanded ? 'rotate(45deg)' : 'none', color: 'var(--text-muted)' }}
                  aria-hidden
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </span>
              </button>
            </h2>

            {/* The two figures the reference puts in pills. Same facts, set in
                the metadata register the rest of the site uses. */}
            <p className="meta mt-3 border-t pt-3" style={{ borderColor: 'var(--rule)' }}>
              {role.experience}+ years · {role.vacancies}{' '}
              {role.vacancies === 1 ? 'position' : 'positions'}
            </p>

            <p
              className="body-lg measure-tight mt-5 text-[0.9375rem]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {role.description}
            </p>


            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!expanded}>
              <div className="mt-7 flex flex-col gap-8">
                {role.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="eyebrow">{section.heading}</h3>
                    <ul className="mt-1 flex flex-col">
                      {section.items.map((item) => (
                        <li
                          key={item}
                          className="border-b py-3 text-[0.875rem] leading-relaxed"
                          style={{ borderColor: 'var(--rule)', color: 'var(--text-secondary)' }}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* The row stretches, so `mt-auto` on the wrapper below puts the
                action on the card's floor and the buttons align across cards
                whose summaries differ in length. */}
            <div className="mt-auto pt-8">
              <button type="button" className="btn btn-ghost" onClick={() => onApply(role.post)}>
                Apply for this role
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

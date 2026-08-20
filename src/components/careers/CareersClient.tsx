'use client'

import { useRef, useState } from 'react'
import type { Career } from '@content/careers'
import { ApplyForm } from '../forms/ApplyForm'
import { RoleList } from './RoleList'

export function CareersClient({ roles }: { roles: Career[] }) {
  const [selected, setSelected] = useState('')
  const formRef = useRef<HTMLDivElement>(null)

  function apply(post: string) {
    setSelected(post)
    // Move both the viewport and keyboard focus to the form, so the action is
    // followed by screen readers as well as sighted users.
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    formRef.current?.querySelector<HTMLElement>('input, select')?.focus({ preventScroll: true })
  }

  return (
    <>
      <section className="section-sm">
        <div className="shell">
          <RoleList roles={roles} onApply={apply} />
        </div>
      </section>

      <section className="section-sm rule-top">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Measured before: 389 × 776px carrying 164px of ink — 612px of
              blank beside the form. The open roles are already listed above, so
              the rail carries them as an index and ends on the count, marking
              the column at both ends. */}
          <div className="lg:col-span-4 lg:flex lg:flex-col">
            <p className="eyebrow">Apply</p>
            {/* The page's <h1>. /careers opens without a title at the client's
                request, so the heading of the section that asks for the
                application carries it. Real copy, already on the page — see
                the note in src/app/careers/page.tsx. */}
            <h1 className="display-lg mt-3 max-w-[14ch]">Send us your work.</h1>
            <p className="body-lg measure-tight mt-3" style={{ color: 'var(--text-secondary)' }}>
              Tell us which role fits and attach a CV. We read every application.
            </p>

            {/* .ruled — the same closed block as every other schedule on the
                site. It drew a rule above each row and none below the last. */}
            <ol className="ruled mt-10 hidden lg:block">
              {roles.map((role, i) => (
                <li
                  key={role.id}
                  className="margin-label ruled-row flex items-baseline gap-3"
                >
                  <span style={{ color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <span>{role.post}</span>
                </li>
              ))}
            </ol>

            <p
              className="margin-label mt-10 hidden border-t pt-3 lg:mt-auto lg:block"
              style={{ borderColor: 'var(--rule)' }}
            >
              {roles.length} open {roles.length === 1 ? 'role' : 'roles'}
            </p>
          </div>

          <div ref={formRef} className="scroll-mt-28 lg:col-span-7 lg:col-start-6">
            <ApplyForm roles={roles.map((r) => r.post)} initialRole={selected} key={selected} />
          </div>
        </div>
      </section>
    </>
  )
}

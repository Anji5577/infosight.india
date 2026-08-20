'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Facet, IndexedProject } from '@/lib/content'
import { ProjectCard } from '../ProjectCard'

type ViewMode = 'grid' | 'list'

type FilterSelectProps = {
  id: string
  label: string
  facets: Facet[]
  value: string | null
  onChange: (value: string | null) => void
  allLabel: string
}

/**
 * One facet as a compact inline select, sized to sit inside the single control
 * rail rather than in a labelled column of its own. The label is announced,
 * not shown — the collapsed value ("All Regions") already says what the
 * control is. Counts live in the option text.
 */
function FilterSelect({ id, label, facets, value, onChange, allLabel }: FilterSelectProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-label={label}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="min-h-[44px] w-full appearance-none border-b bg-transparent py-2 pr-7 text-[0.8125rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)] sm:w-auto sm:min-w-[10.5rem]"
        style={{
          borderColor: 'var(--rule-strong)',
          color: value ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
      >
        <option value="">{allLabel}</option>
        {facets.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label} ({f.count})
          </option>
        ))}
      </select>
      <svg
        width="11"
        height="7"
        viewBox="0 0 11 7"
        fill="none"
        aria-hidden
        className="pointer-events-none absolute right-1 bottom-4"
        style={{ color: 'var(--text-muted)' }}
      >
        <path d="M1 1l4.5 4.5L10 1" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

function matches(project: IndexedProject, query: string): boolean {
  if (!query) return true
  const haystack = `${project.name} ${project.countryLabel} ${project.country} ${project.categoryLabel} ${project.scope_of_work}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

export function ProjectsExplorer({
  projects,
  categories,
  regions,
  countries,
  regionCountries,
}: {
  projects: IndexedProject[]
  categories: Facet[]
  regions: Facet[]
  countries: Facet[]
  /** Region → the country values it covers, so one chip filters several. */
  regionCountries: Record<string, string[]>
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const reduceMotion = useReducedMotion()

  const [category, setCategory] = useState<string | null>(null)
  const [region, setRegion] = useState<string | null>(null)
  const [country, setCountry] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [view, setView] = useState<ViewMode>('grid')
  /** Grid is capped until the visitor asks for the rest. */
  const [showAll, setShowAll] = useState(false)
  const hydrated = useRef(false)

  // Read shareable state once, on mount. A filtered index should survive a
  // paste into Slack and a back button.
  useEffect(() => {
    setCategory(params.get('sector'))
    setRegion(params.get('region'))
    setCountry(params.get('country'))
    const q = params.get('q') ?? ''
    setQuery(q)
    setDebounced(q)

    const urlView = params.get('view')
    if (urlView === 'list' || urlView === 'grid') {
      setView(urlView)
    } else {
      let stored: string | null = null
      try {
        stored = window.localStorage.getItem('infosight-projects-view')
      } catch {
        /* storage unavailable */
      }
      if (stored === 'list' || stored === 'grid') {
        setView(stored)
      } else {
        /**
         * On a phone the image grid runs to ~46,000px — about 55 screens — for
         * 73 projects. The index is 4.6× shorter and loads 6× fewer images, so
         * it is the sane default there. An explicit choice, stored or in the
         * URL, always wins over this.
         */
        setView(window.matchMedia('(max-width: 767px)').matches ? 'list' : 'grid')
      }
    }
    hydrated.current = true
    // Intentionally mount-only: later changes are driven by the controls below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 120)
    return () => clearTimeout(timer)
  }, [query])

  // Mirror state into the URL without touching scroll position or history depth.
  useEffect(() => {
    if (!hydrated.current) return
    const next = new URLSearchParams()
    if (category) next.set('sector', category)
    if (region) next.set('region', region)
    if (country) next.set('country', country)
    if (debounced) next.set('q', debounced)
    if (view !== 'grid') next.set('view', view)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [category, region, country, debounced, view, pathname, router])

  const chooseView = useCallback((next: ViewMode) => {
    setView(next)
    try {
      window.localStorage.setItem('infosight-projects-view', next)
    } catch {
      /* non-fatal */
    }
  }, [])

  const filtered = useMemo(() => {
    const inRegion = region ? regionCountries[region] : null
    return projects.filter(
      (p) =>
        (!category || p.category === category) &&
        (!inRegion || inRegion.includes(p.country)) &&
        (!country || p.country === country) &&
        matches(p, debounced),
    )
  }, [projects, category, region, country, debounced, regionCountries])

  const active = Boolean(category || region || country || debounced)

  /**
   * Progressive disclosure: an unbounded 73-card grid is a scroll trap. Any
   * active filter shows everything, since the visitor has already narrowed.
   */
  const GRID_CAP = 24
  const capped = !showAll && !active && view === 'grid' && filtered.length > GRID_CAP
  const visible = capped ? filtered.slice(0, GRID_CAP) : filtered

  function reset() {
    setShowAll(false)
    setCategory(null)
    setRegion(null)
    setCountry(null)
    setQuery('')
    setDebounced('')
  }

  return (
    <>
      {/* ------------------------------------------- the category rail ---
          The primary filter as a single row of plotted tabs — the same drawn
          underline as the site nav, one flick to scan on a phone. Everything
          else (search, the two location facets, the count, the view) shares
          one quiet utility rail below it. Two hairline rows replace what was
          a four-column labelled panel plus a separate control bar. */}
      <div className="shell border-t" style={{ borderColor: 'var(--rule)' }}>
        <div className="scroll-x">
          <div className="flex min-w-max items-baseline gap-7" role="group" aria-label="Filter by sector">
            {/* One shared active line slides between tabs (layoutId) instead of
                blinking off one and on at the next; the hover line still draws
                through independently. Interrupting it mid-slide is safe —
                framer replaces the in-flight transition. */}
            {[{ value: null as string | null, label: 'All', count: projects.length }, ...categories.map((f) => ({ value: f.value as string | null, label: f.label, count: f.count }))].map(
              (f) => {
                const isActive = category === f.value || (!category && f.value === null)
                return (
                  <button
                    key={f.value ?? 'all'}
                    type="button"
                    className="filter-tab"
                    data-active={isActive || undefined}
                    aria-pressed={isActive}
                    onClick={() => setCategory(f.value)}
                  >
                    {f.label}
                    <span className="filter-tab-count">{f.count}</span>
                    {!isActive ? <span className="nav-underline" /> : null}
                    {isActive ? (
                      <motion.span
                        layoutId="category-active-line"
                        className="tab-active-line"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                        }
                      />
                    ) : null}
                  </button>
                )
              },
            )}
          </div>
        </div>
      </div>

      {/* -------------------------------------------- the utility rail --- */}
      <div
        className="shell flex flex-wrap items-center gap-x-7 gap-y-1 border-y py-1.5"
        style={{ borderColor: 'var(--rule)' }}
      >
        <div className="relative min-w-0 grow basis-56 sm:max-w-72">
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="min-h-[44px] w-full border-b bg-transparent py-2 pr-8 text-[0.8125rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
            style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 grid h-8 w-8 -translate-y-1/2 place-items-center"
              style={{ color: 'var(--text-muted)' }}
            >
              <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          ) : null}
        </div>

        <FilterSelect
          id="filter-region"
          label="Region"
          allLabel="All Regions"
          facets={regions}
          value={region}
          onChange={setRegion}
        />
        <FilterSelect
          id="filter-country"
          label="Country"
          allLabel="All Countries"
          facets={countries}
          value={country}
          onChange={setCountry}
        />

        <div className="ms-auto flex items-center gap-6">
          <p className="meta data-face" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
            {filtered.length !== projects.length ? ` of ${projects.length}` : ''}
          </p>

          {active ? (
            <button
              type="button"
              onClick={reset}
              className="meta min-h-[44px] transition-colors hover:text-[var(--accent)]"
              style={{ color: 'var(--text-primary)' }}
            >
              Clear all
            </button>
          ) : null}

          {/* Segmented control: an ink thumb slides between the two modes. */}
          <div className="view-toggle" role="group" aria-label="View mode">
            {(['grid', 'list'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => chooseView(mode)}
                aria-pressed={view === mode}
                className="view-toggle-btn"
                data-active={view === mode || undefined}
              >
                {view === mode ? (
                  <motion.span
                    layoutId="view-thumb"
                    className="view-thumb"
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
                    }
                  />
                ) : null}
                <span className="relative z-10">{mode === 'grid' ? 'Grid' : 'Index'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="shell pt-6 pb-24">
        {filtered.length === 0 ? (
          <div className="py-16">
            <p className="lead measure" style={{ color: 'var(--text-secondary)' }}>
              No projects match {debounced ? `“${debounced}”` : 'that combination'}
              {category || region || country ? ' with those filters' : ''}.
            </p>
            <button type="button" onClick={reset} className="btn btn-ghost mt-8">
              Clear all filters
            </button>
          </div>
        ) : view === 'list' ? (
          /* The index sheet: every project scannable, not one image loaded. */
          <div className="scroll-x">
            <table className="spec-table min-w-[44rem]">
              <caption className="visually-hidden">
                All projects, with sector, location and scope of work
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[3.5rem]">
                    #
                  </th>
                  <th scope="col">Project</th>
                  <th scope="col" className="w-[13rem]">
                    Sector
                  </th>
                  <th scope="col" className="w-[11rem]">
                    Location
                  </th>
                  <th scope="col" className="w-[16rem]">
                    Scope
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project, i) => (
                  <tr key={project.slug}>
                    <td className="data-face text-[0.75rem]" style={{ color: 'var(--text-muted)' }}>
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <th scope="row" className="display-sm font-normal">
                      <Link
                        href={`/projects/${project.slug}`}
                        prefetch={false}
                        className="transition-colors hover:text-[var(--accent)]"
                      >
                        {project.name}
                      </Link>
                    </th>
                    <td className="meta">{project.categoryLabel}</td>
                    <td className="meta">{project.countryLabel}</td>
                    <td className="data-face text-[0.6875rem]" style={{ color: 'var(--text-muted)' }}>
                      {project.scope_of_work}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* A uniform portrait grid on one baseline. The index used to mix a
             landscape lead ratio with a per-sixth-card drop — editorial on the
             composed home page, but here it read as a ragged accident beside
             the ruled control rails. Uniformity is what makes 73 records scan.
             Cards cascade in on arrival, ~45ms apart. */
          <motion.ul layout={!reduceMotion} className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={!reduceMotion}>
              {visible.map((project, i) => (
                <motion.li
                  key={project.slug}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: reduceMotion ? 0.14 : 0.5,
                      ease: [0.16, 1, 0.3, 1],
                      delay: reduceMotion ? 0 : Math.min(i, 11) * 0.045,
                    },
                  }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{
                    layout: { duration: reduceMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] },
                  }}
                >
                  <ProjectCard
                    project={project}
                    ratio="portrait"
                    reserveTitleLines={2}
                    priority={i === 0}
                    headingLevel="h2"
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}

        {capped ? (
          <div className="mt-14 flex flex-col items-start gap-4 pt-6">
            <p className="meta data-face">
              Showing {visible.length} of {filtered.length}
            </p>
            <button type="button" onClick={() => setShowAll(true)} className="btn btn-ghost">
              Show all {filtered.length} projects
            </button>
          </div>
        ) : null}
      </div>
    </>
  )
}

'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { nav } from '@content/site'
import { Logo } from './Logo'
import { Media } from './Media'
import type { MediaAsset } from '@content/types'

/** The dropdown panel's fixed width — 19rem, matching the old anchored menu. */
const PANEL_W = 304

export type ServiceLink = {
  slug: string
  title: string
  /** Menu label. Optional: CapabilityIndex shares this type and renders the
   *  full `title`, so only the header supplies it. */
  short?: string
  kicker: string
  image: MediaAsset | null
}

export type SectorLink = { slug: string; label: string; count: number }
export type ScopeLink = { value: string; label: string; count: number }

/** Which mega panel is open, if any. */
type Mega = 'services' | 'projects' | null

/**
 * Opaque paper on every route, at a fixed 84px — it does not shrink on scroll.
 * Services and Projects each open a plain anchored dropdown; on touch/small
 * screens the whole nav becomes a full-screen overlay.
 */
export function Header({
  services,
  sectors,
}: {
  services: ServiceLink[]
  sectors: SectorLink[]
}) {
  const pathname = usePathname()
  const [mega, setMega] = useState<Mega>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  /* Motion-navigation-menu behaviours, adapted from 21st.dev's component of
     that name (unlumen/motion-navigation-menu) onto this header's own tokens:
     a layout-animated pill that morphs between hovered items, one shared
     dropdown container that springs to whichever trigger opened it, and
     direction-aware content slides when switching between the two menus. */
  const [hovered, setHovered] = useState<string | null>(null)
  const [megaX, setMegaX] = useState(0)
  const prevMega = useRef<Mega>(null)
  const reduceMotion = useReducedMotion()
  const spring = reduceMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 350, damping: 32 } as const)

  /**
   * Dismissal of the desktop mega-menu on scroll.
   *
   * The panel is `position: absolute` under a fixed header, so with it open the
   * page scrolled freely behind it: content slid up underneath and was clipped
   * mid-glyph at the panel's bottom edge, which read as two pages overlapping.
   * The mobile drawer already locks `body.overflow`, but locking scroll is the
   * wrong answer for a hover-opened panel — it traps a visitor who is scrolling
   * to dismiss it. Scrolling closes it instead, which is what the gesture means.
   */
  useEffect(() => {
    const onScroll = () => {
      setMega((current) => (current ? null : current))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Any navigation closes every overlay.
  useEffect(() => {
    setMega(null)
    setMobileOpen(false)
  }, [pathname])

  // Lock the page behind the full-screen mobile menu.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMega(null)
      setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openMega = useCallback((panel: Exclude<Mega, null>, trigger?: HTMLElement | null) => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    if (trigger) {
      const rect = trigger.getBoundingClientRect()
      const x = rect.left + rect.width / 2 - PANEL_W / 2
      setMegaX(Math.max(16, Math.min(x, window.innerWidth - PANEL_W - 16)))
    }
    setMega((current) => {
      prevMega.current = current
      return panel
    })
  }, [])

  // Small grace period so the pointer can cross the gap into the panel.
  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMega(null), 120)
  }, [])

  /**
   * The header is opaque paper on every route, including the photographic ones.
   *
   * It used to go transparent over a hero and flip its whole token set to
   * inverse — white ink, white rules, the lifted accent — and the wordmark went
   * white with it. The client asked for the mark in red with no white anywhere,
   * and red cannot sit on a photograph: measured behind the wordmark at scroll
   * 0, #ED1C24 lands at 1.49:1 on the home hero and never clears 2.5:1 on any
   * of the five. It needs a background either near-black (L ≤ 0.03) or light
   * (L ≥ 0.67); on --paper-01 it measures 4.24:1.
   *
   * Paper is that light ground. The photograph now starts beneath the header
   * rather than running behind it, which also retires the inverse token flip —
   * the mechanism that had silently rendered .btn-ghost at 1.5:1 over every
   * hero until check-hero-contrast.mjs caught it.
   */
  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      style={{
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--rule)',
        color: 'var(--text-primary)',
      }}
    >
      {/* A fixed 84px at every scroll position. It used to drop to 68px past
          24px of scroll, which moved the wordmark and the whole nav mid-read.
          The client asked for one size, always.

          Full-bleed, not shell-bound: the client asked for the wordmark in the
          true top-left corner and the nav in the true top-right, so the header
          runs the whole viewport instead of stopping at the 1440px shell. */}
      <div className="flex items-center justify-between gap-8 px-5 sm:px-8" style={{ height: 84 }}>
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
              // Both Services and Projects open an editorial panel.
              /* Sectors opens the sector menu — it used to link straight to
                 /sectors/hospitality, depositing the visitor inside one
                 arbitrary child of a top-level item. Projects is a plain link
                 to its own index. */
              const panel: Mega =
                item.href === '/services' ? 'services' : item.href === '/sectors' ? 'projects' : null
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={(e) => {
                    setHovered(item.href)
                    if (panel) openMega(panel, e.currentTarget)
                  }}
                  onMouseLeave={() => {
                    setHovered((h) => (h === item.href ? null : h))
                    if (panel) scheduleClose()
                  }}
                >
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    aria-expanded={panel ? mega === panel : undefined}
                    onFocus={panel ? (e) => openMega(panel, e.currentTarget) : undefined}
                    className="relative flex h-11 items-center px-4 text-[0.8125rem] font-medium tracking-[0.06em] uppercase transition-opacity hover:opacity-100"
                    style={{ opacity: active ? 1 : 0.68 }}
                  >
                    {/* The layout-animated pill — one shared element that
                        morphs between whichever item is under the pointer. */}
                    {hovered === item.href ? (
                      <motion.span layoutId="nav-pill" className="nav-pill" transition={spring} aria-hidden />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                    {/* Draws left-to-right on hover and exits the same way —
                        see .nav-underline. The active route holds a full line. */}
                    <span className="nav-underline" data-active={active || undefined} />
                  </Link>
                </div>
              )
            })}

          <Link href="/contact" className="btn btn-ghost ml-3" style={{ minHeight: 42, padding: '0.6rem 1.25rem' }}>
            Start a Conversation
          </Link>
        </nav>

        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-11 w-11 place-items-center"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden>
              <path d="M0 1h22M0 7h22M0 13h14" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>
      </div>

      {/* ------------------------------------------ the morphing panel ---
          ONE dropdown container for both menus. It springs to whichever
          trigger opened it rather than each trigger owning a copy, and when
          the pointer crosses from Services to Sectors the container slides
          across while the list inside performs a direction-aware hand-off —
          the 21st.dev motion-navigation-menu behaviour on this site's own
          paper. Absent under `lg`, where the full-screen overlay serves. */}
      <AnimatePresence>
        {mega ? (
          <motion.div
            key="nav-panel"
            className="nav-panel hidden lg:block"
            style={{ width: PANEL_W }}
            initial={{ opacity: 0, y: 10, x: megaX }}
            animate={{ opacity: 1, y: 0, x: megaX }}
            exit={{ opacity: 0, y: 8, transition: reduceMotion ? { duration: 0 } : { duration: 0.18 } }}
            transition={spring}
            onMouseEnter={() => openMega(mega)}
            onMouseLeave={scheduleClose}
          >
            <div className="overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.ul
                  key={mega}
                  className="py-2"
                  initial={{
                    x: (mega === 'projects' ? 1 : -1) * (prevMega.current ? 28 : 0),
                    opacity: prevMega.current ? 0 : 1,
                  }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: (mega === 'projects' ? -1 : 1) * 28, opacity: 0 }}
                  transition={spring}
                >
                  {(mega === 'services'
                    ? services.map((x) => ({
                        key: x.slug,
                        href: `/services/${x.slug}`,
                        label: x.short ?? x.title,
                      }))
                    : sectors.map((x) => ({
                        key: x.slug,
                        href: `/sectors/${x.slug}`,
                        label: x.label,
                      }))
                  ).map((entry) => (
                    <li key={entry.key}>
                      <Link
                        href={entry.href}
                        prefetch={false}
                        className="block px-6 py-3 text-[0.8125rem] font-medium tracking-[0.06em] uppercase transition-colors hover:text-[var(--accent)]"
                      >
                        {entry.label}
                      </Link>
                    </li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        className="fixed inset-0 z-50 lg:hidden"
        style={{
          backgroundColor: 'var(--surface)',
          transform: mobileOpen ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 480ms cubic-bezier(0.16,1,0.3,1)',
          visibility: mobileOpen ? 'visible' : 'hidden',
        }}
        aria-hidden={!mobileOpen}
      >
        <div className="flex h-[84px] items-center justify-between px-5 sm:px-8">
          <Logo />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid h-11 w-11 place-items-center"
            aria-label="Close menu"
            tabIndex={mobileOpen ? 0 : -1}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M1 1l18 18M19 1L1 19" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>

        <nav aria-label="Mobile" className="shell mt-6 flex flex-col overflow-y-auto pb-24">
          {nav.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              tabIndex={mobileOpen ? 0 : -1}
              className="display-md border-b py-5"
              style={{
                borderColor: 'var(--rule)',
                opacity: mobileOpen ? 1 : 0,
                transform: mobileOpen ? 'none' : 'translateY(12px)',
                transition: `opacity 400ms ${40 * i}ms cubic-bezier(0.16,1,0.3,1), transform 400ms ${40 * i}ms cubic-bezier(0.16,1,0.3,1)`,
              }}
            >
              {item.label}
            </Link>
          ))}

          <p className="eyebrow mt-10 mb-3">Disciplines</p>
          <div className="flex flex-col">
            {services.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                tabIndex={mobileOpen ? 0 : -1}
                className="border-b py-3.5 text-[0.9375rem]"
                style={{ borderColor: 'var(--rule)', color: 'var(--text-secondary)' }}
              >
                {service.title}
              </Link>
            ))}
          </div>

          <Link
            href="/contact"
            tabIndex={mobileOpen ? 0 : -1}
            className="btn btn-primary mt-10 self-start"
          >
            Start a Conversation
          </Link>
        </nav>
      </div>
    </header>
  )
}

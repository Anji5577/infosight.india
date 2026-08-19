import Link from 'next/link'
import { nav, offices, site } from '@content/site'
import { Logo } from './Logo'
import { FooterSheet } from './FooterSheet'

/**
 * Four zones, in the manner of the reference the client supplied: the mark, the
 * way to reach the practice, where to go next, and where the practice is.
 *
 * The previous footer carried thirty links — eight disciplines, eight nav
 * items, three full postal addresses — and then ~190px of dead space beneath
 * them, because the office column ran far longer than its neighbours. Density
 * plus a hole underneath is the opposite of the airy, short footer a premium
 * site closes on.
 *
 * What changed, and why each is safe:
 *
 * - **The eight discipline links are gone.** They are in the header's Services
 *   mega-menu on every route and listed in full on /services, so nothing became
 *   unreachable; the footer was the third copy.
 * - **Street addresses are gone**, leaving region and city. The full postal
 *   detail lives on /contact beside the map, which is where someone looking for
 *   an address actually goes.
 * - **The phone is set at display scale.** A consultancy is reached by phone;
 *   the reference makes that the one large element in the footer and it is
 *   right to.
 */
export function Footer() {
  const year = new Date().getFullYear()
  const hq = offices[0]

  return (
    <footer className="band-alt border-t" style={{ borderColor: 'var(--rule)' }}>
      <div className="shell grid grid-cols-1 gap-x-10 gap-y-14 pt-20 pb-14 sm:grid-cols-2 lg:grid-cols-12 lg:pt-24">
        {/* ---------------------------------------------------- the mark ---
            The mark sits at the head of the column and the founding line at its
            foot, so the zone reads as a measured extent. Measured before this:
            a 294 × 318px cell carrying the mark and its tagline alone — ~273px
            of blank, on all nine routes, in the one element this file's own
            note says must not close on a hole. */}
        <div className="lg:col-span-3 lg:flex lg:flex-col">
          <Logo tagline size="lg" />
          <p className="margin-label mt-10 border-t pt-3 lg:mt-auto" style={{ borderColor: 'var(--rule)' }}>
            Est. {site.founded}
          </p>
        </div>

        {/* ------------------------------------------------- reaching us --- */}
        <div className="lg:col-span-4">
          <p className="footer-heading">Talk to us</p>
          <a
            href={`tel:${hq.phoneHref}`}
            className="footer-phone mt-4 block transition-colors"
            style={{ color: 'var(--text-primary)' }}
          >
            {hq.phone}
          </a>
          <a
            href={`mailto:${hq.email}`}
            className="mt-3 inline-block text-[0.9375rem] transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            {hq.email}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="micro mt-8 flex items-center gap-2.5 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor" aria-hidden>
              <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
            </svg>
            LinkedIn
          </a>
        </div>

        {/* ----------------------------------------------------- company --- */}
        <nav aria-label="Company" className="lg:col-span-2">
          <p className="footer-heading">Company</p>
          <ul className="mt-4 space-y-2.5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  className="text-[0.9375rem] transition-colors hover:text-[var(--text-primary)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* ----------------------------------------------------- offices --- */}
        <div className="lg:col-span-3">
          <p className="footer-heading">Offices</p>
          <ul className="mt-4 space-y-4">
            {offices.map((office) => (
              <li key={office.region}>
                <p className="text-[0.9375rem]" style={{ color: 'var(--text-primary)' }}>
                  {office.region}
                </p>
                                {/* The phone, not a guessed city. `lines` is unstructured, and
                    taking the last of them gave "Pin 562107, India" for
                    Karnataka and a restatement of the region for Andhra
                    Pradesh. The number is structured data and is the thing
                    someone reading an office list wants. */}
                <a
                  href={`tel:${office.phoneHref}`}
                  className="numeral text-[0.875rem] transition-colors hover:text-[var(--text-primary)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {office.phone}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="micro mt-5 inline-block border-b pb-0.5 transition-colors"
            style={{ borderColor: 'var(--rule-strong)' }}
          >
            Full addresses
          </Link>
        </div>
      </div>

      <div
        className="shell flex flex-col gap-3 border-t py-6 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: 'var(--rule)' }}
      >
        <p className="micro">
          © {year} {site.legalName}. All rights reserved.
        </p>
        <span className="flex items-center gap-6">
          <FooterSheet />
          <p className="micro">{site.kicker}</p>
        </span>
      </div>
    </footer>
  )
}

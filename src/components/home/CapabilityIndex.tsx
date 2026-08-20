import Link from 'next/link'
import type { ServiceLink } from '../Header'
import { Media } from '../Media'
import { Seq, Sequence } from '../motion/Sequence'

/**
 * The eight disciplines as a drafting lattice.
 *
 * A 4×2 matrix of hairline cells — the schedule redrawn as a grid at the
 * client's request. Each cell is a plate: index numeral in the accent, the
 * discipline at display scale, its scope line in the plotter register, and
 * the arrow pinned to the plate's foot. Hovering a cell lifts it to white
 * while the rest of the lattice recedes; the arrow extends along its own
 * line of travel. All of it is colour and transform only, and the lattice
 * reads identically without a pointer.
 */
export function CapabilityIndex({ services }: { services: ServiceLink[] }) {
  return (
    /* One observer choreographs the arrival: the plates cascade in reading
       order, 70ms apart, instead of appearing as one block. */
    <Sequence
      as="ul"
      step={70}
      className="cap-grid grid grid-cols-1 border-t border-l sm:grid-cols-2 lg:grid-cols-4"
      style={{ borderColor: 'var(--rule)' }}
    >
      {services.map((service, i) => (
        <Seq
          as="li"
          i={i}
          key={service.slug}
          className="border-r border-b"
          style={{ borderColor: 'var(--rule)' }}
        >
          <Link
            href={`/services/${service.slug}`}
            prefetch={false}
            className="cap-cell group flex h-full flex-col p-6 lg:p-7"
          >
            <span className="micro" style={{ color: 'var(--accent)' }}>
              {String(i + 1).padStart(2, '0')}
            </span>

            {/* The discipline's own photograph as a print inside the plate —
                uncovered with the cell's arrival, eased wider on hover. */}
            <span className="frame mt-4 block aspect-[3/2]">
              <Media
                asset={service.image}
                alt=""
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                className="h-full w-full object-cover"
              />
            </span>

            <span className="display-sm mt-5 block max-w-[14ch]">{service.title}</span>

            <span className="micro mt-3 block">{service.kicker}</span>

            <span
              className="mt-6 self-start text-[color:var(--text-muted)] transition-[transform,color] duration-300 group-hover:translate-x-1.5 group-hover:text-[color:var(--accent)] group-focus-within:translate-x-1.5 group-focus-within:text-[color:var(--accent)] lg:mt-auto"
              aria-hidden
            >
              <svg width="22" height="10" viewBox="0 0 22 10" fill="none">
                <path d="M0 5h20M16 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
          </Link>
        </Seq>
      ))}
    </Sequence>
  )
}

import { coreValues } from '@content/site'
import { Reveal } from './Reveal'
import { Seq, Sequence } from './motion/Sequence'

/**
 * The four core values, set in the same drafting lattice as the disciplines
 * grid — hairline plates, an accent numeral at the head and the value at the
 * foot, cascading in on one observer. Hovering a plate lifts it to white with
 * the corner registration ticks while the others recede; four bare words with
 * top rules read as a fragment, and this reads as a composed block.
 */
export function CoreValues({ children }: { children?: React.ReactNode }) {
  return (
    <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-3 lg:flex lg:flex-col">
        <Reveal>
          <p className="eyebrow">Core values</p>
        </Reveal>
      </div>

      <div className="lg:col-span-9">
        <Sequence
          as="ul"
          step={70}
          className="cap-grid grid grid-cols-2 border-t border-l sm:grid-cols-4"
          style={{ borderColor: 'var(--rule)' }}
        >
          {coreValues.map((value, i) => (
            <Seq
              as="li"
              i={i}
              key={value}
              className="border-r border-b"
              style={{ borderColor: 'var(--rule)' }}
            >
              <div className="cap-cell flex h-full flex-col p-5 sm:min-h-[9.5rem] sm:p-6">
                <span className="micro" style={{ color: 'var(--accent)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="display-md mt-6 block sm:mt-auto">{value}</span>
              </div>
            </Seq>
          ))}
        </Sequence>
        {children ? <Reveal delay={120}>{children}</Reveal> : null}
      </div>
    </div>
  )
}

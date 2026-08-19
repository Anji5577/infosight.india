import { coreValues } from '@content/site'
import { Reveal } from './Reveal'

/**
 * The four core values, as one block.
 *
 * Extracted when /about and the former /quality-policy route rendered the same
 * four values with two different finishes — one with `border-t` hairlines and a
 * `Reveal`, one with neither. That route has since been removed at the client's
 * request; the component stays because /about still uses it and the drift is
 * worth not repeating.
 *
 * The label column carries its count at the foot so the margin reads as a
 * measured extent rather than a 132px hole under a 17px eyebrow.
 */
export function CoreValues({ children }: { children?: React.ReactNode }) {
  return (
    <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-3 lg:flex lg:flex-col">
        <Reveal>
          <p className="eyebrow">Core values</p>
        </Reveal>
        <p
          className="margin-label mt-10 hidden border-t pt-3 lg:mt-auto lg:block"
          style={{ borderColor: 'var(--rule)' }}
        >
          01 — {String(coreValues.length).padStart(2, '0')}
        </p>
      </div>

      <div className="lg:col-span-9">
        <Reveal delay={60}>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
            {coreValues.map((value, i) => (
              <li key={value} className="border-t pt-4" style={{ borderColor: 'var(--rule)' }}>
                <span className="meta data-face block" style={{ color: 'var(--accent)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="display-md mt-3 block">{value}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        {children ? <Reveal delay={120}>{children}</Reveal> : null}
      </div>
    </div>
  )
}

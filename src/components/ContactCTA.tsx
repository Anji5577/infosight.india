import Link from 'next/link'
import { Seq, Sequence } from './motion/Sequence'
import { SplitLines } from './motion/SplitLines'

/**
 * The closing ask. One per page, on ink.
 *
 * Extracted from the home page because it was the *only* page that had one.
 * Measured before the change: `/services/[slug]` (6,017px) and `/about`
 * (4,995px) carried no route to an enquiry at all — a reader who finished the
 * acoustics page had nowhere to go but the footer — and where a CTA did exist
 * elsewhere it sat 77–85% down the page.
 *
 * The copy is the same on every page deliberately. A closing line that changes
 * per route reads as a marketing variant; one line, always in the same place,
 * reads as the practice saying the same thing wherever you happen to stop.
 */
export function ContactCTA() {
  return (
    /* The closing band, on ink.
       It was a saturated crimson field on all seven routes, then quiet paper
       when the client asked for no red there. Neither closed the page: the red
       shouted before the type was read, and paper let it disappear into the
       footer. Ink is the third option — the band reads as a closing statement,
       the serif sits on it at 18.29:1, and the only accent is a 2px lacquer
       rule on the top edge marking where the sheet ends. */
    <Sequence
      as="section"
      className="on-dark"
      style={{ backgroundColor: 'var(--ink)', borderTop: '2px solid var(--color-crimson)' }}
      step={80}
    >
      <div className="shell cta-band flex flex-col items-center text-center">
        <Seq i={0} as="p" className="micro">
          Next project
        </Seq>
        {/* One line at every width — see `.cta-title` in globals.css. */}
        <SplitLines as="h2" className="cta-title mt-3 block">Tell us what you are building.</SplitLines>
        <Seq i={2} className="mt-9">
          <Link href="/contact" className="btn btn-ghost">
            Start a Conversation
          </Link>
        </Seq>
      </div>
    </Sequence>
  )
}

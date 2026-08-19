import Link from 'next/link'
import { Seq, Sequence } from './motion/Sequence'
import { SplitLines } from './motion/SplitLines'

/**
 * The closing ask. One per page, the only crimson flood on it.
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
    /* No flooded field. The band was --accent-solid across all seven routes and
       read as a billboard; at the client's instruction the section is quiet
       paper now and the 120px line carries it alone. The page ends paper →
       paper, which is what ART-DIRECTION.md wanted the red band to achieve by
       sitting above a light footer. */
    <Sequence as="section" className="band-alt border-t" style={{ borderColor: 'var(--rule)' }} step={80}>
      <div className="shell cta-band flex flex-col items-center text-center">
        <Seq i={0} as="p" className="micro">
          Next project
        </Seq>
        {/* One line at every width — see `.cta-title` in globals.css. */}
        <SplitLines as="h2" className="cta-title mt-4 block">Tell us what you are building.</SplitLines>
        <Seq i={2} className="mt-9">
          <Link href="/contact" className="btn btn-ghost">
            Start a Conversation
          </Link>
        </Seq>
      </div>
    </Sequence>
  )
}

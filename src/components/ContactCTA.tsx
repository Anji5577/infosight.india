import Link from 'next/link'
import { Seq, Sequence } from './motion/Sequence'
import { SplitLines } from './motion/SplitLines'

/**
 * The closing ask. One per page, on quiet paper.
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
    /* No flooded field, and no ink field either — back to the v1.0 band at the
       client's instruction.

       The history is worth keeping, because this section has now been three
       things. It was --accent-solid across all seven routes and read as a
       billboard; the client asked for it without red, so it became quiet bone
       paper carried by the line alone; PASS 5 of the v3 brief then made it an
       ink field with a 2px lacquer top rule. The client has looked at the ink
       version and asked for v1.0 back, so this is v1.0 exactly.

       Note that the button markup never changed — it has been
       `btn btn-ghost` throughout. What changed was the ground under it: inside
       `.on-dark` that class resolves to a white hairline outline on ink, and on
       `band-alt` it resolves to an ink outline on bone. Restoring the band
       restores the button, which is what was actually being pointed at. */
    <Sequence as="section" className="band-alt border-t" style={{ borderColor: 'var(--rule)' }} step={80}>
      <div className="shell cta-band flex flex-col items-center text-center">
        <Seq i={0} as="p" className="micro">
          Next project
        </Seq>
        {/* One line at every width — see `.cta-title` in globals.css. */}
        <SplitLines as="h2" className="cta-title mt-3 block">Tell us what you are building.</SplitLines>
        {/* Filled, not ghost. On the quiet paper band the outline button was
            the same weight as the hairline above it and read as a caption
            under the line rather than the thing to press — the band closes
            seven routes and its one action was the faintest mark on it.
            `btn-primary` is the same fill the Submit buttons on both forms
            already use, so the site's primary action looks like itself
            wherever it appears. White on --accent-solid measures 4.55:1. */}
        <Seq i={2} className="mt-9">
          <Link href="/contact" className="btn btn-primary">
            Start a Conversation
          </Link>
        </Seq>
      </div>
    </Sequence>
  )
}

/**
 * Re-mounted on every navigation, which is what gives each route its short
 * entry wash. Kept to 240ms and a 6px rise — enough to register as a page
 * turn, not enough to make navigation feel slow. Disabled entirely under
 * `prefers-reduced-motion` by the .page-enter rule.
 *
 * The route plot line rides the same remount: a 2px accent line drawn across
 * the top of the viewport and released, 640ms, fully non-blocking. It is a
 * navigation cue in the site's own gesture — a line being drawn — not a
 * loader; nothing waits for it, and reduced motion removes it outright.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-enter">
      <div className="route-plot" aria-hidden />
      {children}
    </div>
  )
}

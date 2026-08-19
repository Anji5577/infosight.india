/**
 * Re-mounted on every navigation, which is what gives each route its short
 * entry wash. Kept to 240ms and a 6px rise — enough to register as a page
 * turn, not enough to make navigation feel slow. Disabled entirely under
 * `prefers-reduced-motion` by the .page-enter rule.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}

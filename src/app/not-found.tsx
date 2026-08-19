import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="shell flex min-h-[70svh] flex-col justify-center py-32">
      <p className="eyebrow">404</p>
      <h1 className="display-page mt-3 max-w-[16ch]">That page is not part of the portfolio.</h1>
      <p className="body-lg measure-tight mt-6" style={{ color: 'var(--text-secondary)' }}>
        The link may be out of date. Everything we have built is in the project index.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/projects" className="btn btn-primary">
          View Our Work
        </Link>
        <Link href="/" className="btn btn-ghost">
          Back to home
        </Link>
      </div>
    </section>
  )
}

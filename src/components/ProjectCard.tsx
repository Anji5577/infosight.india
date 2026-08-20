import Link from 'next/link'
import { Fragment } from 'react'
import type { IndexedProject } from '@/lib/content'
import { projectAlt } from '@/lib/content'
import { Masked } from './Masked'
import { Media } from './Media'

type Ratio = 'portrait' | 'landscape' | 'wide'

const RATIO_CLASS: Record<Ratio, string> = {
  portrait: 'aspect-[4/5]',
  landscape: 'aspect-[3/2]',
  wide: 'aspect-[16/9]',
}

export function ProjectCard({
  project,
  ratio = 'portrait',
  sizes = '(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 92vw',
  priority = false,
  headingLevel: Heading = 'h3',
  media = true,
  reserveTitleLines,
  excerpt,
}: {
  project: IndexedProject
  ratio?: Ratio
  sizes?: string
  priority?: boolean
  headingLevel?: 'h2' | 'h3'
  /**
   * Set false where the same photograph is already carrying the frame above.
   * A one-project sector uses its only project as the full-bleed hero, so a
   * card beneath it showed the identical image twice ~500px apart. The record
   * is what the section owes the reader there, not the picture again.
   */
  media?: boolean
  /**
   * Reserve this many lines for the title. Only for uniform rows, where an
   * unreserved title let one wrapping name push its own metadata 39px below
   * its neighbours' and the row bottomed out ragged. Staggered pairs must NOT
   * set this — there the offset is the composition.
   */
  reserveTitleLines?: number
  /**
   * The project's own description, clamped to three lines. Sector pages set
   * it — the record there has to say what the project is, not just name it.
   */
  excerpt?: string
}) {
  return (
    <article className="group project-card h-full">
      <Link href={`/projects/${project.slug}`} className="block" prefetch={false}>
        {media ? (
          <Masked className={`frame frame-hover ${RATIO_CLASS[ratio]}`}>
            {/* Project renders are the work itself; 62 leaves visible artefacts
                in a large architectural image. */}
            <Media
              asset={project.image}
              alt={projectAlt(project)}
              sizes={sizes}
              priority={priority}
              quality={82}
            />
          </Masked>
        ) : null}

        {/* Caption block: a hairline that the accent
            draws across on hover, then the name, then one line of metadata. */}
        <div
          className={`hairline hairline-top border-t pt-3.5 ${media ? 'mt-4' : ''}`}
          style={{ borderColor: 'var(--rule)' }}
        >
          <div className="flex items-baseline justify-between gap-4">
            <Heading
              className="display-md"
              style={
                reserveTitleLines
                  ? { minHeight: `calc(${reserveTitleLines} * 1.15em)` }
                  : undefined
              }
            >
              {project.name}
            </Heading>
            {/* The arrow arrives along its own direction of travel — up and to
                the right — rather than fading in place. */}
            <span
              className="shrink-0 -translate-x-1 translate-y-1 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:translate-y-0 group-focus-within:opacity-100"
              style={{ color: 'var(--accent)' }}
              aria-hidden
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 13L13 3M6 3h7v7" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
          </div>

          {/* The scope used to render as up to five outlined chips per card.
              Across the home page and the index that put several hundred small
              grey rectangles on the site, and they — not the photography —
              became its dominant texture. Same six facts, one plotted line.

              Each term is its own nowrap span: as plain text the line broke
              inside "IT / ICT", leaving "IT /" stranded at the end of a row. */}
          {/* Capped at 34rem (~90 characters at this size). Uncapped, the
              full-bleed card's line ran the whole 1296px shell — roughly 200
              tracked characters. `.measure-tight` was the first attempt and is
              wrong here: 52ch at 10px is 313px, which throttled every card in
              the 3-up rows too. 34rem binds only on the wide cards. */}
          <p className="micro mt-2 max-w-[34rem]">
            {[project.countryLabel, project.categoryLabel, ...project.scopeTags].map((term, i, all) => (
              <Fragment key={term}>
                {/* Each term holds together; the separator sits OUTSIDE the
                    nowrap span so its surrounding spaces stay break
                    opportunities. With the separator inside, the whole line
                    became unbreakable and ran off the right of a phone —
                    invisible to the overflow gate, because `overflow-x: clip`
                    on the body swallows it. */}
                <span className="whitespace-nowrap">{term}</span>
                {i < all.length - 1 ? <span aria-hidden> · </span> : null}
              </Fragment>
            ))}
          </p>

          {excerpt ? (
            <p
              className="mt-3 line-clamp-3 text-[0.875rem] leading-[1.6]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {excerpt}
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  )
}

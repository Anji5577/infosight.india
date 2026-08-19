import type { Client } from '@content/clients'
import { Media } from '../Media'

/**
 * Client marks, in their own colours, at full opacity.
 *
 * They were previously desaturated to 70% with colour restored only on hover.
 * That is the site's designer overriding seven other companies' brand
 * identities — Aldar, Hilton, Landmark, Hyatt, Emaar, Marriott and Accor each
 * own their mark, and these are the client's credibility, not a texture to be
 * tuned.
 *
 * Six of the seven source files have a white box baked in, which would show as
 * a pale rectangle on the bone band. The fix is the ground, not a filter: the
 * whole row sits on `--paper-00`, so those boxes disappear into it and the one
 * inverted mark (Emaar, a white starburst on a dark field) still reads.
 * `mix-blend-mode: multiply` would have cleaned the six and destroyed Emaar.
 */
export function ClientRow({ clients }: { clients: Client[] }) {
  /* Two identical passes: the track animates by exactly -50%, so the second
     pass is at the first's start position the instant it wraps and the drift
     is seamless. The clone is aria-hidden — the marks and names are announced
     once, and no string changes. */
  const passes = [0, 1]

  return (
    <div className="marquee">
      <div className="marquee-track">
        {passes.map((pass) => (
          <ul key={pass} className="flex shrink-0" aria-hidden={pass === 1 || undefined}>
            {clients.map((client) => {
              const name = client.client_name.trim()
              return (
                <li key={client.id} className="flex w-[13.5rem] shrink-0 flex-col items-center px-6 py-9">
                  {/* items-center: the marks render 25–56px tall from their own
                      aspect ratios, so top-aligning them in a 56px box spread
                      the row 31px vertically and read as a misalignment. */}
                  <div className="grid h-14 place-items-center">
                    <Media
                      asset={client.image}
                      alt={`${name} — Infosight client`}
                      sizes="140px"
                      className="h-auto max-h-14 w-full max-w-[104px] object-contain"
                    />
                  </div>
                  {/* The mark is decorative on its own — the name is what
                      carries the fact, and it is the client's own record. */}
                  <p className="micro mt-4">{name}</p>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    </div>
  )
}

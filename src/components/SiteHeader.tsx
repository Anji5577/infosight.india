'use client'

import { usePathname } from 'next/navigation'
import { Header, type SectorLink, type ServiceLink } from './Header'

/** Routes whose first section is a full-bleed photographic hero the header sits over. */
const HERO_ROUTES = [/^\/$/, /^\/about$/, /^\/projects\/[^/]+$/, /^\/services\/[^/]+$/, /^\/sectors\/[^/]+$/]

export function SiteHeader({
  services,
  sectors,
}: {
  services: ServiceLink[]
  sectors: SectorLink[]
}) {
  const pathname = usePathname()
  const overHero = HERO_ROUTES.some((r) => r.test(pathname))
  return (
    <Header services={services} sectors={sectors} overHero={overHero} />
  )
}

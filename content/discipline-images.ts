/**
 * Discipline plate imagery for the capabilities lattice.
 *
 * Downloaded at 4K from Pexels (free commercial licence, no attribution
 * required) and encoded to 1600-wide WebP at the client's request
 * (2026-08-20). The acoustics, AV and SRA frames were re-picked in the
 * same review and carry a -b suffix: /media/* ships immutable cache
 * headers, so a replaced image must change its name or every cache keeps
 * serving the old frame. Sources, by Pexels photo id:
 *
 *   acoustics                     pexels.com/photo/19658083  (JIUN-JE LIN)
 *   security                      pexels.com/photo/14534706  (Barthy Bonhomme)
 *   sra                           pexels.com/photo/8961008  (Kindel Media)
 *   it-ict                        pexels.com/photo/4373997  (Brett Sayles)
 *   ibms                          pexels.com/photo/13360247  (aboodi vesakaran)
 *   av                            pexels.com/photo/5103610  (Kien Tran)
 *   sustainability-green-building pexels.com/photo/4322027  (Charles Parker)
 *   project-management            pexels.com/photo/4513940  (Sami Aksu)
 */

import type { MediaAsset } from './types'

export const disciplineImages: Record<string, MediaAsset> = {
  'acoustics': {
    src: '/media/discipline-acoustics-b.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAAAwBACdASoUAA0APxFwsFAsJiSisAgBgCIJaACdMoR3ACnHsV/P4rrqQAAA/uvPPTfDVwUsBxUrb/pVsUULDmduRRPPxBad24dkZZiaQAA=',
  },
  'security': {
    src: '/media/discipline-security.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADQAwCdASoUAA0APxFwsFAsJiSisAgBgCIJZwCo9CH6ss3dC8SS3bAA/tjrlSPeyJtHNwaUSYOJz42MQCDb9SjRGptomIMBstwAAA==',
  },
  'sra': {
    src: '/media/discipline-sra-b.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAADwAwCdASoUAA0APxFysFAsJqSisAgBgCIJZACdABnPMfr4AfCbH3gAAP3SdI6qLf18rOuOK7B1+KPBefjQuY/YWCKgiXVujBFLauA/xNC0X3wyh+O1uBoZus9uKqr2hfjBiXJQ9IaWzXEVgAA=',
  },
  'it-ict': {
    src: '/media/discipline-it-ict.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAAAwBACdASoUAA0APxFysFAsJqSisAgBgCIJbACdL1FqAAQl5+odTqUI/d4A/r/H+LlkdvtvDmX9beFj+/VfQHz6wetIji4k5a+D3OW3SJDQU8Iq7n+oAFxo7pYr58SfweKmGeI88Vmbtnti4IUzFJpmk7FPX5GrV8DKuzIXN2bbejJaS/Qg99h1o2AqAAAA',
  },
  'ibms': {
    src: '/media/discipline-ibms.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAwBACdASoUAA0APxFysFCsJqSisAgBgCIJbACdOUAAvV+kNx6ka0lM0wAA/RyT2+AGZuvFANjeEBDnRscP4gbmUHzQfml87DmW9LUdZVTt7iDQkOr33Vu/a0L7dza+l2mxmHX+OWgAAA==',
  },
  'av': {
    src: '/media/discipline-av-b.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAACwAwCdASoUAA0APxFysFAsJqSisAgBgCIJYwCdABiGtXgIHWuCAAD+PZ4H4RPr8/a9A6DPCVXmOL4xZdDJxuk/wF11jNa1IfSvltzvJq0BLj7JTNrIS8sRMAmnsanJN0IcOz6z+zRP4NT3IAA=',
  },
  'sustainability-green-building': {
    src: '/media/discipline-sustainability-green-building.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAABwAwCdASoUAA0APxFysFAsJqSisAgBgCIJYwDCgDJ8cOwBlAAA/uzFHRX1F43rb6+kBAQEoEb1dgbtzo45YzNZLbWnvUxoLpQwdkSBnoXOntDQRcRqwYNs7JThKgAA',
  },
  'project-management': {
    src: '/media/discipline-project-management.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRoQAAABXRUJQVlA4IHgAAABQBACdASoUAA0APxFyslCsJqSisAgBgCIJaACdMoMYAEIVJeG3RGijEmJAAMqQnp7eHa6AxTqoxcNJnkH3c/ypGyv36bzeGeVj3+T6z59DUW6UUo3ti34kVfHFJXkJDpu29KOCjKXSZjHx00RxvM3DKCDwQECAAAA=',
  },
}

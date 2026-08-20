/**
 * Discipline plate imagery for the capabilities lattice.
 *
 * Replaced the API stock set at the client's request (2026-08-20) with
 * higher-resolution photography, downloaded at 4K from Pexels (free
 * commercial licence, no attribution required) and encoded to 1600-wide
 * WebP. Sources, by Pexels photo id:
 *
 *   acoustics                     pexels.com/photo/30835568  (Fotis Michalainas)
 *   security                      pexels.com/photo/14534706  (Barthy Bonhomme)
 *   sra                           pexels.com/photo/11783119  (Sami Abdullah)
 *   it-ict                        pexels.com/photo/4373997  (Brett Sayles)
 *   ibms                          pexels.com/photo/13360247  (aboodi vesakaran)
 *   av                            pexels.com/photo/13348768  (Senne Hoekman)
 *   sustainability-green-building pexels.com/photo/4322027  (Charles Parker)
 *   project-management            pexels.com/photo/4513940  (Sami Aksu)
 */

import type { MediaAsset } from './types'

export const disciplineImages: Record<string, MediaAsset> = {
  'acoustics': {
    src: '/media/discipline-acoustics.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAACwAwCdASoUAA0APxFwsFAsJiSisAgBgCIJaACdACHvZquCIof4AAD+5KwQsJnz6RdH2HRURhBnYG4QqShcrMhGdDlrVpNIp7X1c6dD94I5OJyeOCO5RhJxLbSyBe9UIFslAAAA',
  },
  'security': {
    src: '/media/discipline-security.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADQAwCdASoUAA0APxFwsFAsJiSisAgBgCIJZwCo9CH6ss3dC8SS3bAA/tjrlSPeyJtHNwaUSYOJz42MQCDb9SjRGptomIMBstwAAA==',
  },
  'sra': {
    src: '/media/discipline-sra.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAAAwBACdASoUAA0APxFysFAsJqSisAgBgCIJbAC/WE3J/gGCjSmRCMaCJgAA/uTtrRrEdWin/GoUev9kM1h5uBgL8m+L7M6AHsFfZRax/vxeVtuTQG1TPAmSroKTx1/xNx0kl/sWCpS/+SU+lHNR6on55fCdcc8TC7c4H072nPTKscCgF7yo9bhbIwQAAA==',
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
    src: '/media/discipline-av.webp',
    width: 1600,
    height: 1067,
    lqip: 'data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAAAQBACdASoUAA0APxF0slCsJqSisAgBgCIJaACdMoADSxeUwr3Q0D0K4AD7Fviw3w4Wpt/I/AEjrK8g+QCkIv4s4v6QdjvkdXKtPJEPrREZpkDQUihYdAMbJRn0bubzXBnt/43Jq+HpImA3oTiAH/VAAAA=',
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

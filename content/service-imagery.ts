/**
 * Discipline hero imagery.
 *
 * The API ships a stock photograph for each service. They undercut the
 * positioning badly — a cyan hologram with a finger touching a glowing
 * "ASSESSMENT" dial for SRA, a blurry mall CCTV dome for Security, generic
 * server-room stock for IT/ICT. Meanwhile the practice owns 73 genuine
 * architectural renders.
 *
 * So each discipline leads with a project photograph instead, and the image
 * carries a credit naming the project and its real scope of work — which turns
 * a decorative image into a proof point.
 *
 * Replaced API images, kept for the client's reference:
 *   acoustics                     .../1765342497188-acoustics-hero.jpg
 *   security                      .../1765342531801-security-hero.jpeg
 *   sra                           .../1765342665626-sra-hero.jpg
 *   it-ict                        .../1765342708665-it-hero.jpg
 *   ibms                          .../1765342803059-ab4.jpeg
 *   av                            .../1765342822808-av-hero.jpeg
 *   sustainability-green-building .../1765342865387-slider-9.jpg
 *   project-management            .../1765342969393-project-hero.jpg
 */

export type ServiceImage = {
  /** Slug of the project whose photograph heads this discipline. */
  projectSlug: string
  /**
   * True when that project's `scope_of_work` genuinely records this
   * discipline, so the page may present it as delivered work.
   *
   * False means the image is illustrative only. No project record in the API
   * carries Sustainability or Project Management in its scope — those two
   * disciplines have no tagged delivery history, so nothing on those pages may
   * imply otherwise. The credit still states the project's real scope, so the
   * caption remains true either way.
   */
  verified: boolean
}

export const serviceImagery: Record<string, ServiceImage> = {
  // scope: "Acoustics, Security/SRA, IT, AV"
  acoustics: { projectSlug: 'sabah-al-salem-stadium', verified: true },
  // scope: "Acoustics, Security, IT, AV"
  security: { projectSlug: 'new-palace-of-justice', verified: true },
  // scope: "Security, SRA"
  sra: { projectSlug: 'armani-beach-residences-palm-jumeirah-dubai', verified: true },
  // scope: "IT, AV" — KAFD A07 was suggested but is Acoustics-only, so it is not used here.
  'it-ict': { projectSlug: 'the-avenue-riyadh', verified: true },
  // scope: "Acoustics, Security, IT, AV, IBMS"
  ibms: { projectSlug: 'high-court-amaravati', verified: true },
  // scope: "Security, IT, AV"
  av: { projectSlug: 'king-salman-park-royal-arts-complex-riyadh', verified: true },
  // scope: "Acoustics, Security, ICT, AV, IBMS" — no Sustainability tag anywhere in the API.
  'sustainability-green-building': { projectSlug: 'amaravati-central-park', verified: false },
  // scope: "IT, AV, Security, SRA" — no Project Management tag anywhere in the API.
  'project-management': { projectSlug: 'jewel-of-the-creek-dubai', verified: false },
}

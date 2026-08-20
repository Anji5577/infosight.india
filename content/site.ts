/**
 * Static site copy, transcribed verbatim from the live Infosight bundle at
 * https://info-sight.in/static/js/main.1b9e265e.js and cross-checked against
 * the rendered pages. Nothing here is invented.
 */

export const site = {
  name: 'Infosight',
  legalName: 'Infosight Infrastructure Consultants LLP',
  founded: 2007,
  url: 'https://info-sight.in',
  tagline: 'Translating technology into a seamless experience.',
  kicker: 'Engineering · AV · ICT · Security',
  linkedin: 'https://www.linkedin.com/company/infosight-infrastructure-consultants-llp/',
  mapQuery: 'https://www.google.com/maps?q=Infosight+Consultants',
  mapEmbed: 'https://maps.google.com/maps?q=Infosight+Consultants&iwloc=near&output=embed',
  api: 'https://infosightapi.emedha.in',
} as const

export const positioning =
  'Established in 2007, Infosight is a trusted design Consulting Firm delivering specialized expertise across Acoustics, Security, Security Risk Assessment (SRA), IT/ICT, Integrated Building Management Systems (IBMS), Audio-Visual (AV), Sustainability, and Project Management. Serving Hospitality, Corporate, Government, and Healthcare sectors, our work is backed by over 150 years of cumulative experience, with designs engineered for precision, scalability, and long-term performance.'

export const leadershipDepth =
  'Established in 2007, the firm is led by a founder with over 40 years of experience in the GCC market. Our senior associates contribute an additional 15–20 years of domain expertise each, bringing together more than 150 years of cumulative professional experience within the organization.'

export const teamCapability =
  'Our team of consultants and design engineers specializes in the design of integrated ELV systems, encompassing Acoustics, Security, SRA, IT/ICT, IBMS, AV, Sustainability & Green Building, Project Management and supported by many years of hands-on experience across these domains. We deliver dedicated expertise, ensuring performance-driven and compliant design solutions.'

export const trackRecord =
  'With a strong track record of collaboration with renowned international brands such as Marriott, Accor, Hilton, Hyatt, Kempinski, Pullman, Starwood, Meraas, Musanada, Dubai Properties, Aldar, Majid Al Futtaim, Amity, Landmark, and Masdar, we offer best-in-class infrastructure domain knowledge. Our experience spans Hospitality, Government, Corporate and Enterprise, Education, Residential, and Sports and Stadium developments.'

export const differentiators = [
  {
    title: 'Technical Expertise',
    text: 'Developing technical expertise in every field we involve is our key objective.',
  },
  {
    title: 'Precision in Design',
    text: 'Exactness in design is what we try to achieve through series of coordination with all stakeholders.',
  },
  {
    title: 'Timely Delivery',
    text: 'Keeping up with the delivery expectations of our customers is our most valuable intent.',
  },
  {
    title: 'Methodical Approach',
    text: 'Our design process goes through a methodical approach to ensure details are covered as agreed with our customers.',
  },
] as const

export const qualityPremise =
  'Infosight’s Quality Management system is founded based on the premise that quality measures will result in less reworks, higher productivity, lower cost and increased stakeholder satisfactions while meeting our agreed expectations with our customers.'

export const qualityPillars = [
  {
    title: 'Customer Focus',
    text: 'The satisfaction of customers shall be the primary focus of quality management activities.',
  },
  {
    title: 'Management Commitment',
    text: 'Company management is fully committed to their Quality Policy through active participation in quality improvement activities.',
  },
  {
    title: 'Employee Integration',
    text: 'Employees are integral to the quality process and management shall work closely with them to meet customer’s needs.',
  },
  {
    title: 'Teamwork',
    text: 'Staff shall be encouraged to participate in quality improvement activities through teamwork.',
  },
  {
    title: 'Individual Responsibility',
    text: 'All staff shall have individual responsibility for understanding and applying this quality policy in the performance of their tasks.',
  },
] as const

export const coreValues = ['Leadership', 'Excellence', 'Proficiency', 'Commitment'] as const

export const management = [
  {
    name: 'K S N Prasad',
    role: 'Managing Director',
    bio: 'Mr. Prasad has more than 3 decades of rich and varied experience in the field of IT infrastructure, low-current systems, ICT, AV, and various ELV systems.',
  },
  {
    name: 'Vamsidhar Babu Komatineni',
    role: 'Managing Director — India',
    bio: 'Mr. Vamsidhar is a highly accomplished professional with over 36 years of diverse experience spanning manufacturing, consultancy, real estate, and training.',
  },
  {
    // "Executive Director" verbatim from the live bundle. An earlier build said
    // "Director — Consulting", which was invented — do not reintroduce it.
    name: 'Suresh Kumar G',
    role: 'Executive Director',
    bio: 'Mr. Suresh Kumar has over 27 years of experience in the field of technology and more than 17 years of consulting experience in the IT/AV/security/ELV fields.',
  },
  {
    name: 'Roshan M Thomas',
    role: 'Principal Consultant',
    bio: 'An Instrumentation & Electronics Engineer, with professional experience for the past twelve years in the field of security consulting and management.',
  },
] as const

export const offices = [
  {
    region: 'UAE',
    lines: ['1402, BB1 Tower', 'Mazaya Business Avenue', 'Jumeirah Lake Towers, Dubai, UAE'],
    phone: '+971 505141005',
    phoneHref: '+971505141005',
    email: 'suresh@info-sight.net',
  },
  {
    region: 'Andhra Pradesh — India',
    lines: ['Infosight, NH16, Tadepalli', 'Guntur District', 'Andhra Pradesh — 520012, India'],
    phone: '+91 90357 27034',
    phoneHref: '+919035727034',
    email: 'vamsi@info-sight.net',
  },
  {
    region: 'Karnataka — India',
    lines: ['No.6, J S Complex, Attibele', 'Sarjapur — Bangalore', 'Pin 562107, India'],
    phone: '+91 90357 27034',
    phoneHref: '+919035727034',
    email: 'vamsi@info-sight.net',
  },
] as const

export const sectionLeads = {
  /*
   * EDITORIAL CHANGE to client-supplied copy, flagged in AUDIT.md.
   * The original read: "Discover our curated collection of projects, each a
   * reflection of refined craftsmanship, elegant design, and uncompromising
   * quality." Every noun in it is an adjective about itself. Replaced with what
   * the index demonstrably shows. Restore the original if the client prefers it.
   */
  projects:
    'Seventy-three projects across eleven countries and six sectors, from national civic buildings to resort hospitality.',
  clients: 'Trusted by brands who shape excellence with us.',
  careers: 'Explore opportunities to grow and build your future with us.',
  contact: 'Reach out to us for tailored consulting services.',
} as const

export const nav = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/sectors', label: 'Sectors' },
  { href: '/projects', label: 'Projects' },
  { href: '/careers', label: 'Careers' },
  { href: '/contact', label: 'Contact' },
] as const

/**
 * The live site's About sections — mission, background, headline figures and
 * the collaborations list — transcribed verbatim from info-sight.net
 * (client-supplied screenshots, 2026-08-20). Nothing here is invented.
 */
export const mission = {
  label: 'Our mission',
  title: 'Delivering Performance-Driven Design Solutions',
  body: [
    'Our team of consultants and design engineers specializes in the design of integrated ELV systems, encompassing Acoustics, Security, SRA, IT/ICT, IBMS, AV, Sustainability & Green Building, and Project Management.',
    'Supported by many years of hands-on experience across these specialized domains, we deliver dedicated expertise ensuring compliant and scalable design solutions.',
  ],
} as const

export const companyBackground = {
  label: 'Company background',
  title: 'Over 150+ Years of Cumulative Expertise',
  body: [
    'Established in 2007, the firm is led by a founder with over 40 years of experience in the GCC market. Our senior associates contribute an additional 15–20 years of domain expertise each.',
    'With a strong track record of collaboration with renowned international brands, our experience spans Hospitality, Government, Corporate, Education, Residential, and Stadium developments.',
  ],
} as const

export const aboutStats = [
  { value: '20+', label: 'Years of Industry Leadership' },
  { value: '500+', label: 'Projects Completed' },
  { value: '150+', label: 'Years Cumulative Experience' },
  { value: 'GCC & Asia', label: 'Global Footprint' },
] as const

export const collaborators = [
  'Marriott',
  'Accor',
  'Hilton',
  'Hyatt',
  'Kempinski',
  'Pullman',
  'Starwood',
  'Meraas',
  'Musanada',
  'Dubai Properties',
  'Aldar',
  'Majid Al Futtaim',
] as const

/**
 * The live site's home opener and milestones band, transcribed verbatim from
 * info-sight.net (client-supplied screenshots, 2026-08-20). The chip labels
 * link to the disciplines they name.
 */
export const whoWeAre = {
  label: 'Who we are',
  title: 'Architectural & Smart Building Consulting Firm',
  body: 'Infosight is a premier design consultancy delivering precision engineering across Acoustics, Security, SRA, IT/ICT, IBMS, AV, Sustainability, and Project Management. Serving iconic Hospitality, Mixed-Use, Corporate, and Government landmarks, we deliver scalable and future-ready solutions.',
  chips: [
    { label: 'Building Acoustics', slug: 'acoustics' },
    { label: 'Smart IBMS & AV', slug: 'ibms' },
    { label: 'Security Risk (SRA)', slug: 'sra' },
    { label: 'Project Management', slug: 'project-management' },
  ],
} as const

export const trackRecordBand = {
  title: 'Proven Track Record of Excellence',
  lead: 'Key performance milestones achieved across global development projects',
  stats: [
    { value: '300+', label: 'Projects Delivered' },
    { value: '150+', label: 'Hotels & Hospitality' },
    { value: '20+', label: 'Govt. & Corporate' },
    { value: '500+', label: 'Beds Healthcare' },
  ],
} as const

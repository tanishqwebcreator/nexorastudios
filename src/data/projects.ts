export type ProjectCategory =
  | 'All'
  | 'Websites'
  | 'E-commerce'
  | 'Branding'
  | 'Digital Experiences'
  | 'Custom Applications'
  | '3D & Interactive Projects';

export interface ProjectItem {
  slug: string;
  name: string;
  category: Exclude<ProjectCategory, 'All'>;
  tags: string;
  conceptBadge: string;
  summary: string;
  image: string;
  deliverables: string[];
  outcomeFocus: string;
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Websites',
  'E-commerce',
  'Branding',
  'Digital Experiences',
  'Custom Applications',
  '3D & Interactive Projects',
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'enterprise-web-platform',
    name: 'Modular Corporate Web System',
    category: 'Websites',
    tags: 'Websites · Architecture · Technical SEO',
    conceptBadge: 'Concept Study',
    summary:
      'High-clarity B2B marketing architecture structured around clean content hierarchy, rapid navigation, and measurable lead capture.',
    image: '/src/assets/images/work_concept_web_1796563231132.jpg',
    deliverables: [
      'Multi-page site architecture & component-driven design system',
      'Clean responsive layout engineering across desktop, tablet, and mobile',
      'Structured metadata, accessible navigation, and inquiry workflow integration',
    ],
    outcomeFocus:
      'Built to demonstrate crisp editorial hierarchy and clear business positioning for growth-stage companies.',
  },
  {
    slug: 'direct-to-consumer-storefront',
    name: 'Minimalist Commerce Flagship',
    category: 'E-commerce',
    tags: 'E-commerce · UI/UX · Checkout Flow',
    conceptBadge: 'Concept Study',
    summary:
      'Tactile online retail concept pairing editorial product storytelling with streamlined variant selection and mobile checkout ergonomics.',
    image: '/src/assets/images/work_concept_ecommerce_1796563229741.jpg',
    deliverables: [
      'Product catalog architecture with rapid category & attribute filtering',
      'Slide-over cart drawer and frictionless multi-step checkout UX',
      'Responsive product detail pages optimized for mobile conversion clarity',
    ],
    outcomeFocus:
      'Engineered to reduce checkout friction and elevate product perceived quality on any screen size.',
  },
  {
    slug: 'geometric-brand-system',
    name: 'Architectural Identity System',
    category: 'Branding',
    tags: 'Branding · Typography · Design Tokens',
    conceptBadge: 'Concept Study',
    summary:
      'Cohesive visual identity blueprint combining precision monogram construction, dark-mode color calibration, and expressive typography.',
    image: '/src/assets/svg/work_concept_branding.svg',
    deliverables: [
      'Vector monogram geometry, primary wordmark, and scalable emblem system',
      'Accessible contrast palette calibrated for dark obsidian and light surfaces',
      'Digital brand guidelines and reusable social/web component templates',
    ],
    outcomeFocus:
      'Establishes unmistakable visual consistency across web platforms, pitch decks, and product interfaces.',
  },
  {
    slug: 'editorial-digital-experience',
    name: 'Kinetics & Motion Experience',
    category: 'Digital Experiences',
    tags: 'Digital Experiences · Scroll Narrative · Motion UI',
    conceptBadge: 'Concept Study',
    summary:
      'Interactive campaign showcase combining smooth scroll storytelling, micro-interactions, and responsive typographic pacing.',
    image: '/src/assets/svg/work_concept_design.svg',
    deliverables: [
      'Narrative landing page architecture with intentional focal hierarchy',
      'GPU-friendly reveal choreography with full reduced-motion fallbacks',
      'Interactive brief & discovery flow tailored for high-intent visitors',
    ],
    outcomeFocus:
      'Demonstrates how purposeful motion enhances comprehension without sacrificing usability or speed.',
  },
  {
    slug: 'operations-application-suite',
    name: 'Operational Workflow Console',
    category: 'Custom Applications',
    tags: 'Custom Applications · Dashboard UI · Full-Stack',
    conceptBadge: 'Concept Study',
    summary:
      'Bespoke internal and client-facing workspace concept streamlining project tracking, approvals, and live operational visibility.',
    image: '/src/assets/images/work_concept_apps_1796563232087.jpg',
    deliverables: [
      'Role-aware portal layout, clean data tables, and status state workflows',
      'Validated multi-field forms and modular API communication layer',
      'Maintainable React & TypeScript architecture structured for team scale',
    ],
    outcomeFocus:
      'Designed to replace fragmented spreadsheets with a clear, reliable application tailored to real workflows.',
  },
  {
    slug: 'interactive-3d-viewport',
    name: 'Real-Time 3D Product Stage',
    category: '3D & Interactive Projects',
    tags: '3D & Interactive Projects · WebGL · Shaders',
    conceptBadge: 'Concept Study',
    summary:
      'Interactive WebGL and shader exploration allowing visitors to inspect geometric lighting, optics, and material surfaces smoothly.',
    image: '/src/assets/images/work_concept_3d_1796563231980.jpg',
    deliverables: [
      'Real-time GLSL shader canvas and pointer-reactive optics lens',
      'Progressive image fallback when hardware acceleration is unavailable',
      'Synchronized editorial captions alongside spatial 3D controls',
    ],
    outcomeFocus:
      'Showcases flagship interactive storytelling for hardware, design-led brands, and innovative digital products.',
  },
];

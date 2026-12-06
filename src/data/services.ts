export interface ServiceItem {
  id: ServiceId;
  num: string;
  category: string;
  categoryClass?: string;
  name: string;
  subtitle?: string;
  description: string;
  price: number | null;
  priceLabel: string;
  terms: string;
  svgUrl: string;
  isWideVisual?: boolean;
  scopePoints: string[];
}

export type ServiceId =
  | 'web'
  | 'design'
  | 'ecommerce'
  | 'apps'
  | 'branding'
  | '3d';

export const SERVICES: ServiceItem[] = [
  {
    id: 'web',
    num: '01',
    category: 'Build',
    name: 'Web Development',
    subtitle: 'Custom Websites & Digital Platforms',
    description:
      'Custom responsive websites engineered for speed, semantic clarity, search visibility, and effortless team management.',
    price: null,
    priceLabel: 'Custom Pricing',
    terms: 'Request a Quote   ·   Tailored Scope',
    svgUrl: '/src/assets/svg/nexora-svc-web.svg',
    scopePoints: [
      'Information architecture, responsive layouts, and clean semantic markup',
      'Performance optimization, structured SEO metadata, and analytics readiness',
      'Deployment pipeline setup, quality assurance, and team handover training',
    ],
  },
  {
    id: 'design',
    num: '02',
    category: 'Craft',
    name: 'Digital Design',
    subtitle: 'UI/UX Systems & Interfaces',
    description:
      'High-clarity interfaces, design systems, and conversion-aware user journeys built around real customer behavior.',
    price: null,
    priceLabel: 'Request a Quote',
    terms: 'Custom Pricing   ·   Milestone Driven',
    svgUrl: '/src/assets/svg/nexora-svc-design.svg',
    scopePoints: [
      'UX flows, wireframing, and high-fidelity responsive interface design',
      'Tokenized color, typography, and component systems for brand consistency',
      'Interactive Figma prototypes ready for seamless engineering implementation',
    ],
  },
  {
    id: 'ecommerce',
    num: '03',
    category: 'Sell',
    categoryClass: 'is-build',
    name: 'E-commerce Solutions',
    subtitle: 'Online Stores & Checkout Flows',
    description:
      'Conversion-focused online storefronts designed to showcase products clearly, simplify checkout, and support scalable catalogs.',
    price: null,
    priceLabel: 'Custom Pricing',
    terms: 'Request a Quote   ·   End-to-End Storefront',
    svgUrl: '/src/assets/svg/nexora-svc-ecommerce.svg',
    scopePoints: [
      'Structured product catalogs, smart filtering, and persuasive merchandising pages',
      'Friction-free cart and checkout journeys built cleanly for mobile buyers',
      'Payment gateway, inventory, and order notification workflow integration',
    ],
  },
  {
    id: 'apps',
    num: '04',
    category: 'Engineer',
    categoryClass: 'is-build',
    name: 'Custom Applications',
    subtitle: 'Web Apps, Portals & Tools',
    description:
      'Bespoke web applications, client portals, and internal operational tools tailored precisely to how your business operates.',
    price: null,
    priceLabel: 'Request a Quote',
    terms: 'Custom Pricing   ·   Full-Stack Execution',
    svgUrl: '/src/assets/svg/nexora-svc-apps.svg',
    scopePoints: [
      'Role-based dashboards, operational workflows, and structured backend APIs',
      'Secure data persistence, form validation, and automated integrations',
      'Maintainable TypeScript codebase engineered for future feature growth',
    ],
  },
  {
    id: 'branding',
    num: '05',
    category: 'Identity',
    categoryClass: 'is-run',
    name: 'Branding & Identity',
    subtitle: 'Visual Identity & Guidelines',
    description:
      'Distinctive brand marks, typography, color systems, and digital guidelines that position your company with authority.',
    price: null,
    priceLabel: 'Custom Pricing',
    terms: 'Request a Quote   ·   Brand Foundation',
    svgUrl: '/src/assets/svg/nexora-svc-branding.svg',
    scopePoints: [
      'Visual positioning, primary logotype, and responsive monogram system',
      'Curated typography pairings, dark/light palette architecture, and asset kit',
      'Comprehensive brand guidelines for web, product, and marketing teams',
    ],
  },
  {
    id: '3d',
    num: '06',
    category: 'Experience',
    categoryClass: 'is-run',
    name: '3D & Interactive Experiences',
    subtitle: 'WebGL, Shaders & Motion',
    description:
      'Bespoke WebGL scenes, interactive product showcases, and GPU-accelerated motion experiences that differentiate flagship brands.',
    price: null,
    priceLabel: 'Custom Pricing',
    terms: 'Request a Quote   ·   Interactive Tech',
    svgUrl: '/src/assets/svg/nexora-svc-3d.svg',
    isWideVisual: true,
    scopePoints: [
      'Custom GLSL shaders, interactive hero visuals, and real-time 3D viewports',
      'Reduced-motion fallbacks and graceful progressive enhancement',
      'Purposeful scroll choreography synchronized seamlessly with content',
    ],
  },
];

export interface CapabilityTile {
  id: string;
  label: string;
  category: string;
}

export interface ProcessStep {
  key: 'discover' | 'design' | 'develop' | 'launch';
  num: string;
  title: string;
  description: string;
  svgUrl: string;
  alt: string;
}

export interface QualityPillar {
  id: string;
  title: string;
  description: string;
}

export interface SocialLinkSlot {
  id: 'instagram' | 'linkedin' | 'behance' | 'dribbble';
  label: string;
  href: string | null;
}

export const COMPANY_INFO = {
  name: 'NEXORA STUDIOS',
  shortName: 'Nexora Studios',
  tagline: 'DESIGN. DEVELOP. GROW.',
  websiteUrl: 'https://nexorastudios.ai.studio',
  websiteDisplay: 'nexorastudios.ai.studio',
  address: 'B-51, OM Enclave Part 1, Sector 91, Faridabad, Haryana, India.',
  shortAddress: 'Faridabad, Haryana, India',
  description:
    'Nexora Studios is a digital creative and technology studio helping businesses establish, build, and grow through modern websites, digital experiences, e-commerce solutions, custom applications, branding, and interactive 3D experiences.',
};

export const ASSETS = {
  logo: '/src/assets/svg/nexora-logo.svg',
  arrowWhite: '/src/assets/svg/6af47f8520b836dfebfa92f3_icon-arrow-white.svg',
  arrowDark: '/src/assets/svg/6af47f85602df3af968fc5bb_icon-arrow-dark.svg',
  arrowWhite20: '/src/assets/svg/6af48ae2f78105971e4a03e7_icon-arrow-white-20.svg',
  playIcon: '/src/assets/svg/6af47f857b5e385c47411045_icon-play.svg',
  plusIcon: '/src/assets/svg/6af4e888e95c96cee8cdb034_home-icon-plus.svg',
  arrowLeft: '/src/assets/svg/6af4e88827313a861ddc6130_home-icon-arrow-left.svg',
  arrowRightDark: '/src/assets/svg/6af4e8887974bf059852210e_home-icon-arrow-right-dark.svg',
  heroBustWebgl: '/src/assets/images/hero_nexora_sculpture_1796563228948.jpg',
  heroBustFallback: '/src/assets/images/hero_nexora_sculpture_1796563228948.jpg',
  aboutStudioVisual: '/src/assets/images/about_nexora_studio_1796563229357.jpg',
  showreelVideoUrl: null as string | null,
};

export const CAPABILITIES_SHOWCASE: CapabilityTile[] = [
  { id: 'websites', label: 'Business Websites', category: 'Web' },
  { id: 'webapps', label: 'Custom Web Apps', category: 'Engineering' },
  { id: 'ecommerce', label: 'E-commerce Stores', category: 'Commerce' },
  { id: 'branding', label: 'Brand Identity', category: 'Identity' },
  { id: 'experiences', label: 'Digital Experiences', category: 'Motion' },
  { id: 'webgl3d', label: '3D & WebGL', category: 'Interactive' },
  { id: 'responsive', label: 'Mobile-First UI', category: 'Responsive' },
  { id: 'conversion', label: 'Conversion UX', category: 'Growth' },
  { id: 'systems', label: 'Design Systems', category: 'Architecture' },
  { id: 'seo', label: 'Search Foundations', category: 'Discovery' },
  { id: 'portals', label: 'Client Portals', category: 'Workflow' },
  { id: 'support', label: 'Long-Term Care', category: 'Reliability' },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    key: 'discover',
    num: '01',
    title: 'Discover',
    description:
      'We align on your business model, audience expectations, competitive landscape, and clear project objectives.',
    svgUrl: '/src/assets/svg/nexora-proc-discover.svg',
    alt: 'Discovery session checklist showing market research, goals, and project roadmap.',
  },
  {
    key: 'design',
    num: '02',
    title: 'Design',
    description:
      'We craft interface systems, visual direction, and responsive layouts refined cleanly before writing production code.',
    svgUrl: '/src/assets/svg/nexora-proc-design.svg',
    alt: 'Interface prototyping workspace with design tokens and responsive views.',
  },
  {
    key: 'develop',
    num: '03',
    title: 'Develop',
    description:
      'We engineer clean, modular frontend and backend components with rigorous cross-device testing and SEO semantics.',
    svgUrl: '/src/assets/svg/nexora-proc-develop.svg',
    alt: 'Software engineering architecture diagram linking UI, APIs, and data modules.',
  },
  {
    key: 'launch',
    num: '04',
    title: 'Launch & Grow',
    description:
      'We deploy smoothly, hand over documentation, and stay available to iterate as your business scales.',
    svgUrl: '/src/assets/svg/nexora-proc-launch.svg',
    alt: 'Live deployment view showing steady technical foundation and continuous support.',
  },
];

export const QUALITY_PILLARS: QualityPillar[] = [
  {
    id: 'responsive',
    title: 'Responsive-first design',
    description: 'Layouts tested carefully across desktop monitors, tablets, and mobile viewports.',
  },
  {
    id: 'performance',
    title: 'Performance-conscious engineering',
    description: 'Lightweight asset loading and hardware-aware animations that respect device limits.',
  },
  {
    id: 'seo',
    title: 'Search-friendly structure',
    description: 'Clean HTML heading hierarchy, crawlable metadata, OpenGraph tags, and XML sitemap.',
  },
  {
    id: 'accessibility',
    title: 'Accessible interfaces',
    description: 'Keyboard focus rings, clear contrast ratios, ARIA labels, and reduced-motion fallbacks.',
  },
  {
    id: 'media',
    title: 'Optimized visuals & SVGs',
    description: 'Crisp resolution-independent vectors paired with purposeful photographic compression.',
  },
  {
    id: 'interactions',
    title: 'Clean interactions',
    description: 'Intentional micro-interactions and smooth transitions that guide without getting in the way.',
  },
  {
    id: 'compatibility',
    title: 'Cross-device reliability',
    description: 'Graceful WebGL fallbacks and standard browser support across Safari, Chrome, and Firefox.',
  },
  {
    id: 'maintainable',
    title: 'Maintainable architecture',
    description: 'Modular TypeScript components and clean styling ready for future team expansion.',
  },
];

export const SOCIAL_LINKS: SocialLinkSlot[] = [
  { id: 'instagram', label: 'Instagram', href: null },
  { id: 'linkedin', label: 'LinkedIn', href: null },
  { id: 'behance', label: 'Behance', href: null },
  { id: 'dribbble', label: 'Dribbble', href: null },
];

export interface NavLinkItem {
  label: string;
  href: string;
}

export const HEADER_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const HEADER_CTA = {
  label: 'Start a Project',
  href: '#contact',
};

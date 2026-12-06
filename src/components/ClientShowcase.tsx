import { useEffect, useRef } from 'react';
import {
  Box,
  Code2,
  Compass,
  Globe,
  Layers,
  LayoutDashboard,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { CAPABILITIES_SHOWCASE } from '../data/siteConfig.ts';

const CAPABILITY_ICONS: Record<string, LucideIcon> = {
  websites: Globe,
  webapps: Code2,
  ecommerce: ShoppingBag,
  branding: Compass,
  experiences: Sparkles,
  webgl3d: Box,
  responsive: Smartphone,
  conversion: TrendingUp,
  systems: Layers,
  seo: Search,
  portals: LayoutDashboard,
  support: ShieldCheck,
};

export function ClientShowcase() {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cells = Array.from(grid.querySelectorAll<HTMLElement>('.home-logos_cell'));
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!cells.length || reduced) {
      cells.forEach((c) => c.classList.add('is-in'));
      return;
    }

    const timeouts: number[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        cells.forEach((cell, idx) => {
          const id = window.setTimeout(() => {
            cell.classList.add('is-in');
          }, 60 + 50 * idx);
          timeouts.push(id);
        });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(grid);

    return () => {
      io.disconnect();
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <section aria-label="Studio Capabilities" className="home-logos_component">
      <div className="home-container">
        <div className="home-logos_header">
          <p className="home-logos_label">Trusted by Businesses. Built for Growth.</p>
          <p className="home-logos_caption">
            End-to-end digital craftsmanship for startups, growing brands, and modern enterprises.
          </p>
        </div>
        <div className="home-logos_list">
          <div ref={gridRef} role="list" className="home-logos_grid">
            {CAPABILITIES_SHOWCASE.map((item) => {
              const IconComponent = CAPABILITY_ICONS[item.id] ?? Layers;
              return (
                <div key={item.id} role="listitem" className="home-logos_cell nx-cap-cell">
                  <div className="home-logos_mark" aria-hidden="true" />
                  <div className="nx-cap-tile">
                    <div className="nx-cap-top">
                      <span className="nx-cap-icon-wrap" aria-hidden="true">
                        <IconComponent className="nx-cap-icon" />
                      </span>
                      <span className="nx-cap-cat">{item.category}</span>
                    </div>
                    <span className="nx-cap-label">{item.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

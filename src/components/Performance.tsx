import {
  Accessibility,
  Code2,
  Image as ImageIcon,
  Layers,
  Search,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { QUALITY_PILLARS } from '../data/siteConfig.ts';

const PILLAR_ICONS = {
  responsive: Smartphone,
  performance: Zap,
  seo: Search,
  accessibility: Accessibility,
  media: ImageIcon,
  interactions: Sparkles,
  compatibility: Layers,
  maintainable: Code2,
} as const;

export function Performance() {
  return (
    <div id="performance" className="nx-perf-wrap">
      <div className="nx-perf-head">
        <h3 className="nx-perf-title">
          Built to Look Good.
          <br />
          <span className="nx-perf-title-em">Engineered to Perform.</span>
        </h3>
        <p className="nx-perf-lead">
          Every website and application we build follows clean technical standards across devices,
          browsers, and accessibility guidelines.
        </p>
      </div>

      <div className="nx-perf-grid">
        {QUALITY_PILLARS.map((pillar) => {
          const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? Code2;
          return (
            <article key={pillar.id} className="nx-perf-card">
              <div className="nx-perf-card-inner">
                <Icon className="nx-perf-icon" aria-hidden="true" strokeWidth={1.75} />
                <h4 className="nx-perf-name">{pillar.title}</h4>
                <p className="nx-perf-desc">{pillar.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

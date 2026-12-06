import { ASSETS } from '../data/siteConfig.ts';

interface FinalCTAProps {
  onNavigate: (target: string) => void;
}

export function FinalCTA({ onNavigate }: FinalCTAProps) {
  return (
    <section aria-labelledby="nx-final-heading" className="nx-final-cta">
      <div className="nx-final-box">
        <div className="nx-final-inner">
          <div className="text-xs uppercase tracking-[0.14em] text-[#ffb27a] font-semibold">
            DESIGN. DEVELOP. GROW.
          </div>
          <h2 id="nx-final-heading" className="nx-final-title">
            Have an Idea? Let’s Make It Real.
          </h2>
          <p className="nx-final-sub">
            Whether you are launching something new or leveling up an existing brand, let’s design
            and engineer a digital experience built to grow.
          </p>
          <div className="nx-final-actions">
            <button
              type="button"
              onClick={() => onNavigate('#contact')}
              className="home-button is-gradient w-inline-block border-0"
            >
              <div className="home-button_text">Start a Project</div>
              <div className="home-button_line" />
              <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#work')}
              className="home-button is-light w-inline-block border-0"
            >
              <div className="home-button_text">Explore Our Work</div>
              <div className="home-button_line is-dark" />
              <img src={ASSETS.arrowDark} loading="lazy" alt="" className="home-button_icon" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

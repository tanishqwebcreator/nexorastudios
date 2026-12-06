import { useEffect, useRef } from 'react';
import { ASSETS, COMPANY_INFO } from '../data/siteConfig.ts';
import { setupPushCards, setupReveal } from '../hooks/useGSAPAnimations.ts';

export function About() {
  const secRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    const cleanupReveal = setupReveal([
      sec.querySelector<HTMLElement>('.nx-about-copy'),
      sec.querySelector<HTMLElement>('.nx-about-frame'),
    ]);

    const frame = sec.querySelector<HTMLElement>('.nx-about-frame');
    const cleanupPush = frame ? setupPushCards(sec, [frame], '.nx-about-media', 0.14) : () => {};

    return () => {
      cleanupReveal();
      cleanupPush();
    };
  }, []);

  return (
    <section ref={secRef} id="about" className="nx-about-sec">
      <div className="nx-about-grid">
        <div className="nx-about-copy">
          <p className="nx-about-kicker">About {COMPANY_INFO.shortName}</p>
          <h2 className="nx-about-title">
            A Creative Studio for
            <span className="nx-about-title-em">Digital Ambition.</span>
          </h2>
          <p className="nx-about-tagline">
            DESIGN WITH PURPOSE. DEVELOP WITH PRECISION. GROW WITH CONFIDENCE.
          </p>
          <p className="nx-about-body">{COMPANY_INFO.description}</p>
          <p className="nx-about-body">
            From our studio in {COMPANY_INFO.shortAddress}, we partner with startups, growing
            businesses, and established brands ready to modernize how customers experience them
            online.
          </p>

          <div className="nx-about-pillars">
            <div className="nx-about-pillar">
              <h3 className="nx-about-pillar-title">Design</h3>
              <p className="nx-about-pillar-text">
                Clear brand systems and modern interfaces shaped around real users.
              </p>
            </div>
            <div className="nx-about-pillar">
              <h3 className="nx-about-pillar-title">Develop</h3>
              <p className="nx-about-pillar-text">
                Clean frontend and full-stack engineering built for lasting speed.
              </p>
            </div>
            <div className="nx-about-pillar">
              <h3 className="nx-about-pillar-title">Grow</h3>
              <p className="nx-about-pillar-text">
                Conversion-ready journeys and technical foundations built to scale.
              </p>
            </div>
          </div>
        </div>

        <div className="nx-about-frame">
          <div className="nx-about-media">
            <img
              src={ASSETS.aboutStudioVisual}
              loading="lazy"
              alt="Nexora Studios creative workstation displaying modern architecture and digital design work."
              className="nx-about-img"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

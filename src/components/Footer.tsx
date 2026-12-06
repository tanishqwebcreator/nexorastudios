import { useEffect, useRef } from 'react';
import { HEADER_NAV_LINKS } from '../data/navigation.ts';
import { SERVICES, type ServiceItem } from '../data/services.ts';
import { ASSETS, COMPANY_INFO, SOCIAL_LINKS } from '../data/siteConfig.ts';
import { setupReveal } from '../hooks/useGSAPAnimations.ts';

interface FooterProps {
  onNavigate: (target: string) => void;
  onInspectService: (service: ServiceItem) => void;
  onOpenAllProjects: () => void;
  onOpenLegal: () => void;
}

export function Footer({
  onNavigate,
  onInspectService,
  onOpenAllProjects,
  onOpenLegal,
}: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const markRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const mark = markRef.current;
    if (!footer) return;

    const cleanupReveal = setupReveal(
      Array.from(footer.querySelectorAll<HTMLElement>('.home-footer_intro, .home-footer_col')),
    );

    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!mark || !fine || reduced) return cleanupReveal;

    let curX = 0;
    let curY = 0;
    let targetX = 0;
    let targetY = 0;
    let alpha = 0;
    let hovered = false;
    let active = false;
    let inView = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = mark.getBoundingClientRect();
      targetX = e.clientX - r.left;
      targetY = e.clientY - r.top;
      const inside = targetX >= 0 && targetY >= 0 && targetX <= r.width && targetY <= r.height;
      if (inside && !active) {
        curX = targetX;
        curY = targetY;
      }
      hovered = inside;
    };
    const onLeave = () => {
      hovered = false;
    };

    footer.addEventListener('pointermove', onMove, { passive: true });
    footer.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? false;
      if (!inView) hovered = false;
    });
    io.observe(footer);

    const tick = () => {
      if (inView || active) {
        alpha += 0.08 * ((hovered ? 1 : 0) - alpha);
        curX += 0.16 * (targetX - curX);
        curY += 0.16 * (targetY - curY);
        if (!hovered && alpha < 0.003) {
          if (active) {
            active = false;
            mark.style.setProperty('--fa', '0');
          }
        } else {
          active = true;
          mark.style.setProperty('--fx', `${curX.toFixed(1)}px`);
          mark.style.setProperty('--fy', `${curY.toFixed(1)}px`);
          mark.style.setProperty('--fa', alpha.toFixed(3));
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      footer.removeEventListener('pointermove', onMove);
      footer.removeEventListener('pointerleave', onLeave);
      cleanupReveal();
    };
  }, []);

  const handleAnchor = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <footer ref={footerRef} className="home-footer_component">
      <div className="home-footer_top">
        <div className="home-footer_intro">
          <h2 className="home-footer_title">
            {COMPANY_INFO.name}
            <span className="home-footer_title-em">{COMPANY_INFO.tagline}</span>
          </h2>
          <p className="home-footer_text">{COMPANY_INFO.address}</p>
          <p className="home-footer_text mt-2">
            <a
              href={COMPANY_INFO.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="home-footer_website-link"
            >
              {COMPANY_INFO.websiteUrl}
            </a>
          </p>
          <div className="home-footer_cta">
            <a
              href="#contact"
              onClick={(e) => handleAnchor(e, '#contact')}
              className="home-button is-gradient w-inline-block"
            >
              <div className="home-button_text">Start a Project</div>
              <div className="home-button_line" />
              <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
            </a>
          </div>
        </div>

        <div className="home-footer_nav">
          <div className="home-footer_col">
            <p className="home-footer_label">Navigation</p>
            <div className="home-footer_links">
              {HEADER_NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className="home-footer_link"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={onOpenAllProjects}
                className="home-footer_link bg-transparent border-0 p-0 text-left cursor-pointer"
              >
                Concept Studies
              </button>
            </div>
          </div>

          <div className="home-footer_col">
            <p className="home-footer_label">Services</p>
            <div className="home-footer_links">
              {SERVICES.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onInspectService(svc)}
                  className="home-footer_link bg-transparent border-0 p-0 text-left cursor-pointer"
                >
                  {svc.name}
                </button>
              ))}
            </div>
          </div>

          <div className="home-footer_col">
            <p className="home-footer_label">Connect</p>
            <div className="home-footer_links">
              {SOCIAL_LINKS.map((soc) =>
                soc.href ? (
                  <a
                    key={soc.id}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-footer_link"
                  >
                    {soc.label}
                  </a>
                ) : (
                  <span
                    key={soc.id}
                    className="nx-social-soon"
                    title="Official profile link coming soon"
                  >
                    {soc.label} <span className="nx-social-badge">(Soon)</span>
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      <div ref={markRef} aria-hidden="true" className="home-footer_mark">
        <img src={ASSETS.logo} loading="lazy" alt="" className="home-footer_mark-img" />
        <div className="home-footer_mark-hi" />
      </div>

      <div className="home-footer_bottom">
        <p className="home-footer_legal">© 2026 Nexora Studios. All rights reserved.</p>
        <div className="home-footer_bottom-links">
          <button
            type="button"
            onClick={onOpenLegal}
            className="home-footer_small-link bg-transparent border-0 p-0 cursor-pointer"
          >
            Privacy &amp; Legal
          </button>
          <a
            href="#home"
            onClick={(e) => handleAnchor(e, '#home')}
            className="home-footer_small-link w-inline-block"
          >
            Back to Top
            <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-footer_top-icon" />
          </a>
        </div>
      </div>
    </footer>
  );
}

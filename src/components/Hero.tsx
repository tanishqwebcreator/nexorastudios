import { useEffect, useRef, useState } from 'react';
import { ASSETS, CAPABILITIES_SHOWCASE, COMPANY_INFO } from '../data/siteConfig.ts';
import { BustHero, HEROCONF, isSoftwareWebGL } from '../utils/bustHero.ts';

interface HeroProps {
  onNavigate: (target: string) => void;
}

export function Hero({ onNavigate }: HeroProps) {
  const secRef = useRef<HTMLElement | null>(null);
  const renderRef = useRef<HTMLImageElement | null>(null);
  const [noGl, setNoGl] = useState(false);
  const [showreelOpen, setShowreelOpen] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!reduced) {
      html.classList.add('hero-wait');
    }

    const triggerIntro = () => {
      if (html.classList.contains('hero-wait') && !html.classList.contains('hero-in')) {
        html.classList.add('hero-in');
        window.setTimeout(() => {
          html.classList.remove('hero-wait', 'hero-in');
        }, 2700);
      }
    };

    const sec = secRef.current;
    if (!sec) {
      triggerIntro();
      return;
    }

    if (isSoftwareWebGL()) {
      setNoGl(true);
      requestAnimationFrame(triggerIntro);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'home-hero_gl';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:absolute;left:0;top:0;width:100%;height:100%;display:block;z-index:1';
    const renderImg = renderRef.current;
    sec.insertBefore(canvas, renderImg ? renderImg.nextSibling : sec.firstChild);

    let heroInstance: BustHero | null = null;
    let rafId = 0;
    let resizeTimer = 0;
    let isVisible = true;
    let disposed = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      if (disposed) return;
      setNoGl(true);
      canvas.remove();
      triggerIntro();
    };
    img.onload = () => {
      if (disposed) return;
      const startWebGL = () => {
        if (disposed) return;
        try {
          heroInstance = new BustHero(sec, canvas, img, HEROCONF, reduced);
        } catch {
          heroInstance = null;
        }
        if (!heroInstance || !heroInstance.gl) {
          setNoGl(true);
          canvas.remove();
          triggerIntro();
          return;
        }
        (window as unknown as { NexoraHero?: BustHero }).NexoraHero = heroInstance;
        requestAnimationFrame(triggerIntro);

        const tick = () => {
          if (disposed) return;
          if (isVisible && heroInstance?.gl) {
            heroInstance.frame();
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startWebGL, startWebGL);
      } else {
        startWebGL();
      }
    };
    img.src = ASSETS.heroBustWebgl;

    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(sec);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (heroInstance?.gl) heroInstance.build();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      io.disconnect();
      heroInstance?.destroy();
      delete (window as unknown as { NexoraHero?: BustHero }).NexoraHero;
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('sr-on', showreelOpen);
    if (!showreelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowreelOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showreelOpen]);

  return (
    <>
      <section ref={secRef} id="home" className={`home-hero_component${noGl ? ' is-nogl' : ''}`}>
        <img
          ref={renderRef}
          src={ASSETS.heroBustFallback}
          alt="Geometric architectural sculpture sculpted in light and dark prism planes for Nexora Studios."
          className="home-hero_render"
        />

        <div className="home-hero_content">
          <div className="home-hero_head">
            <p className="home-hero_kicker">Independent Digital Creative Studio</p>
            <h1 className="home-hero_title">
              We turn ideas into digital experiences.
              <span className="home-hero_title-em">Designed with purpose. Built for growth.</span>
            </h1>
          </div>
          <p className="home-hero_text">
            {COMPANY_INFO.shortName} builds modern websites, interactive digital experiences,
            e-commerce platforms, custom applications, visual identities, and 3D interfaces that help
            ambitious companies stand out and grow.
          </p>
          <div className="home-hero_buttons">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#contact');
              }}
              className="home-button is-gradient w-inline-block"
            >
              <div className="home-button_text">Start a Project</div>
              <div className="home-button_line" />
              <img src={ASSETS.arrowWhite} alt="" className="home-button_icon" />
            </a>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#work');
              }}
              className="home-button is-light w-inline-block"
            >
              <div className="home-button_text">Explore Our Work</div>
              <div className="home-button_line is-dark" />
              <img src={ASSETS.arrowDark} alt="" className="home-button_icon" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowreelOpen(true)}
          className="home-hero_showreel w-inline-block bg-transparent border-0 p-0 cursor-pointer text-left"
          aria-label="Discover Our Showreel"
        >
          <div className="home-hero_showreel-text">Discover Our Showreel</div>
          <div className="home-hero_play">
            <img src={ASSETS.playIcon} alt="" className="home-hero_play-icon" />
          </div>
        </button>
      </section>

      <div
        className={`sr-modal${showreelOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Nexora Studios Interactive Capabilities Showcase"
        aria-hidden={!showreelOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setShowreelOpen(false);
        }}
      >
        <div className="sr-modal-inner">
          <div className="sr-frame">
            {showreelOpen &&
              (ASSETS.showreelVideoUrl ? (
                <iframe
                  src={ASSETS.showreelVideoUrl}
                  title="Nexora Studios Showreel"
                  allow="autoplay; fullscreen; picture-in-picture"
                />
              ) : (
                <div className="w-full h-full flex flex-col justify-between p-6 sm:p-12 bg-[radial-gradient(circle_at_80%_20%,rgba(255,106,26,0.22),transparent_48%),linear-gradient(145deg,#141319_0%,#0b0a0d_100%)] text-[#f3f1ee] overflow-y-auto">
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <div className="text-xs uppercase tracking-[0.16em] text-[#ffb27a] font-semibold">
                        {COMPANY_INFO.name} · {COMPANY_INFO.tagline}
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-medium tracking-[-0.02em] mt-1">
                        Interactive Studio Capability Reel
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
                    {CAPABILITIES_SHOWCASE.slice(0, 8).map((cap) => (
                      <div
                        key={cap.id}
                        className="p-4 rounded-xl border border-white/10 bg-white/[0.03] flex flex-col gap-1"
                      >
                        <span className="text-[11px] uppercase tracking-[0.12em] text-[#ff6a1a] font-semibold">
                          {cap.category}
                        </span>
                        <span className="text-sm sm:text-base font-medium text-[#f3f1ee]">
                          {cap.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                    <p className="text-sm text-[#9a9896] max-w-xl m-0">
                      Every engagement blends custom visual direction, clean responsive engineering,
                      and interactive execution tailored to your business roadmap.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowreelOpen(false);
                        onNavigate('#contact');
                      }}
                      className="home-button is-gradient w-inline-block border-0"
                    >
                      <div className="home-button_text">Request Live Walkthrough</div>
                      <div className="home-button_line" />
                      <img src={ASSETS.arrowWhite} alt="" className="home-button_icon" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
        <button
          type="button"
          className="sr-close"
          aria-label="Close showreel preview"
          onClick={() => setShowreelOpen(false)}
        />
      </div>
    </>
  );
}

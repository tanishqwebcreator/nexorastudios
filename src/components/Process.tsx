import { useEffect, useRef } from 'react';
import { PROCESS_STEPS, type ProcessStep } from '../data/siteConfig.ts';
import { mountProcessAnimation } from '../utils/askIllu.ts';
import { setupPushCards, setupReveal } from '../hooks/useGSAPAnimations.ts';
import { Performance } from './Performance.tsx';

export function Process() {
  const secRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const cards = Array.from(sec.querySelectorAll<HTMLElement>('.home-method_card'));

    const cleanupReveal = setupReveal([
      sec.querySelector<HTMLElement>('.home-method_title'),
      sec.querySelector<HTMLElement>('.home-method_lead'),
      ...cards,
      sec.querySelector<HTMLElement>('.nx-perf-wrap'),
    ]);
    const cleanupPush = setupPushCards(sec, cards, '.home-method_card-inner', 0.15);

    const stepCleanups: Array<() => void> = [];
    const observers: IntersectionObserver[] = [];

    cards.forEach((card) => {
      const stepKey = card.getAttribute('data-step') as ProcessStep['key'] | null;
      const art = card.querySelector<HTMLElement>('.home-method_art');
      const img = art?.querySelector<HTMLImageElement>('img');
      if (!stepKey || !art || !img) return;

      let requested = false;
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting || requested) return;
          requested = true;
          io.disconnect();
          const url = img.currentSrc || img.src;
          fetch(url)
            .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
            .then((markup) => {
              const doc = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
              if (!doc || doc.nodeName.toLowerCase() !== 'svg') return;
              const svg = document.importNode(doc, true) as unknown as SVGSVGElement;
              svg.removeAttribute('width');
              svg.removeAttribute('height');
              svg.setAttribute('class', 'home-method_svg');
              svg.setAttribute('aria-hidden', 'true');
              svg.setAttribute('focusable', 'false');
              svg.style.cssText = 'display:block;width:100%;height:auto';
              art.appendChild(svg);
              img.style.display = 'none';
              if (!reduced) {
                stepCleanups.push(mountProcessAnimation(stepKey, svg));
              }
            })
            .catch(() => {});
        },
        { rootMargin: '400px 0px' },
      );
      io.observe(card);
      observers.push(io);
    });

    return () => {
      cleanupReveal();
      cleanupPush();
      observers.forEach((io) => io.disconnect());
      stepCleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <section ref={secRef} id="process" className="home-method_component">
      <div className="home-container">
        <div className="home-method_layout">
          <div className="home-method_head">
            <h2 className="home-method_title">
              From First <span className="home-method_title-em">Idea</span>
              <span className="home-method_title-line">to Final Experience.</span>
            </h2>
            <p className="home-method_lead">
              Four structured stages, transparent milestones, and clear visibility from initial
              discovery to launch.
            </p>
          </div>

          <div className="home-method_steps">
            {PROCESS_STEPS.map((step) => (
              <article key={step.key} data-step={step.key} className="home-method_card">
                <div className="home-method_card-inner">
                  <div className="home-method_content">
                    <div className="home-method_num">{step.num}</div>
                    <h3 className="home-method_name">{step.title}</h3>
                    <p className="home-method_desc">{step.description}</p>
                  </div>
                  <div className="home-method_visual">
                    <div className="home-method_dots" />
                    <div className="home-method_art">
                      <img
                        src={step.svgUrl}
                        loading="lazy"
                        alt={step.alt}
                        className="home-method_art-img"
                      />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <Performance />
      </div>
    </section>
  );
}

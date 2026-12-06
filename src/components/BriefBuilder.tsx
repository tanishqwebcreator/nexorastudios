import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { ServiceId } from '../data/services.ts';
import { BRIEF_SERVICES, calculateBriefTotals } from '../utils/brief.ts';

interface BriefBuilderProps {
  selectedIds: ServiceId[];
  lastToggleEvent: { id: ServiceId; sourceEl: HTMLElement | null; ts: number } | null;
  onRemoveService: (id: ServiceId) => void;
  onClearAll: () => void;
  onDiscussBrief: () => void;
}

export function BriefBuilder({
  selectedIds,
  lastToggleEvent,
  onRemoveService,
  onClearAll,
  onDiscussBrief,
}: BriefBuilderProps) {
  const briefRef = useRef<HTMLDivElement | null>(null);
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const [inScope, setInScope] = useState(false);

  const totals = calculateBriefTotals(selectedIds);

  useEffect(() => {
    document.documentElement.classList.add('home-brief-js');
    const targets = [
      document.querySelector('.home-offers_component'),
      document.querySelector('.home-contact_offers'),
    ].filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    const flags = targets.map(() => false);
    const updateScope = () => {
      setInScope(flags.some(Boolean));
    };

    const observers = targets.map((el, idx) => {
      const io = new IntersectionObserver(
        (entries) => {
          flags[idx] = entries[0]?.isIntersecting ?? false;
          updateScope();
        },
        { rootMargin: '-30% 0px -25% 0px' },
      );
      io.observe(el);
      return io;
    });

    return () => {
      observers.forEach((io) => io.disconnect());
      document.documentElement.classList.remove('home-brief-on');
    };
  }, []);

  const isVisible = selectedIds.length > 0 && inScope;

  useEffect(() => {
    document.documentElement.classList.toggle('home-brief-on', isVisible);
  }, [isVisible]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced || !lastToggleEvent?.sourceEl || !briefRef.current || !chipsRef.current) return;

    const srcRect = lastToggleEvent.sourceEl.getBoundingClientRect();
    const chipsRect = chipsRef.current.getBoundingClientRect();
    let ty = 0;
    try {
      ty = new DOMMatrix(getComputedStyle(briefRef.current).transform).m42;
    } catch {
      ty = 0;
    }

    const dot = document.createElement('div');
    dot.style.cssText =
      'position:fixed;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;z-index:120;pointer-events:none;background:linear-gradient(90deg,#ff6a1a,#ff2e7e);box-shadow:0 0 18px 4px rgba(255,106,26,.65)';
    document.body.appendChild(dot);

    const destX = chipsRect.left + Math.min(chipsRect.width, 40 + 120 * selectedIds.length);
    const destY = chipsRect.top - ty + chipsRect.height / 2;

    gsap.set(dot, { x: srcRect.left + srcRect.width / 2, y: srcRect.top + srcRect.height / 2, scale: 0.4 });
    gsap
      .timeline({
        onComplete: () => dot.remove(),
      })
      .to(dot, { x: destX, duration: 0.75, ease: 'power2.inOut' }, 0)
      .to(dot, { y: destY, duration: 0.75, ease: 'back.in(1.4)' }, 0)
      .to(dot, { scale: 1.2, duration: 0.3, ease: 'power2.out' }, 0)
      .to(dot, { scale: 0, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, 0.6);
  }, [lastToggleEvent, selectedIds.length]);

  return (
    <div className="home-brief_wrap">
      <div
        ref={briefRef}
        data-home-brief=""
        aria-hidden={!isVisible}
        className="offres-mk_brief"
      >
        <div className="offres-mk_brief-left">
          <div className="offres-mk_brief-title">Project Scope</div>
          <div ref={chipsRef} data-brief-chips="" className="offres-mk_chips">
            {selectedIds.length === 0 ? (
              <div data-brief-empty="" className="offres-mk_brief-empty">
                Select one or more services
              </div>
            ) : (
              <>
                {selectedIds.map((id) => {
                  const item = BRIEF_SERVICES[id];
                  return (
                    <div key={id} className="offres-mk_chip">
                      <span>{item.label}</span>
                      <button
                        type="button"
                        className="offres-mk_chip-x bg-transparent border-0 p-0"
                        aria-label={`Remove ${item.label} from project brief`}
                        onClick={() => onRemoveService(id)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
                {selectedIds.length > 1 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="offres-mk_clear-btn"
                    aria-label="Clear selected services"
                  >
                    Clear All
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="offres-mk_brief-right">
          <div className="offres-mk_total">
            <div className="offres-mk_total-label">
              {totals.count === 1 ? '1 service selected' : `${totals.count} services selected`}
            </div>
            <div data-brief-total="" className="offres-mk_total-value">
              {totals.displayTotal}
            </div>
          </div>

          <button
            type="button"
            onClick={onDiscussBrief}
            className="offres-mk_brief-cta w-inline-block border-0"
          >
            <div>Start Project Inquiry</div>
            <div className="offres-mk_sep is-brief" />
            <div className="offres-mk_icon is-brief" />
          </button>
        </div>
      </div>
    </div>
  );
}

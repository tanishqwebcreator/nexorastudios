import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { TESTIMONIALS_CONFIG } from '../data/testimonials.ts';
import { ASSETS } from '../data/siteConfig.ts';
import { setupPushCards, setupReveal } from '../hooks/useGSAPAnimations.ts';

interface TestimonialsProps {
  onStartProject?: () => void;
}

export function Testimonials({ onStartProject }: TestimonialsProps) {
  const secRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasReviews = TESTIMONIALS_CONFIG.enabled && TESTIMONIALS_CONFIG.items.length > 0;
  const items = TESTIMONIALS_CONFIG.items;
  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const cards = Array.from(sec.querySelectorAll<HTMLElement>('.home-reviews_card'));
    const cleanupReveal = setupReveal([
      sec.querySelector<HTMLElement>('.home-reviews_title'),
      ...cards,
    ]);
    const cleanupPush = setupPushCards(sec, cards, '.home-reviews_card-inner', 0.14);

    return () => {
      cleanupReveal();
      cleanupPush();
    };
  }, [hasReviews]);

  const prevSlide = () => {
    if (!items.length) return;
    setActiveIndex((i) => (i - 1 + items.length) % items.length);
  };

  const nextSlide = () => {
    if (!items.length) return;
    setActiveIndex((i) => (i + 1) % items.length);
  };

  return (
    <section ref={secRef} id="testimonials" className="home-reviews_component">
      <div className="home-container">
        <h2 className="home-reviews_title">
          What Our Clients <span className="home-reviews_title-em">Say.</span>
        </h2>

        {hasReviews ? (
          <div>
            <div className="home-reviews_grid" aria-live="polite">
              <article className="home-reviews_card is-wide">
                <div className="home-reviews_card-inner is-wide">
                  <p className="home-reviews_quote is-wide">
                    “{items[safeIndex].quote}”
                  </p>
                  <div className="home-reviews_who">
                    <div className="home-reviews_name">{items[safeIndex].name}</div>
                    <div className="home-reviews_role">
                      {items[safeIndex].role} · {items[safeIndex].company} ({items[safeIndex].projectType})
                    </div>
                  </div>
                </div>
              </article>
            </div>

            {items.length > 1 && (
              <div className="flex items-center justify-between mt-6 gap-4">
                <div className="flex items-center gap-2">
                  {items.map((item, idx) => (
                    <button
                      key={`${item.name}-${idx}`}
                      type="button"
                      aria-label={`View testimonial ${idx + 1}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2.5 rounded-full transition-all border-0 cursor-pointer ${
                        idx === safeIndex
                          ? 'w-7 bg-[#ff6a1a]'
                          : 'w-2.5 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={prevSlide}
                    className="w-10 h-10 rounded-lg border border-white/15 bg-white/5 text-[#f3f1ee] flex items-center justify-center hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={nextSlide}
                    className="w-10 h-10 rounded-lg border border-white/15 bg-white/5 text-[#f3f1ee] flex items-center justify-center hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="home-reviews_grid">
            <article className="home-reviews_card is-wide">
              <div className="home-reviews_card-inner is-wide">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#ffb27a] font-semibold mb-3">
                  <Quote size={15} aria-hidden="true" />
                  <span>Client Stories &amp; Reviews</span>
                </div>
                <p className="home-reviews_quote">
                  We publish verified client feedback only after real engagements go live — never
                  invented quotes or placeholder names. Our case stories and partner testimonials
                  will appear right here as upcoming client launches wrap up.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-5 border-t border-white/10">
                  <div>
                    <div className="home-reviews_name">Want to build our next launch together?</div>
                    <div className="home-reviews_role">
                      Direct collaboration from discovery through deployment.
                    </div>
                  </div>
                  {onStartProject && (
                    <button
                      type="button"
                      onClick={onStartProject}
                      className="home-button is-gradient w-inline-block border-0"
                    >
                      <div className="home-button_text">Start a Project</div>
                      <div className="home-button_line" />
                      <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}

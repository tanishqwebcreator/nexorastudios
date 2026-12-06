import { useEffect, useRef } from 'react';

const WORDS_BEFORE = [
  "We don't just build websites.",
  'We build',
];
const EM_WORD = 'digital experiences.';
const WORDS_AFTER = [
  'One multidisciplinary studio connecting brand identity,',
  'responsive interfaces, custom software, and 3D craftsmanship.',
];

const ALL_WORDS: Array<{ text: string; isEm?: boolean }> = [
  ...WORDS_BEFORE.flatMap((line) => line.split(' ').map((w) => ({ text: w }))),
  ...EM_WORD.split(' ').map((w) => ({ text: w, isEm: true })),
  ...WORDS_AFTER.flatMap((line) => line.split(' ').map((w) => ({ text: w }))),
];

export function Manifesto() {
  const secRef = useRef<HTMLElement | null>(null);
  const activeCountRef = useRef<number>(-1);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const totalWords = ALL_WORDS.length;
    const setActiveCount = (count: number) => {
      const wordNodes = sec.querySelectorAll<HTMLElement>('.home-word');
      wordNodes.forEach((node, idx) => {
        node.classList.toggle('is-on', idx < count);
      });
    };

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      setActiveCount(totalWords);
      return;
    }

    let rafId = 0;
    const update = () => {
      const rect = sec.getBoundingClientRect();
      const scrollSpan = rect.height - window.innerHeight;
      const progress =
        window.innerWidth < 768 || scrollSpan <= 0
          ? 1
          : Math.max(0, Math.min(1, (-rect.top / scrollSpan) * 1.15 + 0.08));
      const count = Math.floor(progress * totalWords);
      if (count !== activeCountRef.current) {
        activeCountRef.current = count;
        setActiveCount(count);
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section ref={secRef} id="manifesto" className="home-manifesto_component">
      <div className="home-manifesto_sticky">
        <div className="home-container">
          <p className="home-manifesto_text">
            {ALL_WORDS.map((word, idx) => (
              <span key={`${word.text}-${idx}`} className={word.isEm ? 'home-manifesto_em' : undefined}>
                <span className="home-word">{word.text}</span>
                {idx < ALL_WORDS.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

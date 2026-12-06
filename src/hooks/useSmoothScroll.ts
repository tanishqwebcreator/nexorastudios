import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenisRef.current = lenis;
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, []);

  const scrollToTarget = (target: string | number, options?: { duration?: number }) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (lenisRef.current && !reduced) {
      lenisRef.current.scrollTo(target, { duration: options?.duration ?? 1.1 });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return { lenisRef, scrollToTarget };
}

import { useEffect, useRef } from 'react';

interface ProjectLensProps {
  activeImage: string | null;
  pointerPos: { x: number; y: number } | null;
  listRef: React.RefObject<HTMLDivElement | null>;
}

export function ProjectLens({ activeImage, pointerPos, listRef }: ProjectLensProps) {
  const lensRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<string | null>(activeImage);
  const coordsRef = useRef<{ tx: number; ty: number; cx: number; cy: number; ready: boolean }>({
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0,
    ready: false,
  });

  useEffect(() => {
    const prevActive = activeRef.current;
    activeRef.current = activeImage;
    if (pointerPos && (!prevActive || !coordsRef.current.ready)) {
      coordsRef.current.tx = pointerPos.x;
      coordsRef.current.ty = pointerPos.y;
      coordsRef.current.cx = pointerPos.x;
      coordsRef.current.cy = pointerPos.y;
      coordsRef.current.ready = true;
      if (lensRef.current) {
        lensRef.current.style.left = `${pointerPos.x}px`;
        lensRef.current.style.top = `${pointerPos.y}px`;
      }
    }
  }, [activeImage, pointerPos]);

  useEffect(() => {
    const finePointer =
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
    const lens = lensRef.current;
    const img = imgRef.current;
    const list = listRef.current;
    if (!finePointer || !lens || !img || !list) return;

    document.documentElement.classList.add('home-lens');

    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      coordsRef.current.tx = e.clientX;
      coordsRef.current.ty = e.clientY;
      if (!coordsRef.current.ready || !activeRef.current) {
        coordsRef.current.cx = e.clientX;
        coordsRef.current.cy = e.clientY;
        coordsRef.current.ready = true;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = () => {
      if (activeRef.current && coordsRef.current.ready) {
        const c = coordsRef.current;
        c.cx += 0.16 * (c.tx - c.cx);
        c.cy += 0.16 * (c.ty - c.cy);
        lens.style.left = `${c.cx.toFixed(1)}px`;
        lens.style.top = `${c.cy.toFixed(1)}px`;
        img.style.transform = `translate(${(0.15 * -(c.tx - c.cx)).toFixed(2)}px,${(0.15 * -(c.ty - c.cy)).toFixed(2)}px) scale(1.08)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.classList.remove('home-lens');
    };
  }, [listRef]);

  return (
    <div className={`home-projects_lens${activeImage ? ' is-on' : ''}`} ref={lensRef}>
      <div
        ref={imgRef}
        className="home-projects_lens-img"
        style={activeImage ? { backgroundImage: `url("${activeImage}")` } : undefined}
      />
      <div className="home-projects_lens-shade" />
    </div>
  );
}

export function initAskDots(): () => void {
  if (typeof window === 'undefined') return () => {};
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;

  const opts = {
    gap: 22,
    size: 1,
    alpha: 0.05,
    peak: 0.2,
    speed: 480,
    life: 1.5,
    width: 40,
    push: 2,
    every: 64,
    max: 6,
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'ask-dots';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:-1';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => {};
  }

  if (getComputedStyle(document.body).position === 'static') {
    document.body.style.position = 'relative';
  }
  document.body.style.zIndex = '0';

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let offsetX = 0;
  let offsetY = 0;
  let rafId = 0;
  let lastX = -1e4;
  let lastY = -1e4;
  let lastT = 0;
  let ripples: Array<{ x: number; y: number; t0: number }> = [];
  let destroyed = false;

  const scheduleDraw = () => {
    if (!destroyed && !rafId) {
      rafId = requestAnimationFrame(draw);
    }
  };

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    cols = Math.ceil(width / opts.gap) + 1;
    rows = Math.ceil(height / opts.gap) + 1;
    offsetX = (width - (cols - 1) * opts.gap) / 2;
    offsetY = (height - (rows - 1) * opts.gap) / 2;
    scheduleDraw();
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (dx * dx + dy * dy < opts.every * opts.every && now - lastT < 260) return;
    lastX = e.clientX;
    lastY = e.clientY;
    lastT = now;
    ripples.push({ x: lastX, y: lastY, t0: now });
    if (ripples.length > opts.max) ripples.shift();
    scheduleDraw();
  };

  const draw = (now: number) => {
    rafId = 0;
    if (destroyed) return;
    const t = now || performance.now();
    const lifeMs = 1000 * opts.life;
    ripples = ripples.filter((r) => t - r.t0 < lifeMs);

    const active = ripples.map((r) => {
      const p = (t - r.t0) / lifeMs;
      return {
        x: r.x,
        y: r.y,
        rad: p * opts.life * opts.speed,
        amp: (1 - p) * (1 - p),
      };
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = document.body.classList.contains('light') ? '#141316' : '#F3F1EE';

    const gap = opts.gap;
    const size = opts.size;
    const half = size / 2;
    const baseAlpha = opts.alpha;
    const w = opts.width;
    const range = 2.4 * w;

    for (let r = 0; r < rows; r++) {
      const py = offsetY + r * gap;
      for (let c = 0; c < cols; c++) {
        const px = offsetX + c * gap;
        let boost = 0;
        let pushX = 0;
        let pushY = 0;
        for (let k = 0; k < active.length; k++) {
          const rp = active[k];
          const dx = px - rp.x;
          const dy = py - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const diff = dist - rp.rad;
          if (diff > -range && diff < range) {
            const g = Math.exp(-(diff * diff) / (w * w)) * rp.amp;
            boost += g;
            if (dist > 0.5) {
              pushX += (dx / dist) * g;
              pushY += (dy / dist) * g;
            }
          }
        }
        ctx.globalAlpha = boost ? Math.min(1, baseAlpha + boost * opts.peak) : baseAlpha;
        ctx.fillRect(px + pushX * opts.push - half, py + pushY * opts.push - half, size, size);
      }
    }
    ctx.globalAlpha = 1;
    if (ripples.length > 0) {
      rafId = requestAnimationFrame(draw);
    }
  };

  resize();
  window.addEventListener('resize', resize);
  if (finePointer && !reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  return () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    canvas.remove();
  };
}

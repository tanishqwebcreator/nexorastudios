import { useEffect } from 'react';

export function setupReveal(elements: Array<HTMLElement | null | undefined>): () => void {
  const valid = elements.filter((el): el is HTMLElement => Boolean(el));
  if (!valid.length) return () => {};

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    valid.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }

  document.documentElement.classList.add('home-rv-js');
  valid.forEach((el) => el.classList.add('home-rv'));

  let pending = [...valid];
  let rafId = 0;

  const check = () => {
    const vh = window.innerHeight;
    let batchIdx = 0;
    pending = pending.filter((el) => {
      if (el.classList.contains('is-in')) return false;
      if (el.getBoundingClientRect().top < vh * 0.92) {
        el.style.transitionDelay = `${0.09 * batchIdx}s`;
        el.classList.add('is-in');
        batchIdx++;
        window.setTimeout(() => {
          el.style.transitionDelay = '';
        }, 1400);
        return false;
      }
      return true;
    });
    if (pending.length > 0) {
      rafId = requestAnimationFrame(check);
    }
  };

  rafId = requestAnimationFrame(check);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}

export function setupPushCards(
  scope: HTMLElement | null,
  cards: HTMLElement[],
  innerSelector: string,
  strength = 1,
): () => void {
  const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!fine || reduced || !scope || !cards.length) return () => {};

  const createdNodes: HTMLElement[] = [];
  const state = cards.map((card) => {
    card.classList.add('home-push');
    const inner = card.querySelector(innerSelector);
    const glow = document.createElement('div');
    glow.className = 'home-push_glow';
    glow.setAttribute('aria-hidden', 'true');
    if (inner) {
      inner.insertBefore(glow, inner.firstChild);
      createdNodes.push(glow);
    }
    const edge = document.createElement('div');
    edge.className = 'home-push_edge';
    edge.setAttribute('aria-hidden', 'true');
    card.appendChild(edge);
    createdNodes.push(edge);
    return {
      c: card,
      p: [0, 0, 0, 0, 1],
      v: [0, 0, 0, 0, 0],
      hot: false,
      idle: true,
    };
  });

  const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);
  const measureCard = (item: (typeof state)[number]) => {
    const c = item.c;
    if (!strength) {
      const r = c.getBoundingClientRect();
      return r.width
        ? { l: r.left, t: r.top, w: r.width, h: r.height, sx: c.offsetWidth / r.width }
        : null;
    }
    const op = c.offsetParent as HTMLElement | null;
    if (!op) return null;
    const opr = op.getBoundingClientRect();
    return {
      l: opr.left + op.clientLeft + c.offsetLeft,
      t: opr.top + op.clientTop + c.offsetTop,
      w: c.offsetWidth,
      h: c.offsetHeight,
      sx: 1,
    };
  };

  let mx = 0;
  let my = 0;
  let pointerActive = false;
  let lastX: number | null = null;
  let lastY: number | null = null;
  let inView = false;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX;
    my = e.clientY;
    pointerActive = true;
    if (lastX !== null && lastY !== null && inView && strength) {
      const dx = clamp(mx - lastX, -60, 60);
      const dy = clamp(my - lastY, -60, 60);
      state.forEach((item) => {
        const box = measureCard(item);
        if (box && mx >= box.l && mx <= box.l + box.w && my >= box.t && my <= box.t + box.h) {
          item.v[0] += dx * 5.5 * strength;
          item.v[1] += dy * 5.5 * strength;
          item.idle = false;
        }
      });
    }
    lastX = mx;
    lastY = my;
  };
  const onLeave = () => {
    pointerActive = false;
    lastX = lastY = null;
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onLeave);
  window.addEventListener('blur', onLeave);

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? false;
    },
    { rootMargin: '200px 0px' },
  );
  io.observe(scope);

  let prev = performance.now();
  let rafId = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.033, Math.max(0.001, (now - prev) / 1000));
    prev = now;
    if (inView || !state.every((it) => it.idle)) {
      const boxes = state.map(measureCard);
      state.forEach((item, idx) => {
        const r = boxes[idx];
        if (!r) return;
        const target: [number, number, number, number, number] = [0, 0, 0, 0, 1];
        let isHot = false;
        if (pointerActive && inView) {
          const nx = ((mx - r.l) / r.w) * 2 - 1;
          const ny = ((my - r.t) / r.h) * 2 - 1;
          if (nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1) {
            isHot = true;
            const rx = 57.2958 * Math.asin(Math.min(1, 12 / (r.w / 2)));
            const ry = 57.2958 * Math.asin(Math.min(1, 9 / (r.h / 2)));
            target[0] = 2.5 * -nx * strength;
            target[1] = 2.5 * -ny * strength;
            target[2] = -ny * ry * strength;
            target[3] = nx * rx * strength;
            target[4] = 1 - 0.015 * strength;
            item.c.style.setProperty('--mx', `${((mx - r.l) * r.sx).toFixed(1)}px`);
            item.c.style.setProperty('--my', `${((my - r.t) * r.sx).toFixed(1)}px`);
          } else {
            const cx = clamp(mx, r.l, r.l + r.w);
            const cy = clamp(my, r.t, r.t + r.h);
            const dx = cx - mx;
            const dy = cy - my;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 0) {
              const k = (6 * Math.pow(1 - dist / 150, 2) * strength) / dist;
              target[0] = dx * k;
              target[1] = dy * k;
            }
          }
        }
        if (isHot !== item.hot) {
          item.hot = isHot;
          item.c.classList.toggle('is-hot', isHot);
        }
        if (strength) {
          let energy = 0;
          for (let i = 0; i < 5; i++) {
            const acc = 170 * (target[i] - item.p[i]) - 17 * item.v[i];
            item.v[i] += acc * dt;
            item.p[i] += item.v[i] * dt;
            energy +=
              Math.abs(target[i] - item.p[i]) * (i === 4 ? 400 : 1) +
              Math.abs(item.v[i]) * (i === 4 ? 40 : 0.1);
          }
          item.p[0] = clamp(item.p[0], -12, 12);
          item.p[1] = clamp(item.p[1], -12, 12);
          if (
            energy < 0.02 &&
            target[0] === 0 &&
            target[1] === 0 &&
            target[2] === 0 &&
            target[3] === 0 &&
            target[4] === 1
          ) {
            if (!item.idle) {
              item.idle = true;
              item.p = [0, 0, 0, 0, 1];
              item.v = [0, 0, 0, 0, 0];
              item.c.style.transform = '';
            }
          } else {
            item.idle = false;
            item.c.style.transform = `perspective(1100px) translate3d(${item.p[0].toFixed(2)}px,${item.p[1].toFixed(2)}px,0) rotateX(${item.p[2].toFixed(3)}deg) rotateY(${item.p[3].toFixed(3)}deg) scale(${item.p[4].toFixed(4)})`;
          }
        } else {
          item.idle = !isHot;
        }
      });
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('blur', onLeave);
    createdNodes.forEach((n) => n.remove());
    cards.forEach((c) => {
      c.classList.remove('home-push', 'is-hot');
      c.style.transform = '';
    });
  };
}

export function useRevealRef(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    return setupReveal([ref.current]);
  }, [ref]);
}

import { useEffect, useRef } from 'react';
import { SERVICES, type ServiceId, type ServiceItem } from '../data/services.ts';
import { ASSETS } from '../data/siteConfig.ts';
import { mountServiceIllustration, type AskIlluInstance } from '../utils/askIllu.ts';
import { setupPushCards } from '../hooks/useGSAPAnimations.ts';
import { BriefBuilder } from './BriefBuilder.tsx';

interface ServicesProps {
  selectedIds: ServiceId[];
  lastToggleEvent: { id: ServiceId; sourceEl: HTMLElement | null; ts: number } | null;
  onToggleService: (id: ServiceId, sourceEl: HTMLElement | null) => void;
  onClearAll: () => void;
  onDiscussBrief: () => void;
  onInspectService: (service: ServiceItem) => void;
  scrollToTarget: (target: string | number, opts?: { duration?: number }) => void;
}

interface PlateController {
  plate: HTMLElement;
  key: ServiceId;
  bench: HTMLElement | null;
  vis: HTMLElement | null;
  img: HTMLImageElement | null;
  state: 'off' | 'idle' | 'loading' | 'ready' | 'assembling' | 'done';
  run: number;
  bw0: number;
  bh0: number;
  st: AskIlluInstance | null;
  host: HTMLDivElement | null;
  svg: SVGSVGElement | null;
  cv: HTMLCanvasElement | null;
  live: boolean;
  liveAt: number;
  cancel: (() => void) | null;
}

export function Services({
  selectedIds,
  lastToggleEvent,
  onToggleService,
  onClearAll,
  onDiscussBrief,
  onInspectService,
  scrollToTarget,
}: ServicesProps) {
  const secRef = useRef<HTMLElement | null>(null);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    const scrollWrap = scrollWrapRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!sec || !scrollWrap || !pin || !track) return;

    const plates = Array.from(sec.querySelectorAll<HTMLElement>('.home-offers_plate'));
    const steps = Array.from(sec.querySelectorAll<HTMLElement>('.home-offers_step'));
    const stepTexts = steps.map((s) => s.querySelector<HTMLElement>('.home-offers_step-text'));
    const stepFills = steps.map((s) => s.querySelector<HTMLElement>('.home-offers_step-fill'));
    if (!plates.length) return;

    document.documentElement.classList.add('home-offers-js');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);
    const getDpr = () => Math.min(2, window.devicePixelRatio || 1);
    const easeOutCubic = (t: number) => 1 - (1 - t) * (1 - t) * (1 - t);

    let mode: 'pin' | 'stack' = 'stack';
    let dist = 0;
    let scaleY = 1;
    let dpr = getDpr();
    let prevShift: number | null = null;
    let resizeTimer = 0;
    let disposed = false;

    const layout = () => {
      dpr = getDpr();
      if (window.innerWidth < 992) {
        mode = 'stack';
        dist = 0;
        scaleY = 1;
        prevShift = null;
        scrollWrap.style.height = '';
        track.style.transform = '';
        track.style.transformOrigin = '';
        plates.forEach((p) => {
          p.style.opacity = '';
        });
        return;
      }
      mode = 'pin';
      const pinH = pin.offsetHeight;
      const cardW = plates[0].offsetWidth;
      const cardH = plates[0].offsetHeight;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const avail = track.offsetHeight - 16;
      scaleY = cardH > avail ? Math.max(0.5, avail / cardH) : 1;
      track.style.transformOrigin = scaleY < 1 ? '0 50%' : '';
      dist = (cardW + gap) * (plates.length - 1) * scaleY;
      scrollWrap.style.height = `${Math.round(pinH + dist)}px`;
      prevShift = null;
    };

    const controllers: PlateController[] = plates.map((plate) => {
      const key = (plate.getAttribute('data-offer') || 'web') as ServiceId;
      const bench = plate.querySelector<HTMLElement>('.home-offers_bench');
      const vis = plate.querySelector<HTMLElement>('.home-offers_visual');
      const img = vis?.querySelector<HTMLImageElement>('.home-offers_visual-img') ?? null;
      return {
        plate,
        key,
        bench,
        vis,
        img,
        state: bench && vis && img ? 'idle' : 'off',
        run: 0,
        bw0: 0,
        bh0: 0,
        st: null,
        host: null,
        svg: null,
        cv: null,
        live: false,
        liveAt: 0,
        cancel: null,
      };
    });

    const finishPlate = (ctrl: PlateController, instant: boolean) => {
      ctrl.state = 'done';
      ctrl.run++;
      ctrl.cancel?.();
      if (ctrl.host) {
        ctrl.host.style.transition = instant ? '' : 'opacity 0.5s ease';
        ctrl.host.style.opacity = '1';
      }
      if (ctrl.cv) {
        if (instant) {
          ctrl.cv.remove();
          ctrl.cv = null;
        } else {
          const cv = ctrl.cv;
          cv.style.transition = 'opacity 0.5s ease';
          cv.style.opacity = '0';
          window.setTimeout(() => {
            cv.remove();
            if (ctrl.cv === cv) ctrl.cv = null;
          }, 580);
        }
      }
      ctrl.plate.classList.add('is-done');
      ctrl.live = !reduced;
      ctrl.liveAt = performance.now() + (instant ? 0 : 500);
    };

    const rasterizeSvg = (
      svg: SVGSVGElement,
      w: number,
      h: number,
      padX: number,
      padY: number,
    ): Promise<ImageData | null> => {
      const clone = svg.cloneNode(true) as SVGSVGElement;
      const vb = (svg.getAttribute('viewBox') || '0 0 340 240').split(/[\s,]+/).map(Number);
      clone.removeAttribute('style');
      clone.removeAttribute('class');
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute(
        'viewBox',
        `${vb[0] - vb[2] * padX} ${vb[1] - vb[3] * padY} ${(1 + 2 * padX) * vb[2]} ${(1 + 2 * padY) * vb[3]}`,
      );
      clone.setAttribute('width', String(w));
      clone.setAttribute('height', String(h));
      clone.setAttribute('preserveAspectRatio', 'none');
      const serialized = new XMLSerializer().serializeToString(clone);
      return new Promise((resolve) => {
        const im = new Image();
        im.onload = () => {
          try {
            const cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            const ctx = cv.getContext('2d', { willReadFrequently: true });
            ctx?.drawImage(im, 0, 0, w, h);
            resolve(ctx ? ctx.getImageData(0, 0, w, h) : null);
          } catch {
            resolve(null);
          }
        };
        im.onerror = () => resolve(null);
        im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
      });
    };

    const revealPlate = (ctrl: PlateController) => {
      if (ctrl.state !== 'ready' || !ctrl.bench || !ctrl.svg) return;
      ctrl.state = 'assembling';
      const runId = ++ctrl.run;
      ctrl.bw0 = ctrl.bench.offsetWidth;
      ctrl.bh0 = ctrl.bench.offsetHeight;
      if (reduced) return finishPlate(ctrl, true);

      const d = getDpr();
      const bRect = ctrl.bench.getBoundingClientRect();
      const sRect = ctrl.svg.getBoundingClientRect();
      if (bRect.width < 4 || bRect.height < 4 || sRect.width < 4) return finishPlate(ctrl, true);

      const bx = Math.floor(bRect.left * d);
      const by = Math.floor(bRect.top * d);
      const fx = bRect.left * d - bx;
      const fy = bRect.top * d - by;
      const bw = Math.ceil(bRect.width * d + fx);
      const bh = Math.ceil(bRect.height * d + fy);
      const sw = Math.round(1.1 * sRect.width * d);
      const sh = Math.round(1.24 * sRect.height * d);
      const ox = Math.round((sRect.left - 0.05 * sRect.width) * d) - bx;
      const oy = Math.round((sRect.top - 0.12 * sRect.height) * d) - by;
      const cell = Math.max(3, Math.round(2.8 * d));
      const dot = Math.max(2, Math.round(1.5 * d));
      const pad = (cell - dot) >> 1;
      const alphaBoost = Math.min(2.2, (cell * cell) / (dot * dot));

      rasterizeSvg(ctrl.svg, sw, sh, 0.05, 0.12).then((imgData) => {
        if (disposed || runId !== ctrl.run || ctrl.state !== 'assembling') return;
        if (!imgData) return finishPlate(ctrl, true);

        const data = imgData.data;
        const iw = imgData.width;
        const ih = imgData.height;
        const minSum = cell * cell * 255 * 0.045;
        const gx0 = Math.max(0, Math.floor(ox / cell));
        const gy0 = Math.max(0, Math.floor(oy / cell));
        const gx1 = Math.min(Math.floor((bw - dot) / cell), Math.ceil((ox + iw) / cell));
        const gy1 = Math.min(Math.floor((bh - dot) / cell), Math.ceil((oy + ih) / cell));
        const particles: number[] = [];

        for (let gy = gy0; gy <= gy1; gy++) {
          for (let gx = gx0; gx <= gx1; gx++) {
            const px0 = gx * cell - ox;
            const py0 = gy * cell - oy;
            let aSum = 0;
            let rSum = 0;
            let gSum = 0;
            let bSum = 0;
            for (let dy = 0; dy < cell; dy++) {
              const py = py0 + dy;
              if (py < 0 || py >= ih) continue;
              const row = py * iw;
              for (let dx = 0; dx < cell; dx++) {
                const px = px0 + dx;
                if (px < 0 || px >= iw) continue;
                const p = (row + px) << 2;
                const al = data[p + 3];
                if (al) {
                  aSum += al;
                  rSum += data[p] * al;
                  gSum += data[p + 1] * al;
                  bSum += data[p + 2] * al;
                }
              }
            }
            if (aSum >= minSum) {
              const alpha = Math.min(1, (aSum / (cell * cell * 255)) * alphaBoost);
              particles.push(
                gx * cell + pad,
                gy * cell + pad,
                (rSum / aSum) | 0,
                (gSum / aSum) | 0,
                (bSum / aSum) | 0,
                alpha,
              );
            }
          }
        }

        const count = particles.length / 6;
        if (!count) return finishPlate(ctrl, true);

        const sx = new Float32Array(count);
        const sy = new Float32Array(count);
        const tx = new Float32Array(count);
        const ty = new Float32Array(count);
        const delayArr = new Float32Array(count);
        const phase = new Float32Array(count);
        const alphaArr = new Float32Array(count);
        const colArr = new Uint32Array(count);

        for (let i = 0; i < count; i++) {
          const k = 6 * i;
          tx[i] = particles[k];
          ty[i] = particles[k + 1];
          colArr[i] = (particles[k + 4] << 16) | (particles[k + 3] << 8) | particles[k + 2];
          alphaArr[i] = particles[k + 5];
          sx[i] = Math.random() * (bw - dot);
          sy[i] = Math.random() * (bh - dot);
          delayArr[i] = (particles[k] / bw) * 0.5 + 0.15 * Math.random();
          phase[i] = 6.283 * Math.random();
        }

        const cv = (ctrl.cv ||= document.createElement('canvas'));
        cv.className = 'home-offers_dust';
        cv.setAttribute('aria-hidden', 'true');
        cv.style.cssText = `position:absolute;z-index:2;pointer-events:none;opacity:1;left:${-fx / d}px;top:${-fy / d}px;width:${bw / d}px;height:${bh / d}px`;
        cv.width = bw;
        cv.height = bh;
        if (!cv.parentNode) ctrl.bench?.appendChild(cv);

        const ctx = cv.getContext('2d');
        if (!ctx) return finishPlate(ctrl, true);
        const frameBuf = ctx.createImageData(bw, bh);
        const buf32 = new Uint32Array(frameBuf.data.buffer);
        const amp = 1.6 * d;
        const start = performance.now();

        let dustRaf = 0;
        ctrl.cancel = () => {
          ctrl.cancel = null;
          if (dustRaf) cancelAnimationFrame(dustRaf);
        };

        const renderDust = (tSec: number) => {
          buf32.fill(0);
          const fadeIn = Math.min(1, tSec / 0.25);
          for (let i = 0; i < count; i++) {
            const n = clamp((tSec - delayArr[i]) / 0.85, 0, 1);
            const e = easeOutCubic(n);
            const jitter = (1 - e) * amp;
            const px = (sx[i] + (tx[i] - sx[i]) * e + Math.sin(2.1 * tSec + phase[i]) * jitter + 0.5) | 0;
            const py = (sy[i] + (ty[i] - sy[i]) * e + Math.cos(1.7 * tSec + phase[i]) * jitter + 0.5) | 0;
            if (px < 0 || py < 0 || px > bw - dot || py > bh - dot) continue;
            const aVal = alphaArr[i] * (0.22 + 0.78 * n) * fadeIn;
            if (aVal < 0.012) continue;
            const packed = (((255 * aVal) | 0) << 24) | colArr[i];
            for (let dy = 0; dy < dot; dy++) {
              let idx = (py + dy) * bw + px;
              for (let dx = 0; dx < dot; dx++) buf32[idx++] = packed;
            }
          }
          ctx.putImageData(frameBuf, 0, 0);
        };

        const stepDust = (now: number) => {
          if (disposed || runId !== ctrl.run) return;
          const tSec = (now - start) / 1000;
          if (tSec >= 1.5) {
            renderDust(2.5);
            finishPlate(ctrl, false);
            return;
          }
          renderDust(tSec);
          dustRaf = requestAnimationFrame(stepDust);
        };
        dustRaf = requestAnimationFrame(stepDust);
      });
    };

    const loadPlate = (ctrl: PlateController) => {
      if (ctrl.state !== 'idle' || !ctrl.img || !ctrl.vis) return;
      ctrl.state = 'loading';
      const url = ctrl.img.getAttribute('src') || ctrl.img.currentSrc;
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          return res.text();
        })
        .then((markup) => {
          if (disposed) return;
          const idx = markup.indexOf('<svg');
          if (idx < 0 || !ctrl.vis) {
            ctrl.state = 'done';
            ctrl.vis?.classList.add('is-fallback');
            ctrl.plate.classList.add('is-done');
            return;
          }
          const host = document.createElement('div');
          host.className = 'home-offers_svg';
          host.setAttribute('aria-hidden', 'true');
          host.style.cssText = 'position:relative;width:100%;opacity:0';
          ctrl.vis.appendChild(host);

          const cleanMarkup = markup.slice(idx);
          const inst = mountServiceIllustration(host, ctrl.key, cleanMarkup);
          if (!inst) {
            host.innerHTML = cleanMarkup;
          }
          const svgEl = host.querySelector('svg');
          if (!svgEl) {
            host.remove();
            ctrl.state = 'done';
            ctrl.vis.classList.add('is-fallback');
            ctrl.plate.classList.add('is-done');
            return;
          }
          svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          svgEl.style.cssText = 'display:block;width:100%;height:auto;overflow:visible';
          if (inst) {
            inst.inView = false;
            inst.show();
          }
          ctrl.st = inst;
          ctrl.host = host;
          ctrl.svg = svgEl;
          ctrl.vis.classList.add('is-live');
          ctrl.state = 'ready';
        })
        .catch(() => {
          if (disposed) return;
          ctrl.state = 'done';
          ctrl.vis?.classList.add('is-fallback');
          ctrl.plate.classList.add('is-done');
        });
    };

    const stepCleanups = steps.map((stepEl, idx) => {
      const onClick = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const targetY =
          mode === 'pin'
            ? scrollWrap.getBoundingClientRect().top +
              window.scrollY +
              (dist * idx) / Math.max(1, plates.length - 1) +
              1
            : (plates[idx]?.getBoundingClientRect().top ?? 0) + window.scrollY - 80;
        scrollToTarget(targetY, { duration: 1.1 });
      };
      stepEl.addEventListener('click', onClick);
      return () => stepEl.removeEventListener('click', onClick);
    });

    const destroyPush = setupPushCards(sec, plates, '.home-offers_plate-inner', 0);

    layout();
    const onResize = () => {
      layout();
      controllers.forEach((c) => {
        if (
          c.state === 'assembling' &&
          c.bench &&
          (Math.abs(c.bench.offsetWidth - c.bw0) > 0.5 ||
            Math.abs(c.bench.offsetHeight - c.bh0) > 0.5)
        ) {
          finishPlate(c, true);
        }
      });
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(layout, 160);
    };
    window.addEventListener('resize', onResize);

    let loaded = false;
    let inSection = false;
    const ioLoad = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loaded) {
          loaded = true;
          controllers.forEach(loadPlate);
        }
      },
      { rootMargin: '1500px 0px' },
    );
    ioLoad.observe(sec);

    const ioPin = new IntersectionObserver(
      (entries) => {
        inSection = entries[0]?.isIntersecting ?? false;
        if (!inSection) {
          controllers.forEach((c) => {
            if (c.st && c.state === 'done') {
              c.st.inView = false;
              c.st.set(false);
            }
          });
        }
      },
      { rootMargin: '100px 0px' },
    );
    ioPin.observe(scrollWrap);

    let rafId = 0;
    const tick = () => {
      if (disposed) return;
      if (inSection) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (mode === 'pin') {
          const rect = scrollWrap.getBoundingClientRect();
          const progress = dist > 0 ? clamp(-rect.top / dist, 0, 1) : 0;
          const shift = Math.round(progress * dist * dpr) / dpr;
          if (shift !== prevShift) {
            track.style.transform = `translate3d(${-shift}px,0,0)${scaleY < 1 ? ` scale(${scaleY})` : ''}`;
            prevShift = shift;
          }
          const idxFloat = progress * (plates.length - 1);
          const activeIdx = Math.round(idxFloat);
          plates.forEach((plate, idx) => {
            let op = clamp(1 + 1.25 * (idx - idxFloat), 0, 1);
            if (op > 0.995) op = 1;
            else if (op < 0.005) op = 0;
            plate.style.opacity = op === 1 ? '' : op.toFixed(3);
          });
          steps.forEach((_, idx) => {
            const fillScale = clamp(idxFloat - idx + 1, 0, 1);
            const fillEl = stepFills[idx];
            if (fillEl) fillEl.style.transform = `scaleX(${fillScale})`;
            stepTexts[idx]?.classList.toggle('is-active', idx === activeIdx);
          });
        }

        controllers.forEach((c) => {
          if (c.state === 'off' || c.state === 'idle' || c.state === 'loading' || !c.bench) return;
          const r = c.bench.getBoundingClientRect();
          if (c.state === 'ready') {
            const visW = (Math.min(r.right, vw) - Math.max(r.left, 0)) / Math.max(1, r.width);
            const visH = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, r.height);
            if (visW > 0.6 && visH > 0.5) revealPlate(c);
          } else if (c.state === 'done' && c.st && c.live && performance.now() >= c.liveAt) {
            const onScreen = r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh;
            c.st.inView = onScreen;
            c.st.set(onScreen);
          }
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      ioLoad.disconnect();
      ioPin.disconnect();
      stepCleanups.forEach((fn) => fn());
      destroyPush();
      controllers.forEach((c) => {
        c.cancel?.();
        c.st?.destroy();
        c.host?.remove();
        c.cv?.remove();
      });
    };
  }, [scrollToTarget]);

  return (
    <section ref={secRef} id="services" className="home-offers_component">
      <div className="home-container-1">
        <div className="home-offers_header">
          <h2 className="home-offers_title">
            Everything Your Business Needs
            <span className="home-offers_title-em">
              <strong className="bold-text">to Grow.</strong>
            </span>
          </h2>
          <p className="home-offers_lead">
            Select one or more capabilities below to configure your project brief and get a tailored
            proposal built around your goals.
          </p>
        </div>
      </div>

      <div ref={scrollWrapRef} className="home-offers_scroll">
        <div ref={pinRef} className="home-offers_pin">
          <div ref={trackRef} className="home-offers_track">
            {SERVICES.map((service) => {
              const isAdded = selectedIds.includes(service.id);
              return (
                <article key={service.id} data-offer={service.id} className="home-offers_plate">
                  <div className="home-offers_plate-inner">
                    <div className="home-offers_info">
                      <div className="home-offers_num">{service.num}</div>
                      <div
                        className={`home-offers_group${service.categoryClass ? ` ${service.categoryClass}` : ''}`}
                      >
                        {service.category}
                      </div>
                      <h3 className="home-offers_name">{service.name}</h3>
                      {service.subtitle && (
                        <div className="home-offers_sub">{service.subtitle}</div>
                      )}
                      <p className="home-offers_desc">{service.description}</p>
                      <div className="home-offers_price">
                        <div className="home-offers_from">Engagement Model</div>
                        <div className="home-offers_amount">{service.priceLabel}</div>
                        <div className="home-offers_terms">{service.terms}</div>
                      </div>
                      <div className="home-offers_actions">
                        <button
                          type="button"
                          aria-pressed={isAdded}
                          onClick={(e) => onToggleService(service.id, e.currentTarget)}
                          className={`home-offers_button is-ghost w-inline-block${isAdded ? ' is-added' : ''}`}
                        >
                          <div className="home-button_text">
                            {isAdded ? '✓ Selected for Project' : '+ Add to Project'}
                          </div>
                          <div className="home-button_line" />
                          <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectService(service)}
                          className="home-offers_button is-light w-inline-block"
                        >
                          <div className="home-button_text">Learn More</div>
                          <div className="home-button_line is-dark" />
                          <img src={ASSETS.arrowDark} loading="lazy" alt="" className="home-button_icon" />
                        </button>
                      </div>
                    </div>

                    <div className="home-offers_bench">
                      <div className="home-offers_spot" />
                      <div className="home-offers_dots" />
                      <div
                        className={`home-offers_visual${service.isWideVisual ? ' is-wide' : ''}`}
                      >
                        <img
                          src={service.svgUrl}
                          loading="lazy"
                          alt={`${service.name} illustration`}
                          className="home-offers_visual-img"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="home-offers_steps">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className="home-offers_step w-inline-block"
              >
                <div className="home-offers_step-bar">
                  <div className="home-offers_step-fill" />
                </div>
                <div className="home-offers_step-text">{service.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <BriefBuilder
        selectedIds={selectedIds}
        lastToggleEvent={lastToggleEvent}
        onRemoveService={(id) => onToggleService(id, null)}
        onClearAll={onClearAll}
        onDiscussBrief={onDiscussBrief}
      />
    </section>
  );
}

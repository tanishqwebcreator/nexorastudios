import gsap from 'gsap';
import type { ServiceId } from '../data/services.ts';
import type { ProcessStep } from '../data/siteConfig.ts';

export interface AskIlluInstance {
  card: HTMLElement;
  svg: SVGSVGElement;
  loop: gsap.core.Timeline | null;
  extra: gsap.core.Tween[];
  inView: boolean;
  on: boolean;
  ready: boolean;
  entered: boolean;
  show: () => void;
  enter: (delay?: number, onComplete?: () => void) => gsap.core.Timeline | undefined;
  set: (active: boolean) => void;
  destroy: () => void;
}

interface HelperContext {
  svg: SVGSVGElement;
  top: ChildNode | null;
  q: (name: string, root?: Element | null) => any;
  qa: (selector: string, root?: Element | null) => any[];
  box: (el: SVGGraphicsElement) => {
    x: number;
    y: number;
    w: number;
    h: number;
    cx: number;
    cy: number;
    r: number;
    b: number;
  };
  el: (
    tag: string,
    attrs: Record<string, string | number>,
    parent?: Element | null,
    before?: Element | null,
  ) => SVGElement;
  cursor: (el: SVGGraphicsElement, anchor?: [number, number]) => {
    el: SVGGraphicsElement;
    tx: number;
    ty: number;
    to: (tl: gsap.core.Timeline, x: number, y: number, d: number, pos: number, ease?: string) => any;
    press: (tl: gsap.core.Timeline, pos: number) => any;
    release: (tl: gsap.core.Timeline, pos: number) => any;
    click: (tl: gsap.core.Timeline, pos: number) => any;
  };
  ripple: (
    color: string,
    before?: Element | null,
  ) => (tl: gsap.core.Timeline, x: number, y: number, pos: number) => void;
  len: (el: Element | null) => number;
  draw: (el: Element) => number;
  intro: (
    inst: AskIlluInstance,
    opts?: { cursor?: Element | null; then?: (tl: gsap.core.Timeline) => void },
  ) => void;
  float: (
    inst: AskIlluInstance,
    el: Element | null,
    dist: number,
    dur: number,
    delay?: number,
    rot?: number,
  ) => void;
}

const builders: Record<ServiceId, (t: HelperContext, e: AskIlluInstance, o: typeof gsap) => void> = {
  web(t, e, o) {
    const q = t.q;
    const curNode = q('curseur');
    if (!curNode) return;
    const r = t.cursor(curNode);
    const rip = t.ripple('#FFFFFF', curNode);
    const navLinks = ['lien-1', 'lien-2', 'lien-3', 'lien-4'].map((k) => q(k)).filter(Boolean);
    const heroEls = ['titre-1', 'titre-2', 'sous-titre', 'cta'].map((k) => q(k)).filter(Boolean);
    const shapes = [q('forme'), q('forme-2')].filter(Boolean);
    const cards = ['carte-1', 'carte-2', 'carte-3'].map((k) => q(k)).filter(Boolean);
    const sitemap = q('arborescence');
    const sitemapPaths = q('vector', q('group', sitemap));
    const mobilePanel = q('version-mobile');
    const mobileBtn = q('cta-2');
    const dashLen = sitemapPaths ? t.draw(sitemapPaths) : 80;

    t.intro(e, { cursor: r.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    let at = 0.4;
    navLinks.slice(0, 3).forEach((el, idx) => {
      const box = t.box(el);
      r.to(tl, box.cx, box.cy + 2, idx ? 0.4 : 0.8, at);
      at += idx ? 0.4 : 0.8;
      tl.to(el, { attr: { 'fill-opacity': 0.95 }, duration: 0.2 }, at - 0.12);
      if (idx < 2) {
        tl.to(el, { attr: { 'fill-opacity': 0.35 }, duration: 0.25 }, at + 0.25);
      }
    });

    if (navLinks[2]) {
      const targetBox = t.box(navLinks[2]);
      r.click(tl, at + 0.15);
      rip(tl, targetBox.cx, targetBox.cy + 2, at + 0.18);
    }

    at += 0.35;
    tl.to(heroEls, { scaleX: 0.4, transformOrigin: '0% 50%', duration: 0.3, stagger: 0.04 }, at)
      .to(cards, { opacity: 0.3, y: 5, duration: 0.3, stagger: 0.04 }, at)
      .to(shapes, { scale: 0.8, rotation: -20, transformOrigin: '50% 50%', duration: 0.3 }, at)
      .to(heroEls, { scaleX: 1, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, at + 0.4)
      .to(shapes, { scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.8)' }, at + 0.45)
      .to(cards, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.08 }, at + 0.55);

    if (sitemapPaths) {
      tl.fromTo(sitemapPaths, { strokeDashoffset: dashLen }, { strokeDashoffset: 0, duration: 0.9 }, at + 0.2);
    }

    if (mobilePanel) {
      const mb = t.box(mobilePanel);
      r.to(tl, mb.cx, mb.cy + 14, 1, at + 1.5);
      tl.to(mobilePanel, { y: -6, duration: 0.6 }, at + 2.1);
      if (mobileBtn) {
        tl.fromTo(
          mobileBtn,
          { scale: 1, transformOrigin: '50% 50%' },
          { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 },
          at + 2.4,
        );
      }
      tl.to(mobilePanel, { y: 0, duration: 0.8 }, at + 3.2);
    }

    r.to(tl, r.tx, r.ty, 0.9, at + 3.4);
    tl.to({}, { duration: 1 });
    e.loop = tl;

    t.float(e, q('page-2'), 2, 3.2, 0.3);
    t.float(e, q('plan-du-site'), 2, 3.4, 0.6);
    t.float(e, q('score-seo'), 2, 2.8, 1.1);
  },

  design(t, e, o) {
    const q = t.q;
    const curNode = q('curseur');
    if (!curNode) return;
    const cursor = t.cursor(curNode);
    const rip = t.ripple('#FF6A1A', curNode);
    const l1 = q('titre-ligne-1');
    const l2 = q('titre-ligne-2');
    const f1 = q('forme-1');
    const f2 = q('forme-2');
    const f3 = q('forme-3');
    const cta = q('cta');
    const conv = q('carte-conversions');
    const ab = q('carte-a-b-test');
    const curve = q('vector-4', q('courbe'));
    const area = q('vector-3', q('courbe'));
    const dot = q('vector-5', q('courbe'));
    const bar = q('jauge');
    const check = q('coche');
    const varB = q('variante-b');
    const drawLen = curve ? t.draw(curve) : 80;

    t.intro(e, { cursor: cursor.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    if (l1 && l2) {
      const b1 = t.box(l1);
      cursor.to(tl, b1.cx, b1.cy, 0.85, 0.4);
      cursor.click(tl, 1.3);
      tl.fromTo(l2, { scaleX: 0.5, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, 1.5);
    }

    if (f1 && f2 && f3) {
      const bVis = t.box(f2);
      cursor.to(tl, bVis.cx, bVis.cy, 0.8, 2.2);
      tl.to(f1, { x: -5, y: 4, duration: 0.55, transformOrigin: '50% 50%' }, 3.0)
        .to(f2, { scale: 1.15, duration: 0.55, transformOrigin: '50% 50%' }, 3.05)
        .to(f3, { rotation: 30, duration: 0.65, transformOrigin: '50% 50%' }, 3.1)
        .to([f1, f2, f3], { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.7 }, 3.8);
    }

    if (cta) {
      const bCta = t.box(cta);
      cursor.to(tl, bCta.cx, bCta.cy, 0.85, 4.3);
      cursor.click(tl, 5.2);
      rip(tl, bCta.cx, bCta.cy, 5.22);
      tl.to(cta, { scale: 0.94, duration: 0.12, transformOrigin: '50% 50%' }, 5.2)
        .to(cta, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' }, 5.34);
    }

    if (curve) {
      tl.set(curve, { strokeDashoffset: drawLen }, 4.6)
        .to(curve, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.out' }, 5.4);
    }
    if (area) {
      tl.set(area, { opacity: 0 }, 4.6).to(area, { opacity: 1, duration: 0.9 }, 5.7);
    }
    if (dot) {
      tl.fromTo(dot, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' }, 6.4);
    }
    if (bar) {
      tl.fromTo(bar, { scaleX: 0.15, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 1.1, ease: 'expo.out' }, 5.5);
    }
    if (varB && check) {
      tl.fromTo(varB, { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.08, yoyo: true, repeat: 1, duration: 0.2 }, 5.8)
        .fromTo(check, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, 6.0);
    }

    cursor.to(tl, cursor.tx, cursor.ty, 0.8, 6.9);
    tl.to({}, { duration: 1.2 });
    e.loop = tl;

    t.float(e, ab, 3, 2.7, 0);
    t.float(e, conv, 3.5, 3.2, 0.7);
    t.float(e, q('page-arriere'), 2, 3.8, 0.3);
  },

  ecommerce(t, e, o) {
    const q = t.q;
    const curNode = q('curseur');
    if (!curNode) return;
    const cursor = t.cursor(curNode);
    const rip = t.ripple('#FF6A1A', curNode);
    const pCards = ['product-card-1', 'product-card-2', 'product-card-3'].map((k) => q(k)).filter(Boolean);
    const cart = q('cart-drawer');
    const bar = q('payment-bar');
    const checkout = q('checkout-btn');
    const check = q('order-check');

    t.intro(e, { cursor: cursor.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    pCards.forEach((card, idx) => {
      const box = t.box(card);
      cursor.to(tl, box.cx, box.cy, 0.65, 0.5 + idx * 0.9);
      cursor.click(tl, 1.15 + idx * 0.9);
      tl.fromTo(card, { y: 0 }, { y: -4, duration: 0.22, yoyo: true, repeat: 1 }, 1.2 + idx * 0.9);
    });

    if (checkout) {
      const cb = t.box(checkout);
      cursor.to(tl, cb.cx, cb.cy, 0.85, 3.4);
      cursor.click(tl, 4.3);
      rip(tl, cb.cx, cb.cy, 4.32);
      tl.fromTo(checkout, { scale: 1, transformOrigin: '50% 50%' }, { scale: 0.94, duration: 0.14, yoyo: true, repeat: 1 }, 4.3);
    }

    if (bar) {
      tl.fromTo(bar, { scaleX: 0.1, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 1, ease: 'expo.out' }, 4.5);
    }
    if (check) {
      tl.fromTo(check, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, 5.1);
    }

    cursor.to(tl, cursor.tx, cursor.ty, 0.8, 5.8);
    tl.to({}, { duration: 1.2 });
    e.loop = tl;

    t.float(e, cart, 3, 3.1, 0.4);
  },

  apps(t, e, o) {
    const q = t.q;
    const curNode = q('curseur');
    if (!curNode) return;
    const cursor = t.cursor(curNode);
    const kpi = q('kpi-deplace');
    const slot = q('emplacement-vide');
    const bars = t.qa('[data-n^="barre-"]', q('graphique'));
    const curve = q('vector', q('courbe'));
    const gauge = q('jauge-pleine');
    const swKnob = q('bouton', q('interrupteur'));
    const checkPath = q('vector-3', q('case-cochee'));
    const flowLine = q('vector-4', q('flux'));
    const flowNode = q('vector-7', q('flux'));
    const drawLen = checkPath ? t.draw(checkPath) : 30;
    const curveLen = curve ? t.draw(curve) : 60;

    t.intro(e, { cursor: cursor.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    if (kpi && slot) {
      const kb = t.box(kpi);
      const sb = t.box(slot);
      cursor.to(tl, kb.cx, kb.cy, 0.6, 0.3);
      cursor.press(tl, 0.95);
      tl.to(kpi, { x: sb.cx - kb.cx, y: sb.cy - kb.cy, duration: 0.9 }, 1.1)
        .to(slot, { opacity: 0.25, duration: 0.3 }, 1.6);
      cursor.to(tl, sb.cx, sb.cy, 0.9, 1.1);
      cursor.release(tl, 2.0);
    }

    if (bars.length) {
      tl.fromTo(bars, { scaleY: 0.15, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, 2.1);
    }
    if (curve) {
      tl.set(curve, { strokeDashoffset: curveLen }, 2.0).to(curve, { strokeDashoffset: 0, duration: 1.1 }, 2.2);
    }
    if (gauge) {
      tl.fromTo(gauge, { scaleX: 0.1, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 1.0, ease: 'expo.out' }, 2.2);
    }
    if (swKnob && checkPath) {
      tl.to(swKnob, { x: -12, duration: 0.4 }, 3.4)
        .to(checkPath, { strokeDashoffset: drawLen, duration: 0.25 }, 3.45)
        .to(swKnob, { x: 0, duration: 0.4 }, 4.2)
        .to(checkPath, { strokeDashoffset: 0, duration: 0.35 }, 4.35);
    }
    if (flowNode) {
      const fnBox = t.box(flowNode);
      cursor.to(tl, fnBox.cx, fnBox.cy, 0.85, 3.8);
      cursor.click(tl, 4.7);
      tl.fromTo(flowNode, { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.35, duration: 0.2, yoyo: true, repeat: 1 }, 4.72);
    }
    if (kpi && slot) {
      cursor.to(tl, cursor.tx, cursor.ty, 0.9, 5.4);
      tl.to(slot, { opacity: 1, duration: 0.3 }, 5.6)
        .to(kpi, { x: 0, y: 0, duration: 0.9 }, 5.5);
    }

    tl.to({}, { duration: 1.2 });
    e.loop = tl;

    if (flowLine) {
      e.extra.push(o.to(flowLine, { strokeDashoffset: -14, duration: 0.9, ease: 'none', repeat: -1, paused: true }));
    }
    t.float(e, q('composants'), 2.5, 3, 0.3);
    t.float(e, q('parcours-utilisateur'), 2.5, 3.4, 1.0);
  },

  branding(t, e, o) {
    const q = t.q;
    const penNode = q('outil-plume');
    if (!penNode) return;
    const pen = t.cursor(penNode);
    const logoGrp = q('logotype');
    const ring = q('vector-5', logoGrp);
    const bar = q('vector-6', logoGrp);
    const diamond = q('vector-7', logoGrp);
    const nodes = t.qa('circle', q('group-3'));
    const swatches = ['nuancier-nuit', 'nuancier-violet', 'nuancier-rose', 'nuancier-orange']
      .map((k) => q(k))
      .filter(Boolean);
    const ringLen = ring ? t.draw(ring) : 140;

    t.intro(e, { cursor: pen.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    tl.to(logoGrp, { opacity: 0, duration: 0.35 }, 0.7)
      .set(ring, { strokeDashoffset: ringLen }, 1.1)
      .set(bar, { scaleY: 0, transformOrigin: '50% 0%' }, 1.1)
      .set(diamond, { scale: 0, transformOrigin: '50% 50%' }, 1.1)
      .set(logoGrp, { opacity: 1 }, 1.15);

    if (ring) {
      const rb = t.box(ring);
      pen.to(tl, rb.cx, rb.cy - 22, 0.7, 1.0);
      tl.to(ring, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 1.75);
      pen.to(tl, rb.cx + 22, rb.cy, 0.65, 1.75)
        .to(tl, rb.cx, rb.cy + 22, 0.65, 2.4);
    }

    nodes.forEach((nNode, idx) => {
      tl.fromTo(
        nNode,
        { opacity: 0, scale: 0, transformOrigin: '50% 50%' },
        { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' },
        1.8 + idx * 0.25,
      );
    });

    if (bar) {
      const bb = t.box(bar);
      pen.to(tl, bb.cx, bb.y, 0.45, 3.1);
      tl.to(bar, { scaleY: 1, duration: 0.55 }, 3.6);
    }
    if (diamond) {
      const db = t.box(diamond);
      pen.to(tl, db.cx, db.cy, 0.45, 4.2);
      tl.to(diamond, { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 4.65);
    }

    const fanAngles = [-8, -3, 3, 8];
    swatches.forEach((sw, idx) => {
      tl.to(sw, { rotation: fanAngles[idx] ?? 0, x: (idx - 1.5) * 2.5, duration: 0.7, transformOrigin: '50% 100%' }, 5.1 + idx * 0.05)
        .to(sw, { rotation: 0, x: 0, duration: 0.7 }, 6.4);
    });

    pen.to(tl, pen.tx, pen.ty, 0.8, 5.5);
    tl.to({}, { duration: 1.2 });
    e.loop = tl;

    t.float(e, q('specimen-typo'), 3, 2.8, 0.2);
    t.float(e, q('palette'), 2, 3.4, 0.9);
  },

  '3d'(t, e, o) {
    const q = t.q;
    const curNode = q('curseur');
    if (!curNode) return;
    const cursor = t.cursor(curNode);
    const rip = t.ripple('#FFFFFF', curNode);
    const playhead = q('tete-de-lecture');
    const prism = q('objet-anime');
    const ghosts = ['fantome-1', 'fantome-2', 'fantome-3'].map((k) => q(k)).filter(Boolean);
    const sparks = [q('etincelle'), q('etincelle-2')].filter(Boolean);
    const exportBtn = q('export');
    const gStart = q('graduation-0');
    const gEnd = q('graduation-12');

    t.intro(e, { cursor: cursor.el });
    const tl = o.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'power3.inOut', immediateRender: false },
    });

    if (playhead && gStart && gEnd && prism) {
      const bS = t.box(gStart);
      const bE = t.box(gEnd);
      const bP = t.box(playhead);
      const shiftLeft = bS.cx - bP.cx;
      const shiftRight = bE.cx - bP.cx;

      tl.to(playhead, { x: shiftLeft, duration: 0.6 }, 0.4)
        .to(playhead, { x: shiftRight, duration: 3.4, ease: 'none' }, 1.1)
        .to(prism, { rotation: 24, x: -34, y: -12, transformOrigin: '50% 50%', duration: 1.8 }, 1.1)
        .to(prism, { rotation: 0, x: 0, y: 0, duration: 1.6 }, 2.9);

      ghosts.forEach((gNode, idx) => {
        tl.fromTo(gNode, { opacity: 0.15 }, { opacity: 0.75, duration: 0.4, yoyo: true, repeat: 1 }, 1.2 + idx * 0.35);
      });
    }

    if (exportBtn) {
      const eb = t.box(exportBtn);
      cursor.to(tl, eb.cx, eb.cy, 0.8, 3.8);
      cursor.click(tl, 4.7);
      rip(tl, eb.cx, eb.cy, 4.72);
    }

    cursor.to(tl, cursor.tx, cursor.ty, 0.8, 5.2);
    tl.to({}, { duration: 1 });
    e.loop = tl;

    sparks.forEach((sp, idx) => {
      e.extra.push(o.to(sp, { opacity: 0.35, scale: 1.25, duration: 1.2 + 0.3 * idx, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true }));
    });
    t.float(e, q('formats'), 2.5, 3, 0.4);
  },
};

export function mountServiceIllustration(
  host: HTMLElement,
  key: ServiceId,
  svgMarkup: string,
): AskIlluInstance | null {
  host.innerHTML = svgMarkup;
  const svg = host.querySelector('svg');
  if (!svg) return null;
  svg.classList.add('offres-mk_svg');

  const inst: AskIlluInstance & { introSet?: () => void; intro?: (tl: gsap.core.Timeline) => void } = {
    card: host,
    svg,
    loop: null,
    extra: [],
    inView: false,
    on: false,
    ready: false,
    entered: false,
    show: () => {},
    enter: () => undefined,
    set: () => {},
    destroy: () => {
      inst.loop?.kill();
      inst.extra.forEach((tw) => tw.kill());
    },
  };

  try {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const inv = ctm.inverse();
    const helpers: HelperContext = {
      svg,
      top: svg.firstChild,
      q: (name, root) => (root && 'querySelector' in root ? root : svg).querySelector(`[data-n="${name}"]`),
      qa: (sel, root) => Array.from((root && 'querySelectorAll' in root ? root : svg).querySelectorAll(sel)),
      box: (el) => {
        const b = el.getBBox();
        const m = inv.multiply(el.getScreenCTM()!);
        const xs: number[] = [];
        const ys: number[] = [];
        [
          [b.x, b.y],
          [b.x + b.width, b.y],
          [b.x, b.y + b.height],
          [b.x + b.width, b.y + b.height],
        ].forEach((pt) => {
          const p = svg.createSVGPoint();
          p.x = pt[0];
          p.y = pt[1];
          const tr = p.matrixTransform(m);
          xs.push(tr.x);
          ys.push(tr.y);
        });
        const x = Math.min(...xs);
        const y = Math.min(...ys);
        const r = Math.max(...xs);
        const bot = Math.max(...ys);
        return { x, y, w: r - x, h: bot - y, cx: (x + r) / 2, cy: (y + bot) / 2, r, b: bot };
      },
      el: (tag, attrs, parent, before) => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
        node.setAttribute('data-mk-x', '');
        for (const [k, v] of Object.entries(attrs)) {
          node.setAttribute(k, String(v));
        }
        const target = before?.parentElement || parent || svg.firstElementChild;
        if (target) {
          if (before && before.parentElement === target) target.insertBefore(node, before);
          else target.appendChild(node);
        }
        return node;
      },
      cursor: (el, anchor) => {
        const bx = helpers.box(el);
        const tx = anchor ? anchor[0] : bx.x;
        const ty = anchor ? anchor[1] : bx.y;
        gsap.set(el, {
          transformOrigin: anchor
            ? `${((anchor[0] - bx.x) / bx.w) * 100}% ${((anchor[1] - bx.y) / bx.h) * 100}%`
            : '0% 0%',
        });
        const api = {
          el,
          tx,
          ty,
          to: (tl: gsap.core.Timeline, x: number, y: number, dur: number, pos: number, ease?: string) => {
            tl.to(el, { x: x - tx, y: y - ty, duration: dur, ease: ease || 'power3.inOut' }, pos);
            return api;
          },
          press: (tl: gsap.core.Timeline, pos: number) => {
            tl.to(el, { scale: 0.84, duration: 0.12, ease: 'power2.out' }, pos);
            return api;
          },
          release: (tl: gsap.core.Timeline, pos: number) => {
            tl.to(el, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, pos);
            return api;
          },
          click: (tl: gsap.core.Timeline, pos: number) => {
            api.press(tl, pos);
            api.release(tl, pos + 0.13);
            return api;
          },
        };
        return api;
      },
      ripple: (color, before) => {
        const g = helpers.el('g', { opacity: 0 }, svg.firstElementChild, before);
        const c1 = helpers.el('circle', { r: 2, stroke: color, 'stroke-width': 1.5, fill: 'none', 'stroke-opacity': 0.9 }, g);
        const c2 = helpers.el('circle', { r: 2, stroke: color, 'stroke-width': 1, fill: 'none', 'stroke-opacity': 0.45 }, g);
        return (tl, x, y, pos) => {
          tl.set([c1, c2], { attr: { cx: x, cy: y, r: 2 } }, pos)
            .set(g, { opacity: 1 }, pos)
            .to(c1, { attr: { r: 9 }, duration: 0.5, ease: 'power2.out' }, pos)
            .to(c2, { attr: { r: 17 }, duration: 0.7, ease: 'power2.out' }, pos + 0.04)
            .to(g, { opacity: 0, duration: 0.45, ease: 'power1.in' }, pos + 0.3);
        };
      },
      len: (el) => {
        try {
          return (el as SVGGeometryElement).getTotalLength();
        } catch {
          return 100;
        }
      },
      draw: (el) => {
        const l = helpers.len(el) + 1;
        gsap.set(el, { strokeDasharray: l, strokeDashoffset: 0 });
        return l;
      },
      intro: (instance, opts) => {
        const children = Array.from(svg.firstElementChild?.children || []).filter(
          (ch) => ch.tagName !== 'defs' && !ch.hasAttribute('data-mk-x') && ch !== opts?.cursor,
        );
        const cur = opts?.cursor;
        (instance as typeof inst).introSet = () => {
          gsap.set(children, { autoAlpha: 0, y: 18, scale: 0.94, transformOrigin: '50% 50%' });
          if (cur) gsap.set(cur, { autoAlpha: 0 });
        };
        (instance as typeof inst).intro = (tl) => {
          tl.to(children, { autoAlpha: 1, y: 0, scale: 1, duration: 1.0, stagger: 0.06, ease: 'expo.out' }, 0);
          if (cur) {
            tl.fromTo(cur, { autoAlpha: 0, x: 20, y: 16 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.8, ease: 'power3.out' }, 0.45);
          }
          opts?.then?.(tl);
        };
      },
      float: (instance, el, dist, dur, delay, rot) => {
        if (!el) return;
        const cfg: gsap.TweenVars = {
          y: `-=${dist}`,
          duration: dur,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: delay || 0,
          paused: true,
        };
        if (rot) {
          cfg.rotation = `+=${rot}`;
          cfg.transformOrigin = '50% 50%';
        }
        instance.extra.push(gsap.to(el, cfg));
      },
    };

    builders[key]?.(helpers, inst, gsap);
  } catch (err) {
    console.warn('Nexora service illustration mount warning:', key, err);
  }

  inst.introSet?.();
  inst.set = (active: boolean) => {
    if (!inst.ready || active === inst.on) return;
    inst.on = active;
    [inst.loop, ...inst.extra].forEach((anim) => {
      if (!anim) return;
      if (active) anim.play();
      else anim.pause();
    });
  };
  inst.show = () => {
    if (inst.entered) return;
    inst.entered = true;
    const tl = gsap.timeline({ paused: true });
    inst.intro?.(tl);
    tl.progress(1);
    tl.kill();
    inst.ready = true;
    inst.set(inst.inView !== false);
  };
  inst.enter = (delay = 0, onComplete) => {
    if (inst.entered) return undefined;
    inst.entered = true;
    const tl = gsap.timeline({
      delay,
      onComplete: () => {
        inst.ready = true;
        inst.set(inst.inView !== false);
        onComplete?.();
      },
    });
    inst.intro?.(tl);
    return tl;
  };

  return inst;
}

export function mountProcessAnimation(
  stepKey: ProcessStep['key'],
  svg: SVGSVGElement,
): () => void {
  const q = (name: string) => svg.querySelector<SVGElement>(`[data-n="${name}"]`);
  const timelines: gsap.core.Timeline[] = [];

  try {
    if (stepKey === 'discover') {
      const mainTl = gsap.timeline({ repeat: -1, paused: true });
      const waves = Array.from(svg.querySelectorAll<SVGElement>('[data-n^="onde-"]'));
      gsap.set(waves, { transformOrigin: '50% 100%' });
      const waveTl = gsap.timeline({ repeat: -1, paused: true });
      waves.forEach((w, idx) => {
        waveTl.to(w, { scaleY: () => 0.4 + 1.2 * Math.random(), duration: 0.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, idx * 0.06);
      });

      const points = [1, 2, 3, 4].map((i) => q(`point-${i}`)).filter(Boolean) as SVGElement[];
      const checks = [1, 2, 3, 4].map((i) => q(`coche-${i}`)).filter(Boolean) as SVGElement[];
      gsap.set(checks, { transformOrigin: '50% 50%' });
      mainTl.set(checks, { scale: 0, opacity: 0 }).set(points, { opacity: 0.35 });
      points.forEach((pt, idx) => {
        mainTl.to(pt, { opacity: 1, duration: 0.35 }, 0.4 + 0.7 * idx);
        if (checks[idx]) {
          mainTl.to(checks[idx], { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.5)' }, 0.65 + 0.7 * idx);
        }
      });
      mainTl.to({}, { duration: 1.5 });
      timelines.push(mainTl, waveTl);
    } else if (stepKey === 'design') {
      const trace = q('trace') as SVGGeometryElement | null;
      const cursor = q('curseur-humain');
      const sel = q('selection');
      const formats = [1, 2, 3].map((i) => q(`format-${i}`)).filter(Boolean) as SVGElement[];
      const tokens = q('ia');
      const approved = q('valide');
      if (trace && cursor) {
        const total = trace.getTotalLength();
        gsap.set(trace, { strokeDasharray: total, strokeDashoffset: total });
        const tl = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.6 });
        tl.set(formats, { opacity: 0, x: -16 })
          .set([tokens, approved].filter(Boolean), { opacity: 0, y: 6 })
          .set(sel, { opacity: 0 })
          .to(trace, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.3)
          .to(sel, { opacity: 1, duration: 0.3 }, 1.6)
          .to(tokens, { opacity: 1, y: 0, duration: 0.35 }, 1.8)
          .to(formats, { opacity: 1, x: 0, duration: 0.5, stagger: 0.14, ease: 'power2.out' }, 2.0)
          .to(cursor, { x: 40, y: -22, duration: 0.7 }, 2.7)
          .to(approved, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }, 3.3)
          .to({}, { duration: 1.3 })
          .to([...formats, tokens, approved, sel].filter(Boolean), { opacity: 0, duration: 0.35 }, 4.8)
          .to(trace, { strokeDashoffset: total, duration: 0.35 }, 4.8);
        timelines.push(tl);
      }
    } else if (stepKey === 'develop') {
      const trace = q('trace') as SVGGeometryElement | null;
      const mods = [1, 2, 3].map((i) => q(`module-${i}`)).filter(Boolean) as SVGElement[];
      const qaBadge = q('qa-badge');
      const tl = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.8 });
      if (trace) {
        const len = trace.getTotalLength();
        tl.set(trace, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(trace, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.8);
      }
      tl.fromTo(mods, { y: 8, opacity: 0.45 }, { y: 0, opacity: 1, stagger: 0.2, duration: 0.5 }, 0.2);
      if (qaBadge) {
        tl.fromTo(qaBadge, { scale: 0.94, opacity: 0.4, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 1.8);
      }
      tl.to({}, { duration: 1.6 });
      timelines.push(tl);
    } else if (stepKey === 'launch') {
      const liveBadge = q('en-ligne');
      const curve = q('courbe') as SVGGeometryElement | null;
      const area = q('aire');
      const pt = q('point');
      const cursor = q('curseur');
      const footerBar = q('retours');
      if (curve) {
        const len = curve.getTotalLength();
        const tl = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.8 });
        tl.set(liveBadge, { opacity: 0, y: -10 })
          .set(curve, { strokeDasharray: len, strokeDashoffset: len })
          .set([area, pt].filter(Boolean), { opacity: 0 })
          .to(liveBadge, { opacity: 1, y: 0, duration: 0.55, ease: 'back.out(2)' }, 0.3)
          .to(curve, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.out' }, 0.7)
          .to(area, { opacity: 1, duration: 0.9 }, 1.0)
          .to(pt, { opacity: 1, duration: 0.3 }, 2.1);
        if (cursor && footerBar) {
          tl.to(cursor, { x: -45, y: 12, duration: 0.8 }, 2.4)
            .to(footerBar, { scale: 0.98, transformOrigin: '50% 50%', duration: 0.14, yoyo: true, repeat: 1 }, 3.2)
            .to(cursor, { x: 0, y: 0, duration: 0.7 }, 3.6);
        }
        tl.to({}, { duration: 1.2 });
        timelines.push(tl);
      }
    }
  } catch (err) {
    console.warn('Process SVG animation warning:', stepKey, err);
  }

  const card = svg.closest('.home-method_card') || svg;
  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries[0]?.isIntersecting ?? false;
      timelines.forEach((tl) => (visible ? tl.play() : tl.pause()));
    },
    { threshold: 0.05 },
  );
  io.observe(card);

  return () => {
    io.disconnect();
    timelines.forEach((tl) => tl.kill());
  };
}

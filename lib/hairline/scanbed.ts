export interface HairlinePoint2D {
  0: number;
  1: number;
}

export interface HairlineSpring {
  x: number;
  t: number;
  v: number;
}

export interface HairlineSolid {
  g: SVGGElement;
  sil: SVGPathElement;
  cr: SVGPathElement;
}

export interface HairlineDisposer {
  add: (fn: () => void) => void;
  on: (target: EventTarget, type: string, fn: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => void;
  dispose: () => void;
}

export type HairlineProj = (x: number, y: number, z: number) => [number, number];
export type HairlineRing = Array<{ u: number; v: number; nu: number; nv: number }>;

export interface HairlineKernel {
  Cam: (azDeg: number, k: number, S: number) => Record<string, unknown>;
  clamp: (v: number, a: number, b: number) => number;
  facing: (C: Record<string, unknown>) => (sample: { nu: number; nv: number }) => boolean;
  fit: (C: Record<string, unknown>, points: Array<[number, number, number]>, cx: number, cy: number) => void;
  lerp: (a: number, b: number, t: number) => number;
  open: (points: Array<[number, number]>) => string;
  poly: (points: Array<[number, number]>) => string;
  prism: (
    P: HairlineProj,
    front: (sample: { nu: number; nv: number }) => boolean,
    ring: HairlineRing,
    inner: HairlineRing,
    z0: number,
    z1: number,
  ) => { sil: string; crease: string };
  proj: (C: Record<string, unknown>) => HairlineProj;
  ringAt: (P: HairlineProj, ring: HairlineRing, z: number) => Array<[number, number]>;
  rings: (x0: number, y0: number, x1: number, y1: number, r: number, b: number) => [HairlineRing, HairlineRing];
  rrect: (u0: number, v0: number, u1: number, v1: number, r: number, n?: number) => HairlineRing;
  seg: (a: [number, number], b: [number, number]) => string;
  spring: (x: number, opts?: { k?: number; c?: number; m?: number; eps?: number }) => HairlineSpring;
  stepS: (sp: HairlineSpring, dt: number) => boolean;
  unproj: (C: Record<string, unknown>, sx: number, sy: number, z: number) => [number, number];
  disposer: () => HairlineDisposer;
  mk: <K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number>,
    parent: Element,
  ) => SVGElementTagNameMap[K];
  place: (el: Element, point: [number, number]) => void;
  pointer: (
    stage: HTMLElement,
    handlers: {
      move: (point: [number, number]) => void;
      down?: (point: [number, number]) => void;
      leave: () => void;
    },
  ) => () => void;
  put: (solid: HairlineSolid, paths: { sil: string; crease: string }) => void;
  reflect: (
    svg: SVGSVGElement,
    parent: Element,
    P: HairlineProj,
    front: (sample: { nu: number; nv: number }) => boolean,
    ring: HairlineRing,
    z0: number,
    depth: number,
  ) => void;
  register: (
    stage: HTMLElement,
    tick: (dt: number, now: number) => boolean,
  ) => { wake: () => void; unregister: () => void };
  solid: (parent: Element) => HairlineSolid;
  inject: (root: Document) => void;
  tour: (
    stage: HTMLElement,
    stops: ReadonlyArray<[number, number] | null>,
    onStop?: (index: number) => void,
  ) => { stop: () => void };
}

declare global {
  interface Window {
    HL?: HairlineKernel;
  }
}

export const SCANBED_TOUR: ReadonlyArray<[number, number] | null> = [
  [156, 144],
  [202, 168],
  [252, 194],
  null,
];

let kernelPromise: Promise<HairlineKernel> | null = null;

export function loadHairlineKernel(): Promise<HairlineKernel> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Hairline kernel requires a browser DOM.'));
  }
  if (window.HL) return Promise.resolve(window.HL);
  if (kernelPromise) return kernelPromise;

  kernelPromise = new Promise<HairlineKernel>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-hairline-kernel]');
    if (existing) {
      if (window.HL) {
        resolve(window.HL);
        return;
      }
      existing.addEventListener('load', () => {
        if (window.HL) resolve(window.HL);
        else reject(new Error('Hairline kernel failed to initialize.'));
      }, { once: true });
      existing.addEventListener('error', () => {
        kernelPromise = null;
        reject(new Error('Could not load Hairline kernel.'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = '/hairline/kernel.js';
    script.async = true;
    script.dataset.hairlineKernel = 'true';
    script.onload = () => {
      if (window.HL) resolve(window.HL);
      else {
        kernelPromise = null;
        reject(new Error('Hairline kernel loaded without HL global.'));
      }
    };
    script.onerror = () => {
      kernelPromise = null;
      reject(new Error('Could not load /hairline/kernel.js.'));
    };
    document.head.appendChild(script);
  });

  return kernelPromise;
}

const W = 144;
const D = 100;
const H = 16;
const R = 10;
const INSET = 1.8;
const BX0 = 12;
const BY0 = 12;
const BX1 = 132;
const BY1 = 88;
const SX0 = 20;
const SY0 = 18;
const SX1 = 124;
const SY1 = 82;
const CY0 = 13;
const CY1 = 87;
const CAR_Z0 = H + 2.4;
const CAR_Z1 = H + 8.6;
const REST_U = 0.12;

export function mountScanbed(
  HL: HairlineKernel,
  host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } },
  initialCarWidth = 13,
) {
  const { stage, svg, read } = host;
  const {
    Cam, clamp, facing, fit, lerp, open, poly, prism, proj, ringAt, rings, rrect,
    seg, spring, stepS, unproj, disposer, mk, place, pointer, put, reflect,
    register, solid,
  } = HL;

  const bag = disposer();
  let carW = initialCarWidth;

  const C = Cam(45, 0.5, 1.66);
  fit(
    C,
    [[0, 0, 0], [W, 0, 0], [0, D, 0], [W, D, 0], [0, 0, CAR_Z1], [W, D, CAR_Z1]],
    200,
    166,
  );
  const P = proj(C);
  const front = facing(C);

  const g = mk('g', {}, svg);
  const [outer, inner] = rings(0, 0, W, D, R, INSET);
  reflect(svg, g, P, front, outer, 0, 12);
  put(solid(g), prism(P, front, outer, inner, 0, H));

  mk('path', { d: poly(ringAt(P, rrect(BX0, BY0, BX1, BY1, 5, 6), H)), class: 'nf lo' }, g);
  for (const ry of [26, 74]) {
    mk('path', { d: open([P(BX0 + 4, ry, H), P(BX1 - 4, ry, H)]), class: 'nf dash' }, g);
  }

  const [sr, si] = rings(SX0, SY0, SX1, SY1, 3.2, 1.0);
  put(solid(g), prism(P, front, sr, si, H + 0.3, H + 1.9));
  mk('path', { d: seg(P(SX0 + 9, SY0 + 11, H + 1.9), P(SX0 + 54, SY0 + 11, H + 1.9)), class: 'nf' }, g);
  for (const ry of [SY0 + 21, SY0 + 30, SY0 + 39, SY0 + 48]) {
    mk('path', { d: seg(P(SX0 + 9, ry, H + 1.9), P(SX1 - 11, ry, H + 1.9)), class: 'nf lo' }, g);
  }

  const car = solid(g);
  const dots = [0, 1, 2, 3].map((k) => {
    const dot = mk('circle', { r: 1.4, class: k === 0 ? 'dot' : 'dot m' }, g);
    place(dot, P(W - 36 + k * 7, D - 5.5, H));
    return dot;
  });

  const minX = BX0 + 4;
  const maxX = () => BX1 - 4 - carW;
  const restX = () => lerp(minX, maxX(), REST_U);
  const sp = spring(restX(), { eps: 0.04 });
  let drawnX = Number.NaN;
  let drawnW = Number.NaN;
  let active = false;

  function drawCarriage(x: number) {
    if (x === drawnX && carW === drawnW) return;
    drawnX = x;
    drawnW = carW;
    const [cr, ci] = rings(x, CY0, x + carW, CY1, 2.8, 1.1);
    put(car, prism(P, front, cr, ci, CAR_Z0, CAR_Z1));
  }

  const loop = register(stage, (dt) => {
    const moving = stepS(sp, dt);
    drawCarriage(sp.x);
    return moving;
  });
  bag.add(loop.unregister);

  function setState(on: boolean, x: number) {
    active = on;
    sp.t = on ? clamp(x - carW / 2, minX, maxX()) : restX();
    car.sil.classList.toggle('hi', on);
    dots[0].setAttribute('class', on ? 'dot m' : 'dot');
    if (on) {
      const span = Math.max(1, maxX() - minX);
      const pass = clamp(Math.round(((sp.t - minX) / span) * 11) + 1, 1, 12);
      read.textContent = `pass ${String(pass).padStart(2, '0')}`;
    } else {
      read.textContent = 'rest';
    }
    loop.wake();
  }

  bag.add(
    pointer(stage, {
      move: (p) => {
        const w = unproj(C, p[0], p[1], H);
        if (w[0] < -6 || w[0] > W + 6 || w[1] < -6 || w[1] > D + 6) {
          if (active) setState(false, restX());
          return;
        }
        setState(true, w[0]);
      },
      leave: () => setState(false, restX()),
    }),
  );
  bag.add(() => svg.replaceChildren());

  return {
    set: (v: number) => {
      carW = v;
      drawnW = Number.NaN;
      sp.t = active ? clamp(sp.t, minX, maxX()) : restX();
      loop.wake();
    },
    destroy: bag.dispose,
  };
}

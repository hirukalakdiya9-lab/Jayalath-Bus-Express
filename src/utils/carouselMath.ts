/**
 * Pure carousel math, easing curves, and dynamic room gradient interpolation
 * inspired by the HalvenMotos paint carousel and VANTA R wipe transitions.
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export const GRADIENT_STOPS: ReadonlyArray<{ frac: number; amount: number }> = [
  { frac: 0.0, amount: -0.34 },
  { frac: 0.086, amount: -0.26 },
  { frac: 0.148, amount: -0.2 },
  { frac: 0.247, amount: -0.08 },
  { frac: 0.306, amount: 0 },
  { frac: 0.37, amount: 0.08 },
  { frac: 0.469, amount: 0.21 },
  { frac: 0.556, amount: 0.36 },
  { frac: 0.654, amount: 0.53 },
  { frac: 0.753, amount: 0.66 },
  { frac: 0.864, amount: 0.755 },
  { frac: 1.0, amount: 0.82 },
];

export const CAROUSEL_DURATION_MS = 1400;
export const AUTOPLAY_HOLD_MS = 3600;
export const SIDE_SCALE = 0.596774;

/** Evaluates cubic-bezier(p1x, p1y, p2x, p2y) via bisection (24 iterations). */
export function cubicBezier(
  x: number,
  p1x = 0.51,
  p1y = 0.0,
  p2x = 0.0,
  p2y = 0.98
): number {
  const clamped = Math.max(0, Math.min(1, x));
  if (clamped === 0 || clamped === 1) return clamped;

  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * p1x + 3 * (1 - t) * t * t * p2x + t * t * t;
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * p1y + 3 * (1 - t) * t * t * p2y + t * t * t;

  let lo = 0;
  let hi = 1;
  let mid = clamped;
  for (let i = 0; i < 24; i++) {
    mid = (lo + hi) * 0.5;
    if (sampleX(mid) < clamped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return sampleY(mid);
}

/** Inverse of the carousel bezier curve (used for smooth drag release continuation). */
export function inverseCubicBezier(
  y: number,
  p1x = 0.51,
  p1y = 0.0,
  p2x = 0.0,
  p2y = 0.98
): number {
  const clamped = Math.max(0, Math.min(1, y));
  if (clamped === 0 || clamped === 1) return clamped;

  let lo = 0;
  let hi = 1;
  let mid = clamped;
  for (let i = 0; i < 24; i++) {
    mid = (lo + hi) * 0.5;
    if (cubicBezier(mid, p1x, p1y, p2x, p2y) < clamped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return mid;
}

/** VANTA R measured wipe table easing. */
const WIPE_TABLE: ReadonlyArray<[number, number]> = [
  [0, 0],
  [0.03, 0.03],
  [0.086, 0.26],
  [0.157, 0.53],
  [0.229, 0.68],
  [0.3, 0.77],
  [0.371, 0.85],
  [0.443, 0.895],
  [0.57, 0.945],
  [0.72, 0.975],
  [1, 1],
];

export function wipeEase(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  for (let i = 0; i < WIPE_TABLE.length - 1; i++) {
    const [t0, y0] = WIPE_TABLE[i];
    const [t1, y1] = WIPE_TABLE[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return y0 + (y1 - y0) * f;
    }
  }
  return 1;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToCss({ r, g, b }: RGB): string {
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

export function shadeOrTint(color: RGB, amount: number): RGB {
  if (amount < 0) {
    const factor = 1 + amount;
    return {
      r: Math.max(0, Math.min(255, Math.round(color.r * factor))),
      g: Math.max(0, Math.min(255, Math.round(color.g * factor))),
      b: Math.max(0, Math.min(255, Math.round(color.b * factor))),
    };
  }
  return mixRgb(color, { r: 255, g: 255, b: 255 }, amount);
}

/** Wraps any unbounded integer index safely into [0, count). */
export function modIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/** Computes the exact blended RGB color for a fractional carousel position. */
export function interpolateColorAtPos(pos: number, hexColors: string[]): RGB {
  const count = hexColors.length;
  const baseIdx = Math.floor(pos);
  const frac = pos - baseIdx;
  const c0 = hexToRgb(hexColors[modIndex(baseIdx, count)]);
  const c1 = hexToRgb(hexColors[modIndex(baseIdx + 1, count)]);
  return mixRgb(c0, c1, frac);
}

/** Builds the HalvenMotos 12-stop vertical CSS linear-gradient string. */
export function buildHeroGradient(baseColor: RGB): string {
  const stops = GRADIENT_STOPS.map(({ frac, amount }) => {
    const stopRgb = shadeOrTint(baseColor, amount);
    return `${rgbToCss(stopRgb)} ${(frac * 100).toFixed(1)}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

export interface SlideVisualTransform {
  offset: number;
  amount: number;
  scale: number;
  translateXPercent: number;
  translateYPercent: number;
  blurPx: number;
  opacity: number;
  zIndex: number;
}

/**
 * Computes position, scale, vertical rise (keeping ground center aligned),
 * blur, opacity, and z-index for a bus slide relative to carousel `pos`.
 */
export function computeSlideTransform(
  slideOffset: number,
  sideBlurPx = 4.5
): SlideVisualTransform {
  const absO = Math.abs(slideOffset);
  const t = Math.min(1, absO);
  const scale = 1 + (SIDE_SCALE - 1) * t;
  // Subtle upward lift as the bus shrinks to the side, matching HalvenMotos ground-line math
  const translateYPercent = t === 0 ? 0 : -12 * t;
  const translateXPercent = slideOffset * 76;
  const blurPx = sideBlurPx * t;
  const opacity = absO > 1.85 ? 0 : absO > 1.2 ? Math.max(0, 1 - (absO - 1.2) / 0.65) : 1;
  const zIndex = Math.round(100 - absO * 30);

  return {
    offset: slideOffset,
    amount: t,
    scale,
    translateXPercent,
    translateYPercent,
    blurPx,
    opacity,
    zIndex,
  };
}

/** Circle-reveal interpolation in log space (matching VANTA R measured reel radii). */
export function interpolateLogRadius(
  tNorm: number,
  points: ReadonlyArray<[number, number]>
): number {
  const t = Math.max(0, Math.min(1, tNorm));
  const maxT = points[points.length - 1][0];
  const targetT = t * maxT;
  for (let i = 0; i < points.length - 1; i++) {
    const [t0, r0] = points[i];
    const [t1, r1] = points[i + 1];
    if (targetT >= t0 && targetT <= t1) {
      const f = (targetT - t0) / Math.max(0.0001, t1 - t0);
      const logR = Math.log(Math.max(0.5, r0)) + (Math.log(Math.max(0.5, r1)) - Math.log(Math.max(0.5, r0))) * f;
      return Math.exp(logR);
    }
  }
  return points[points.length - 1][1];
}

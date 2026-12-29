/**
 * Pure math and state transition helpers decoupled from DOM / Three.js
 * so they can be verified deterministically with node:test.
 */

export interface ParallaxState {
  glassY: number;
  glassTiltX: number;
  glassRotYOffset: number;
  cameraZ: number;
  fruitSpread: number;
  ambientDriftSpeed: number;
}

export interface InspectionOffsets {
  glassY: number;
  glassOpacityScale: number;
  liquidY: number;
  iceY: number;
  garnishY: number;
  garnishX: number;
  fruitRadiusScale: number;
}

export function wrapFlavorIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function getNextFlavorIndex(current: number, total: number): number {
  return wrapFlavorIndex(current + 1, total);
}

export function getPrevFlavorIndex(current: number, total: number): number {
  return wrapFlavorIndex(current - 1, total);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Frame-rate independent exponential damping.
 */
export function dampValue(
  current: number,
  target: number,
  lambda: number,
  dt: number,
): number {
  const factor = 1 - Math.exp(-lambda * Math.max(0, dt));
  return lerp(current, target, factor);
}

/**
 * Determines whether a touch/pointer drag qualifies as a horizontal flavor swipe.
 */
export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  thresholdPx = 56,
): 'next' | 'prev' | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX < thresholdPx) return null;
  // Require horizontal intent to clearly beat vertical scrolling intent
  if (absX < absY * 1.35) return null;
  return deltaX < 0 ? 'next' : 'prev';
}

/**
 * Maps normalized vertical scroll progress (0..1) into smooth 3D parallax targets.
 */
export function computeParallaxOffsets(scrollProgress: number): ParallaxState {
  const p = clamp(scrollProgress, 0, 1);
  return {
    glassY: lerp(0.08, -0.34, p) + Math.sin(p * Math.PI) * 0.16,
    glassTiltX: lerp(0.04, 0.24, p),
    glassRotYOffset: p * Math.PI * 0.9,
    cameraZ: lerp(5.9, 6.8, Math.sin(p * Math.PI)),
    fruitSpread: lerp(1.0, 1.32, p),
    ambientDriftSpeed: lerp(1.0, 1.65, p),
  };
}

/**
 * Smoothly maps normalized vertical scroll progress (0..1) to an exploded-view
 * intensity so the 3D drink separates into its ingredient layers as you scroll down.
 */
export function computeScrollExplodeAmount(scrollProgress: number): number {
  const p = clamp(scrollProgress, 0, 1);
  if (p <= 0.03) return 0;
  if (p < 0.22) {
    const t = (p - 0.03) / (0.22 - 0.03);
    return t * t * (3 - 2 * t);
  }
  if (p <= 0.68) return 1;
  const t = (p - 0.68) / (1 - 0.68);
  return lerp(1, 0.52, t * t * (3 - 2 * t));
}

/**
 * Computes exploded-view layer offsets for inspecting the 3D drink ingredients.
 * inspectAmount ranges cleanly from 0 (assembled) to 1 (fully exploded).
 */
export function computeInspectionOffsets(
  inspectAmount: number,
): InspectionOffsets {
  const t = clamp(inspectAmount, 0, 1);
  // Smooth cubic ease
  const ease = t * t * (3 - 2 * t);
  return {
    glassY: lerp(0, -0.78, ease),
    glassOpacityScale: lerp(1, 0.48, ease),
    liquidY: lerp(0, -0.02, ease),
    iceY: lerp(0, 0.68, ease),
    garnishY: lerp(0, 1.14, ease),
    garnishX: lerp(0, 0.3, ease),
    fruitRadiusScale: lerp(1, 1.46, ease),
  };
}

/**
 * Parses a #rrggbb hex color into [r, g, b] integers 0..255.
 */
export function parseHexRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(normalized, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Smoothly blends two #rrggbb colors and returns lowercase #rrggbb.
 */
export function interpolateColorHex(
  hexA: string,
  hexB: string,
  t: number,
): string {
  const u = clamp(t, 0, 1);
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  const r = Math.round(lerp(r1, r2, u));
  const g = Math.round(lerp(g1, g2, u));
  const b = Math.round(lerp(b1, b2, u));
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Second-order damped harmonic oscillator step used for liquid slosh and glass recoil.
 */
export function stepSloshSpring(
  angle: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): { angle: number; velocity: number } {
  const safeDt = clamp(dt, 0.001, 0.05);
  const force = (target - angle) * stiffness;
  const nextVelocity = (velocity + force * safeDt) * Math.exp(-damping * safeDt);
  const nextAngle = clamp(angle + nextVelocity * safeDt, -0.45, 0.45);
  return { angle: nextAngle, velocity: nextVelocity };
}

/**
 * Computes decaying concentric ripple wave amplitude triggered by user touch/tap.
 */
export function computeRippleHeight(
  distanceFromCenter: number,
  rippleAgeSec: number,
  strength: number,
): number {
  if (rippleAgeSec <= 0 || rippleAgeSec > 2.4 || strength <= 0.001) return 0;
  const waveRadius = rippleAgeSec * 1.45;
  const band = Math.exp(-Math.pow((distanceFromCenter - waveRadius) * 4.5, 2));
  const decay = Math.exp(-rippleAgeSec * 2.1);
  return Math.sin((distanceFromCenter - waveRadius) * 18) * band * decay * strength;
}


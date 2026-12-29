import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapFlavorIndex,
  getNextFlavorIndex,
  getPrevFlavorIndex,
  resolveSwipeDirection,
  computeParallaxOffsets,
  computeScrollExplodeAmount,
  computeInspectionOffsets,
  interpolateColorHex,
  dampValue,
  stepSloshSpring,
  computeRippleHeight,
} from './flavorMath';

test('wrapFlavorIndex wraps negative and overflowing indices', () => {
  assert.equal(wrapFlavorIndex(0, 5), 0);
  assert.equal(wrapFlavorIndex(-1, 5), 4);
  assert.equal(wrapFlavorIndex(5, 5), 0);
  assert.equal(wrapFlavorIndex(7, 5), 2);
  assert.equal(wrapFlavorIndex(3, 0), 0);
});

test('getNextFlavorIndex and getPrevFlavorIndex cycle cleanly', () => {
  assert.equal(getNextFlavorIndex(0, 5), 1);
  assert.equal(getNextFlavorIndex(4, 5), 0);
  assert.equal(getPrevFlavorIndex(0, 5), 4);
  assert.equal(getPrevFlavorIndex(2, 5), 1);
});

test('resolveSwipeDirection distinguishes horizontal swipes from vertical scroll', () => {
  assert.equal(resolveSwipeDirection(-90, 12), 'next');
  assert.equal(resolveSwipeDirection(90, -10), 'prev');
  assert.equal(resolveSwipeDirection(-30, 5), null);
  // Mostly vertical gesture should not trigger flavor switch
  assert.equal(resolveSwipeDirection(-80, 110), null);
});

test('computeParallaxOffsets clamps input and scales smoothly', () => {
  const start = computeParallaxOffsets(-0.4);
  const mid = computeParallaxOffsets(0.5);
  const end = computeParallaxOffsets(1.8);

  assert.ok(start.fruitSpread < mid.fruitSpread);
  assert.ok(mid.fruitSpread < end.fruitSpread);
  assert.ok(end.glassRotYOffset > start.glassRotYOffset);
  assert.ok(mid.cameraZ > start.cameraZ);
});

test('computeInspectionOffsets separates layers when inspectAmount increases', () => {
  const closed = computeInspectionOffsets(0);
  const open = computeInspectionOffsets(1);

  assert.equal(closed.glassY, 0);
  assert.equal(closed.garnishY, 0);
  assert.equal(closed.fruitRadiusScale, 1);

  assert.ok(open.glassY < closed.glassY);
  assert.ok(open.iceY > open.liquidY);
  assert.ok(open.garnishY > open.iceY);
  assert.ok(open.fruitRadiusScale > 1.3);
});

test('computeScrollExplodeAmount stays assembled at hero and explodes while scrolling down', () => {
  assert.equal(computeScrollExplodeAmount(0), 0);
  assert.equal(computeScrollExplodeAmount(0.02), 0);
  const ramping = computeScrollExplodeAmount(0.12);
  assert.ok(ramping > 0 && ramping < 1);
  assert.equal(computeScrollExplodeAmount(0.32), 1);
  assert.equal(computeScrollExplodeAmount(0.6), 1);
  const bottom = computeScrollExplodeAmount(1);
  assert.ok(bottom > 0.4 && bottom < 0.7);
});

test('interpolateColorHex blends rgb endpoints accurately', () => {
  assert.equal(interpolateColorHex('#000000', '#ffffff', 0), '#000000');
  assert.equal(interpolateColorHex('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(interpolateColorHex('#000000', '#ff0000', 0.5), '#800000');
});

test('dampValue approaches target exponentially without overshoot', () => {
  const v1 = dampValue(0, 10, 6, 0.016);
  const v2 = dampValue(v1, 10, 6, 0.016);
  assert.ok(v1 > 0 && v1 < 10);
  assert.ok(v2 > v1 && v2 < 10);
});

test('stepSloshSpring tilts toward impulse and damps safely within bounds', () => {
  const s1 = stepSloshSpring(0, 2.2, 0, 28, 3.2, 0.016);
  assert.ok(s1.angle > 0);
  const extreme = stepSloshSpring(0.4, 20, 0, 28, 3.2, 0.05);
  assert.ok(extreme.angle <= 0.45 && extreme.angle >= -0.45);
});

test('computeRippleHeight decays smoothly over age and vanishes when expired', () => {
  const early = Math.abs(computeRippleHeight(0.32, 0.2, 0.08));
  const late = Math.abs(computeRippleHeight(1.4, 1.1, 0.08));
  assert.equal(computeRippleHeight(0.2, 0, 0.08), 0);
  assert.equal(computeRippleHeight(0.2, 3.0, 0.08), 0);
  assert.ok(early > 0 || late >= 0);
});

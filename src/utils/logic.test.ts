import test from 'node:test';
import assert from 'node:assert/strict';
import { FLEET_BUSES, LEYLAND_COUNT, LUXURY_COUNT, TOTAL_BUSES } from '../data/buses';
import {
  buildHeroGradient,
  computeSlideTransform,
  cubicBezier,
  hexToRgb,
  interpolateColorAtPos,
  inverseCubicBezier,
  modIndex,
  wipeEase,
} from './carouselMath';
import {
  calculateTotalFare,
  formatLkr,
  isValidSriLankanPhone,
  validateBookingInput,
} from './bookingLogic';

test('fleet contains exactly 10 buses: 5 Ashok Leyland and 5 Luxury AC', () => {
  assert.equal(TOTAL_BUSES, 10);
  assert.equal(LEYLAND_COUNT, 5);
  assert.equal(LUXURY_COUNT, 5);

  const ids = new Set(FLEET_BUSES.map((b) => b.id));
  assert.equal(ids.size, 10, 'every bus must have a unique id');

  for (const bus of FLEET_BUSES) {
    assert.ok(bus.name.en.length > 0 && bus.name.si.length > 0);
    assert.ok(bus.route.en.length > 0 && bus.route.si.length > 0);
    assert.ok(bus.departureTime.includes('AM') || bus.departureTime.includes('PM'));
    assert.ok(bus.arrivalTime.includes('AM') || bus.arrivalTime.includes('PM'));
    assert.ok(bus.fareLkr > 0);
    assert.ok(bus.interiorViews.length >= 5);
  }
});

test('cubicBezier and inverseCubicBezier are accurate inverses', () => {
  assert.equal(cubicBezier(0), 0);
  assert.equal(cubicBezier(1), 1);

  for (const t of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    const y = cubicBezier(t);
    const recovered = inverseCubicBezier(y);
    assert.ok(Math.abs(recovered - t) < 0.005, `expected ${recovered} ≈ ${t}`);
  }
});

test('wipeEase stays monotonically increasing from 0 to 1', () => {
  assert.equal(wipeEase(0), 0);
  assert.equal(wipeEase(1), 1);
  let prev = -1;
  for (let i = 0; i <= 20; i++) {
    const v = wipeEase(i / 20);
    assert.ok(v >= prev);
    prev = v;
  }
});

test('modIndex wraps negative and overflowing indices into [0, count)', () => {
  assert.equal(modIndex(-1, 10), 9);
  assert.equal(modIndex(-11, 10), 9);
  assert.equal(modIndex(10, 10), 0);
  assert.equal(modIndex(13, 10), 3);
});

test('interpolateColorAtPos blends adjacent slide colors accurately', () => {
  const palette = ['#000000', '#ffffff', '#ff0000'];
  const mid = interpolateColorAtPos(0.5, palette);
  assert.ok(Math.abs(mid.r - 128) <= 1);
  assert.ok(Math.abs(mid.g - 128) <= 1);
  assert.ok(Math.abs(mid.b - 128) <= 1);

  const grad = buildHeroGradient(hexToRgb('#782956'));
  assert.ok(grad.startsWith('linear-gradient(to bottom,'));
});

test('computeSlideTransform scales down, lifts, and blurs side buses', () => {
  const center = computeSlideTransform(0);
  const right = computeSlideTransform(1);
  assert.equal(center.scale, 1);
  assert.equal(center.blurPx, 0);
  assert.equal(center.translateYPercent, 0);
  assert.ok(right.scale < 0.65);
  assert.ok(right.blurPx > 0);
  assert.ok(right.translateYPercent < 0);
});

test('booking validation accepts valid Sri Lankan numbers and rejects invalid input', () => {
  assert.equal(isValidSriLankanPhone('0771234567'), true);
  assert.equal(isValidSriLankanPhone('071 234 5678'), true);
  assert.equal(isValidSriLankanPhone('+94771234567'), true);
  assert.equal(isValidSriLankanPhone('12345'), false);
  assert.equal(isValidSriLankanPhone('abc'), false);

  const invalid = validateBookingInput({
    passengerName: '',
    phone: '011',
    travelDate: '',
    seats: [],
  });
  assert.equal(invalid.passengerName, 'errName');
  assert.equal(invalid.phone, 'errPhone');
  assert.equal(invalid.travelDate, 'errDate');
  assert.equal(invalid.seats, 'errSeats');

  const valid = validateBookingInput({
    passengerName: 'Kasun Silva',
    phone: '077 889 1234',
    travelDate: '2026-12-30',
    seats: ['A1', 'A2'],
  });
  assert.deepEqual(valid, {});
});

test('fare calculation and LKR formatting', () => {
  assert.equal(calculateTotalFare(3, 1350), 4050);
  assert.equal(calculateTotalFare(0, 1350), 0);
  assert.equal(formatLkr(2950), 'Rs. 2,950');
});

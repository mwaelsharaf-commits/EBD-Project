import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDistance, isWithinRadius, validCoordinates } from './locationService.js';
test('same location yields zero and qualifies', () => {
  const d = calculateDistance(30, 31, 30, 31);
  assert.equal(d, 0);
  assert.equal(isWithinRadius(d, 5), true);
});
test('boundary is inclusive, outside is excluded', () => {
  assert.equal(isWithinRadius(5, 5), true);
  assert.equal(isWithinRadius(5.01, 5), false);
  assert.equal(isWithinRadius(0, 2), true);
});
test('near and distant coordinates', () => {
  assert.ok(calculateDistance(30,31,30.02,31) < 5);
  assert.ok(calculateDistance(30,31,30.2,31) > 5);
});
test('reject invalid coordinates and distances', () => {
  assert.equal(validCoordinates(0,0), true);
  assert.equal(validCoordinates(null,0), false);
  assert.equal(validCoordinates(91,0), false);
  assert.throws(() => calculateDistance(91,0,0,0));
  assert.equal(isWithinRadius(NaN,5), false);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { parseColor } from '../.test-build/utils/colorUtils.js';
import { findClosestTailwindColors } from '../.test-build/utils/tailwindPalette.js';

test('parses the requested format and provides the same opaque color values', () => {
  const red = { hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 }, oklch: 'oklch(62.80% 0.258 29.23)' };
  assert.deepEqual(parseColor('#F00', 'hex'), red);
  assert.deepEqual(parseColor('rgb(255, 0, 0)', 'rgb'), red);
  assert.deepEqual(parseColor('oklch(62.80% 0.258 29.23)', 'oklch'), red);
});

test('rejects wrong-format, incomplete, and invalid numeric input', () => {
  assert.equal(parseColor('#F00', 'rgb'), null);
  assert.equal(parseColor('rgb(255, 0,', 'rgb'), null);
  assert.equal(parseColor('256, 0, 0', 'rgb'), null);
  assert.equal(parseColor('255,, 0, 0', 'rgb'), null);
  assert.equal(parseColor(`oklch(50% ${'9'.repeat(200)} 30)`, 'oklch'), null);
  assert.equal(parseColor('oklch(60..2% 0.2 30)', 'oklch'), null);
  assert.equal(parseColor('oklch(120% 0.2 30)', 'oklch'), null);
});

test('preserves the RGB nearest-color ranking and the default result limit', () => {
  const color = parseColor('#3cc766', 'hex');
  assert.deepEqual(
    findClosestTailwindColors(color).map((match) => match.class),
    ['green-500', 'green-400', 'emerald-400', 'emerald-500', 'green-600']
  );

  const green = parseColor('#22c55e', 'hex');
  const [first] = findClosestTailwindColors(green, 1);
  assert.equal(first.class, 'green-500');
  assert.equal(first.distance, 0);
});

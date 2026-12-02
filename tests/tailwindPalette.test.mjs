import assert from 'node:assert/strict';
import test from 'node:test';
import { searchPalette } from '../.test-build/utils/tailwindPalette.js';

test('a class with whitespace, uppercase letters and a utility prefix is an exact match', () => {
  const result = searchPalette('  BG-GREEN-500  ');
  assert.equal(result.kind, 'exact');
  assert.equal(result.color.class, 'green-500');
  assert.equal(result.color.hex, '#22c55e');
});

test('whitespace opens the palette, a partial class suggests swatches, and a bare prefix finds none', () => {
  const palette = searchPalette('  ');
  assert.equal(palette.kind, 'palette');
  assert.equal(
    palette.groups.green.some((color) => color.class === 'green-500'),
    true
  );

  const partial = searchPalette('TEXT-GREEN-5');
  assert.equal(partial.kind, 'suggestions');
  assert.deepEqual(
    partial.colors.map((color) => color.class),
    ['green-50', 'green-500']
  );

  assert.deepEqual(searchPalette('ring-'), { kind: 'no-results', query: 'ring-' });
  assert.deepEqual(searchPalette('not-a-color'), { kind: 'no-results', query: 'not-a-color' });
});

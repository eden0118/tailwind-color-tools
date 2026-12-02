import { COLORS } from '../constants/colors.js';
import type { ColorMatch, ColorValue, TailwindColor } from '../types.js';
import { parseColor } from './colorUtils.js';

export type ColorGroups = Readonly<Record<string, readonly TailwindColor[]>>;

export type PaletteSearchResult =
  | { kind: 'palette'; groups: ColorGroups }
  | { kind: 'exact'; color: TailwindColor }
  | { kind: 'suggestions'; colors: readonly TailwindColor[] }
  | { kind: 'no-results'; query: string };

const colors = Object.entries(COLORS).map(([name, hex]): TailwindColor => {
  const color = parseColor(hex, 'hex');
  if (!color) throw new Error(`Invalid palette color ${name}: ${hex}`);
  return { ...color, class: name };
});

const colorsByClass = new Map(colors.map((color) => [color.class, color]));
const groups: ColorGroups = colors.reduce<Record<string, TailwindColor[]>>((result, color) => {
  const separator = color.class.indexOf('-');
  const family = separator > 0 ? color.class.slice(0, separator) : 'other';
  (result[family] ??= []).push(color);
  return result;
}, {});

export function searchPalette(input: string): PaletteSearchResult {
  const query = input.trim();
  if (!query) return { kind: 'palette', groups };

  const name = query.toLowerCase().replace(/^(bg|text|border|ring)-/, '');
  if (!name) return { kind: 'no-results', query };

  const exact = colorsByClass.get(name);
  if (exact) return { kind: 'exact', color: exact };

  const suggestions = colors.filter((color) => color.class.includes(name));
  return suggestions.length
    ? { kind: 'suggestions', colors: suggestions }
    : { kind: 'no-results', query };
}

export function findClosestTailwindColors({ rgb }: ColorValue, limit = 5): ColorMatch[] {
  return colors
    .map((color) => {
      const dr = rgb.r - color.rgb.r;
      const dg = rgb.g - color.rgb.g;
      const db = rgb.b - color.rgb.b;
      return { ...color, distance: Math.sqrt(dr * dr + dg * dg + db * db) };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_COLOR } from '@/constants';
import type { ColorFormat, ColorValue } from '@/types';
import { formatRgb, parseColor } from '@/utils/colorUtils';
import { findClosestTailwindColors } from '@/utils/tailwindPalette';

type ColorFields = Record<ColorFormat, string>;

interface ColorInputState {
  fields: ColorFields;
  color: ColorValue | null;
}

function formatFields(color: ColorValue): ColorFields {
  return { hex: color.hex, rgb: formatRgb(color.rgb), oklch: color.oklch };
}

function initialState(): ColorInputState {
  const color = parseColor(DEFAULT_COLOR, 'hex');
  return color
    ? { color, fields: formatFields(color) }
    : { color: null, fields: { hex: DEFAULT_COLOR, rgb: '', oklch: '' } };
}

export function useColorInput() {
  const [{ fields, color }, setState] = useState(initialState);

  const setInput = useCallback((format: ColorFormat, value: string) => {
    const parsed = parseColor(value, format);
    setState((previous) => ({
      color: parsed,
      // Keep the user's text in the active field, even if it is incomplete.
      fields: { ...(parsed ? formatFields(parsed) : previous.fields), [format]: value },
    }));
  }, []);

  const matches = useMemo(() => (color ? findClosestTailwindColors(color) : []), [color]);

  return { fields, color, matches, setInput };
}

export type ColorFormat = 'hex' | 'rgb' | 'oklch';

export interface RGB {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface ColorValue {
  readonly hex: string;
  readonly rgb: RGB;
  readonly oklch: string;
}

export interface TailwindColor extends ColorValue {
  readonly class: string;
}

export interface ColorMatch extends TailwindColor {
  /** Euclidean distance in RGB space. Lower values are closer. */
  readonly distance: number;
}

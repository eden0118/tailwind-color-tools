import type { ColorFormat, ColorValue, RGB } from '../types.js';

const RGB_COMMAS =
  /^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:\d+(?:\.\d*)?|\.\d+)%?)?$/;
const RGB_SPACES = /^(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})(?:\s*\/\s*(?:\d+(?:\.\d*)?|\.\d+)%?)?$/;
const OKLCH_PATTERN =
  /^oklch\(\s*((?:\d+(?:\.\d*)?|\.\d+)%?)\s+((?:\d+(?:\.\d*)?|\.\d+))\s+((?:\d+(?:\.\d*)?|\.\d+))(?:\s*\/\s*(?:\d+(?:\.\d*)?|\.\d+)%?)?\s*\)$/;

/**
 * 將十六進位顏色字串轉換為 RGB 物件。
 * 支援完整格式 (#RRGGBB) 和縮寫格式 (#RGB)。
 * @param hex - 十六進位顏色字串，例如 "#FFF" 或 "#FFFFFF"。
 * @returns RGB 物件 {r, g, b}，如果格式無效則返回 null。
 */
const hexToRgb = (hex: string): RGB | null => {
  // 將 #RGB 格式擴展為 #RRGGBB
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (_m, r, g, b) => r + r + g + g + b + b);

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

/**
 * 將 0-255 的數字轉換為兩位數的十六進位字串。
 * 會將輸入值限制在 0-255 的範圍內。
 * @param n - 0 到 255 之間的數字。
 * @returns 兩位數的十六進位字串。
 */
const colorToHex = (n: number): string => {
  const clamped = Math.max(0, Math.min(255, Math.round(n)));
  const hex = clamped.toString(16);
  return hex.length === 1 ? '0' + hex : hex;
};

/**
 * 將 RGB 值轉換為十六進位顏色字串。
 * @param r - 紅色分量 (0-255)。
 * @param g - 綠色分量 (0-255)。
 * @param b - 藍色分量 (0-255)。
 * @returns 十六進位顏色字串，例如 "#ff0000"。
 */
const rgbToHex = (r: number, g: number, b: number): string => {
  return `#${colorToHex(r)}${colorToHex(g)}${colorToHex(b)}`;
};

// OKLCH 是一個在感知上更均勻的色彩空間，比傳統的 HSL 或 RGB 更適合用於
// 顏色比較和尋找相似色，因為其數值上的距離更能反映人類視覺感知的差異。
// 參考資料: https://oklch.com/

/**
 * 將 RGB 轉換為 OKLCH 色彩空間。
 * 轉換過程基於 CIECAM02 衍生的 OKLab 色彩空間，步驟如下：
 * 1. sRGB (0-255) 轉換為 線性 sRGB (0-1)。
 * 2. 線性 sRGB 轉換為 LMS (Long, Medium, Short) 色彩空間，模擬人眼視錐細胞的反應。
 * 3. 對 LMS 值進行立方根處理，以符合人類視覺的非線性響應。
 * 4. 轉換為 OKLab (L, a, b)。
 * 5. 從 OKLab 的 a, b 分量計算出 C (Chroma, 色度) 和 h (hue, 色相)，得到 OKLCH。
 */
const rgbToOklch = (r: number, g: number, b: number): string => {
  // 1. sRGB to Linear sRGB (伽馬校正的逆過程)
  const toLinear = (c: number) => {
    const val = c / 255;
    return val > 0.04045 ? Math.pow((val + 0.055) / 1.055, 2.4) : val / 12.92;
  };

  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  // 2. Linear sRGB to LMS (XYZ to LMS 的簡化矩陣)
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  // 3. 錐細胞響應 (Cone response) - 立方根
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  // 4. LMS to OKLab
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  // 5. OKLab to OKLCH (笛卡爾座標轉極座標)
  const C = Math.sqrt(a * a + b_ * b_);
  let h = Math.atan2(b_, a) * (180 / Math.PI);
  if (h < 0) h += 360;

  // 格式化輸出，處理 L 和 C 為 0 的邊界情況
  if (L < 0.0001) return 'oklch(0% 0 0)';
  if (C < 0.0001) return `oklch(${(L * 100).toFixed(2)}% 0 0)`;

  const L_perc = (L * 100).toFixed(2);
  const C_val = C.toFixed(3);
  const h_val = h.toFixed(2);

  return `oklch(${L_perc}% ${C_val} ${h_val})`;
};

/**
 * 將 OKLCH 色彩空間轉換回 RGB。
 * 這是 rgbToOklch 函式的逆轉換過程。
 */
const oklchToRgb = (l: number, c: number, h: number): RGB => {
  // 1. OKLCH -> OKLab (極座標轉笛卡爾座標)
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  // 2. OKLab -> LMS'
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  // 3. LMS' -> LMS (立方)
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  // 4. LMS -> Linear sRGB
  const rLin = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  // 5. Linear sRGB -> sRGB (伽馬校正)
  const toSrgb = (val: number) => {
    const v = val > 0.0031308 ? 1.055 * Math.pow(val, 1 / 2.4) - 0.055 : 12.92 * val;
    return Math.max(0, Math.min(255, Math.round(v * 255)));
  };

  return {
    r: toSrgb(rLin),
    g: toSrgb(gLin),
    b: toSrgb(bLin),
  };
};

// 輸入欄接受逗號或空白分隔的 RGB，可帶 rgb()/rgba() 包裝。
function parseRgb(input: string): RGB | null {
  const values = input.startsWith('rgb') ? /^rgba?\(\s*(.*?)\s*\)$/.exec(input)?.[1] : input;
  const match = values ? (RGB_COMMAS.exec(values) ?? RGB_SPACES.exec(values)) : null;
  if (!match) return null;

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  return r <= 255 && g <= 255 && b <= 255 ? { r, g, b } : null;
}

function parseOklch(input: string): RGB | null {
  const match = OKLCH_PATTERN.exec(input);
  if (!match) return null;

  const lightness = match[1];
  const l = lightness.endsWith('%') ? Number(lightness.slice(0, -1)) / 100 : Number(lightness);
  const c = Number(match[2]);
  const h = Number(match[3]);
  if (!Number.isFinite(l) || l > 1 || !Number.isFinite(c) || !Number.isFinite(h)) return null;

  return oklchToRgb(l, c, h);
}

// OKLCH 和帶透明度的輸入一律表示成不透明的 sRGB 色彩。
export function parseColor(input: string, format: ColorFormat): ColorValue | null {
  const clean = input.trim().toLowerCase();
  const rgb =
    format === 'hex' ? hexToRgb(clean) : format === 'rgb' ? parseRgb(clean) : parseOklch(clean);
  if (!rgb) return null;

  const { r, g, b } = rgb;
  if (![r, g, b].every(Number.isFinite)) return null;

  return { rgb, hex: rgbToHex(r, g, b), oklch: rgbToOklch(r, g, b) };
}

export function formatRgb({ r, g, b }: RGB): string {
  return `${r}, ${g}, ${b}`;
}

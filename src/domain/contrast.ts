export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface WcagContrastEvaluation {
  ratio: number;
  formatted: string;
  passesAA: boolean;
  passesAAA: boolean;
  passesLargeAA: boolean;
  passesUiAA: boolean;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.trim().replace(/^#/, '');
  const normalized =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateWcagContrast(foregroundHex: string, backgroundHex: string): WcagContrastEvaluation {
  const raw = contrastRatio(foregroundHex, backgroundHex);
  const ratio = Math.round(raw * 100) / 100;
  return {
    ratio,
    formatted: `${ratio.toFixed(2)}:1`,
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7.0,
    passesLargeAA: ratio >= 3.0,
    passesUiAA: ratio >= 3.0,
  };
}

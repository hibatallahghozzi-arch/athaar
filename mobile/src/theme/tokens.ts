/**
 * ATHAR design tokens (mobile). Copied from the web tokens (frontend/src/index.css), NOT shared code.
 * Brand colours are the official palette, unchanged. "-ink" variants are derived text-safe shades.
 * Rule: white text on raw cerulean fails contrast (2.83:1): use navy text on cerulean fills.
 */
export const colors = {
  navy: "#19273C",
  cerulean: "#19A5D8",
  marigold: "#F1AA28",
  raspberry: "#DE1B54",
  leaf: "#68AF45",
  white: "#FFFFFF",

  ceruleanInk: "#0A6E93",
  marigoldInk: "#7A4F00",
  raspberryInk: "#B0123F",
  leafInk: "#3D7523",

  ceruleanTint: "#E3F4FA",
  marigoldTint: "#FDF5E5",
  raspberryTint: "#FBE4EA",
  leafTint: "#EDF5E9",

  /** Page background (soft warm white) */
  canvas: "#FFFDF9",
  line: "#D9E0EA",
  muted: "#5B6A80",
  /** Light cerulean used for text on navy (>= 7:1) */
  skyOnNavy: "#7FD3F2",
  onNavy: "#D7DFEB",
} as const;

export const fontFamilies = {
  latin: {
    regular: "PlusJakartaSans_400Regular",
    semibold: "PlusJakartaSans_600SemiBold",
    bold: "PlusJakartaSans_800ExtraBold",
  },
  arabic: {
    regular: "ReadexPro_400Regular",
    semibold: "ReadexPro_600SemiBold",
    bold: "ReadexPro_700Bold",
  },
} as const;
export type FontWeightName = keyof typeof fontFamilies.latin;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 20, pill: 999, band: 72 } as const;
/** Minimum touch target (points), WCAG 2.5.5 / Apple HIG */
export const MIN_TARGET = 44;

export const type = {
  display: { size: 40, line: 46, arLine: 58 },
  h1: { size: 32, line: 38, arLine: 48 },
  h2: { size: 26, line: 32, arLine: 40 },
  h3: { size: 20, line: 26, arLine: 34 },
  body: { size: 16, line: 24, arLine: 28 },
  label: { size: 14, line: 20, arLine: 24 },
  caption: { size: 13, line: 18, arLine: 22 },
  number: { size: 56, line: 60, arLine: 70 },
} as const;
export type TypeName = keyof typeof type;

/** WCAG relative luminance and contrast ratio, used by the token tests. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

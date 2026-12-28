/** Every colour is named by the job it does, never by its hue. Write colours as `#rgb` or `#rrggbb`. */
export interface ThemeColors {
  /** `light` or `dark`: which native controls and scrollbars to use. */
  scheme: 'light' | 'dark';
  /** The surface everything sits on. */
  ground: string;
  ink: string;
  muted: string;
  /** Raised things: whatever can be pressed. */
  cap: string;
  capEdge: string;
  capInk: string;
  /** Quiet caps for dense screens such as tables. */
  low: string;
  /** Latched (selected) caps and strong secondary actions. */
  solid: string;
  solidEdge: string;
  solidInk: string;
  accent: string;
  accentEdge: string;
  accentInk: string;
  /** Sunken things: whatever holds a value. */
  well: string;
  wellEdge: string;
  bad: string;
}

export const themes = {
  steel: {
    scheme: 'light', ground: '#d4d6d2', ink: '#151614', muted: '#4c4f4a',
    cap: '#ffffff', capEdge: '#73776f', capInk: '#151614', low: '#e3e5e1',
    solid: '#32342f', solidEdge: '#0c0d0b', solidInk: '#ffffff',
    accent: '#ff5029', accentEdge: '#b92f0f', accentInk: '#230700',
    well: '#bfc2bc', wellEdge: '#73776f', bad: '#a80f35',
  },
  roast: {
    scheme: 'dark', ground: '#191a1c', ink: '#f3f3f0', muted: '#b1b3ae',
    cap: '#3a3c40', capEdge: '#7d8088', capInk: '#f3f3f0', low: '#26282b',
    solid: '#f3f3f0', solidEdge: '#94968f', solidInk: '#151614',
    accent: '#ff5029', accentEdge: '#b92f0f', accentInk: '#230700',
    well: '#0b0c0d', wellEdge: '#7d8088', bad: '#ff9a9a',
  },
  matcha: {
    scheme: 'light', ground: '#aac79b', ink: '#12261a', muted: '#2b4734',
    cap: '#faf8e8', capEdge: '#4e6d3a', capInk: '#12261a', low: '#c0d6b3',
    solid: '#1f4530', solidEdge: '#0a2014', solidInk: '#faf8e8',
    accent: '#ffb3c9', accentEdge: '#c56f8b', accentInk: '#3b0b1c',
    well: '#92b182', wellEdge: '#4e6d3a', bad: '#8c0f33',
  },
  soda: {
    scheme: 'dark', ground: '#2a3fd6', ink: '#ffffff', muted: '#dde2ff',
    cap: '#f1f3ff', capEdge: '#0b1460', capInk: '#0f1650', low: '#3f53e2',
    solid: '#0f1650', solidEdge: '#04071f', solidInk: '#ffffff',
    accent: '#ffd23f', accentEdge: '#ad820a', accentInk: '#2b2000',
    well: '#1d2fb0', wellEdge: '#9dabff', bad: '#ffdde0',
  },
} satisfies Record<string, ThemeColors>;

export type ThemeName = keyof typeof themes;
export type PressName = 'smooth' | 'bump' | 'click';
export type HeightName = 'low' | 'mid' | 'high';
export type DensityName = 'compact' | 'regular' | 'roomy';

/**
 * How a press moves. `path` lists `[time, depth]` stops, both from 0 to 1, where depth 1 is all the way down.
 * `ms` is the length of the press and `settle` the length of the way back up.
 */
export const presses = {
  smooth: { ms: 80, settle: 80, ease: 'linear', path: [[0, 0], [1, 1]] },
  bump: { ms: 120, settle: 80, ease: 'ease', path: [[0, 0], [0.3, 0.4], [0.55, 0.4], [1, 1]] },
  click: { ms: 100, settle: 30, ease: 'ease', path: [[0, 0], [0.4, 0.3], [0.65, 1.35], [1, 1]] },
} satisfies Record<PressName, { ms: number; settle: number; ease: string; path: [time: number, depth: number][] }>;
/** `h`: how far a cap travels. `r`: corner radius. Plain numbers, in px. */
export const heights = {
  low: { h: 2, r: 5 },
  mid: { h: 4, r: 9 },
  high: { h: 8, r: 15 },
} satisfies Record<HeightName, { h: number; r: number }>;
/** `u`: height of one key. `gap`: space between keys. `text`: base text size. */
export const densities = {
  compact: { u: 42, gap: 4, text: 15 },
  regular: { u: 52, gap: 5, text: 16 },
  roomy: { u: 64, gap: 7, text: 17 },
} satisfies Record<DensityName, { u: number; gap: number; text: number }>;

/** The four choices that make a Presso setup, called a blend. */
export interface Blend {
  theme: ThemeName | 'auto';
  press: PressName;
  height: HeightName;
  density: DensityName;
}

export const defaultBlend: Blend = { theme: 'steel', press: 'bump', height: 'mid', density: 'regular' };

/** `roast-click-low-compact`: short enough to share in a link. */
export const blendToString = (b: Blend) => [b.theme, b.press, b.height, b.density].join('-');

/** Read a blend back. Unknown parts fall back to the default. */
export function parseBlend(text: string): Blend {
  const [theme, press, height, density] = text.replace(/^#/, '').split('-');
  const has = (table: object, key: string | undefined): key is string => key !== undefined && Object.hasOwn(table, key);
  return {
    theme: theme === 'auto' || has(themes, theme) ? (theme as Blend['theme']) : defaultBlend.theme,
    press: has(presses, press) ? (press as PressName) : defaultBlend.press,
    height: has(heights, height) ? (height as HeightName) : defaultBlend.height,
    density: has(densities, density) ? (density as DensityName) : defaultBlend.density,
  };
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Turn a theme into CSS variables, for a `style` attribute or a stylesheet. */
export function themeToVars(theme: ThemeColors): Record<string, string> {
  const vars: Record<string, string> = { 'color-scheme': theme.scheme };
  for (const [key, value] of Object.entries(theme)) {
    if (key !== 'scheme') vars[`--ps-${kebab(key)}`] = value;
  }
  return vars;
}

type Rgb = [number, number, number];

function parse(hex: string): Rgb {
  const h = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex) ? hex.slice(1) : '';
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

const luminance = (rgb: Rgb) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
  const v = rgb[i]! / 255;
  return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
}, 0);

function ratio(a: Rgb, b: Rgb) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** WCAG contrast ratio between two hex colours. `NaN` when either is not a hex colour. */
export const contrast = (a: string, b: string) => ratio(parse(a), parse(b));

/** Every text and surface that Presso puts together, and the faintest that text gets. */
const pairs: [text: keyof ThemeColors, on: keyof ThemeColors, opacity?: number][] = [
  ['ink', 'ground'], ['muted', 'ground'], ['bad', 'ground'],
  ['ink', 'low', 0.86], ['muted', 'low'], ['bad', 'low'],
  ['capInk', 'cap', 0.86], ['solidInk', 'solid', 0.86], ['accentInk', 'accent', 0.86], ['ink', 'well', 0.84],
];

/**
 * List the text pairs of a theme that miss WCAG AA (4.5:1). Empty means it passes.
 * It can only measure hex colours. A ratio of `NaN` means that a value could not be read.
 */
export function checkTheme(theme: ThemeColors) {
  return pairs
    .map(([text, on, opacity = 1]) => {
      const [front, back] = [parse(theme[text]), parse(theme[on])];
      const seen = front.map((v, i) => v * opacity + back[i]! * (1 - opacity)) as Rgb;
      return { text, on, ratio: Math.round(ratio(seen, back) * 100) / 100 };
    })
    .filter((pair) => !(pair.ratio >= 4.5));
}

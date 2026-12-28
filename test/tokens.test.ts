import { describe, expect, it } from 'vitest';
import { blendToString, checkTheme, contrast, defaultBlend, parseBlend, presses, themes, themeToVars } from '@presso-ui/tokens';

describe('themes', () => {
  it.each(Object.entries(themes))('%s passes WCAG AA for every text pair', (_, theme) => {
    expect(checkTheme(theme)).toEqual([]);
  });
  it('reports a pair that fails', () => {
    expect(checkTheme({ ...themes.steel, muted: '#aaaaaa' })).toMatchObject([{ text: 'muted', on: 'ground' }, { text: 'muted', on: 'low' }]);
  });
  it('does not pass colours it cannot read', () => {
    for (const color of ['white', 'rgb(255 255 255)', 'oklch(1 0 0)', '#fffffff']) expect(checkTheme({ ...themes.steel, ink: color, ground: color }).map((p) => p.on)).toContain('ground');
  });
  it('counts how faint hints are', () => {
    expect(contrast('#ffffff', '#2f6fed')).toBeGreaterThan(4.5);
    expect(checkTheme({ ...themes.steel, accent: '#2f6fed', accentInk: '#ffffff' })).toMatchObject([{ text: 'accentInk', on: 'accent' }]);
  });
  it('knows the contrast of black on white', () => expect(contrast('#000', '#ffffff')).toBeCloseTo(21));
  it('makes kebab-case variables', () => {
    expect(themeToVars(themes.steel)).toMatchObject({ 'color-scheme': 'light', '--ps-cap-edge': '#73776f' });
  });
});

describe('presses', () => {
  it.each(Object.entries(presses))('%s starts up and ends all the way down', (_, { path }) => {
    expect(path[0]).toEqual([0, 0]);
    expect(path.at(-1)).toEqual([1, 1]);
    expect(path.map(([time]) => time)).toEqual(path.map(([time]) => time).toSorted((a, b) => a - b));
  });
});

describe('blends', () => {
  it('survives a round trip', () => {
    const blend = { theme: 'soda', press: 'click', height: 'high', density: 'compact' } as const;
    expect(parseBlend(`#${blendToString(blend)}`)).toEqual(blend);
  });
  it.each(['', '#', 'nope-nope', 'toString-constructor-__proto__-valueOf'])('falls back on %j', (text) => {
    expect(parseBlend(text)).toEqual(defaultBlend);
  });
});

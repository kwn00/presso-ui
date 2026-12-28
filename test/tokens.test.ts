import { describe, expect, it } from 'vitest';
import { blendToString, checkTheme, contrast, defaultBlend, parseBlend, presses, themes, themeToVars } from '@presso-ui/tokens';

describe('themes', () => {
  it.each(Object.entries(themes))('%s passes WCAG AA for every text pair', (_, theme) => {
    expect(checkTheme(theme)).toEqual([]);
  });
  it('reports a pair that fails', () => {
    expect(checkTheme({ ...themes.steel, muted: '#aaaaaa' })).toMatchObject([{ text: 'muted', on: 'ground' }]);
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

export type Lang = 'ko' | 'en';
export const langs: Lang[] = ['ko', 'en'];
/** Korean first, then English. */
export type Words = readonly [ko: string, en: string];
export type Flavor = 'react' | 'css' | 'tailwind';

export interface Example {
  /** Names the live demo in components/demo.tsx. */
  id: string;
  title?: Words;
  text?: Words;
  react: string;
  css: string;
  /** Left out when it is the same as the CSS. */
  tailwind?: string;
}

export interface ComponentDoc {
  id: string;
  group: 'press' | 'fill' | 'open' | 'read';
  name: Words;
  about: Words;
  examples: Example[];
  use: Words[];
  avoid: Words[];
  access: Words[];
  /** Interfaces in packages/react/src/index.tsx. */
  props: string[];
}

export type Block =
  | { h: Words }
  | { p: Words }
  | { code: string }
  | { list: Words[] }
  | { table: { head: Words[]; rows: (string | Words)[][] } }
  | { widget: 'blend' | 'rules' | 'heights' | 'colors' };

export interface Guide {
  id: string;
  section: 'start' | 'foundation' | 'more';
  name: Words;
  about: Words;
  blocks: Block[];
}

export const say = (words: Words | string, lang: Lang) => (typeof words === 'string' ? words : words[lang === 'ko' ? 0 : 1]);
/** Code samples hold both languages as «ko|en». */
export const pick = (code: string, lang: Lang) => code.replace(/«([^|»]*)\|([^»]*)»/g, (_, ko: string, en: string) => (lang === 'ko' ? ko : en));

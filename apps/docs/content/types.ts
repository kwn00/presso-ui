export type Lang = 'ko' | 'en';
export const langs: Lang[] = ['ko', 'en'];
/** Korean first, then English. */
export type Words = readonly [ko: string, en: string];

export interface Example {
  /** Names the live demo in components/demo.tsx. */
  id: string;
  title?: Words;
  text?: Words;
  react: string;
}

export interface ComponentDoc {
  id: string;
  group: 'press' | 'fill' | 'open' | 'read';
  /** In English in both languages, as in code. */
  name: string;
  about: Words;
  examples: Example[];
  /** Guidance that holds on every platform. Keep prop and class names out of these three. */
  use: Words[];
  avoid: Words[];
  access: Words[];
  /** What only matters when writing React. */
  react?: Words[];
  /** Interfaces in packages/react/src/index.tsx. */
  props: string[];
}

export type Block =
  | { h: Words }
  | { p: Words }
  | { code: string }
  | { list: Words[] }
  | { table: { head: Words[]; rows: (string | Words)[][] } }
  | { widget: 'blend' | 'rules' | 'heights' | 'colors' | 'form' }
  /** The prop table of an interface in packages/react. */
  | { props: string };

export interface Guide {
  id: string;
  /** The first part of the address, and which sidebar it sits in. */
  section: 'foundation' | 'react' | 'ai';
  /** Names in the sidebar are in English in both languages, unless only a sentence would do. */
  group: string;
  name: Words | string;
  about: Words;
  blocks: Block[];
}

export const say = (words: Words | string, lang: Lang) => (typeof words === 'string' ? words : words[lang === 'ko' ? 0 : 1]);
/** Code samples hold both languages as «ko|en». */
export const pick = (code: string, lang: Lang) => code.replace(/«([^|»]*)\|([^»]*)»/g, (_, ko: string, en: string) => (lang === 'ko' ? ko : en));

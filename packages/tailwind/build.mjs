import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { tokens, components, motion, blocks, colors } = createRequire(import.meta.url)('@presso-ui/css/source');

const css = `/*! Presso for Tailwind CSS v4 | MIT */
@layer theme {
${tokens}
}
@layer components {
${components}
}
${motion}
@theme inline {
${colors.map((name) => `  --color-${name.slice(5)}: var(${name});`).join('\n')}
  --radius-key: var(--ps-r);
  --spacing-key: var(--ps-u);
  --spacing-gap: var(--ps-gap);
  --font-presso: var(--ps-font);
}
${blocks.map((b) => `@utility ${b.name} {\n${b.body}}`).join('\n')}
@custom-variant pressed (&:is(:active, [data-ps-pressed]));
@custom-variant latched (&:is([aria-pressed="true"], [aria-selected="true"], [aria-current="page"], [data-latched]));
`;
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('./dist/presso.css', import.meta.url), css);
console.log(`@presso-ui/tailwind ${(css.length / 1024).toFixed(1)} kB before Tailwind trims it`);

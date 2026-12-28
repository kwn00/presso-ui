# Presso

A design system in five packages, a docs site and an agent skill.

| Path | What |
|---|---|
| `packages/tokens` | Colours, sizes and press motion as data. No DOM, no CSS. Start here for a new platform |
| `packages/css` | `src/primitives.css` holds the surfaces, `src/components.css` the rest. Also writes `source.json` for Tailwind |
| `packages/tailwind` | Built from `source.json`. Never edit styles here |
| `packages/core` | Browser behaviour without a framework |
| `packages/react` | Components for React |
| `apps/docs` | Next.js. All text is in `content/`, Korean first, then English. Sections follow the platform, as below |
| `skills/presso-ui` | Installed by people with `npx skills add kwn00/presso-ui` |

## Commands

```sh
npm run build          # packages, in order. Everything below needs it first
npm run check          # types
npm test               # unit tests and docs samples
npm run docs           # packages and docs, production build
npm run test:browser   # after the docs build. Once before: npx playwright install chromium
```

GitHub runs all of them on every push to `main` (`.github/workflows/ci.yml`), and the browser test in WebKit and Firefox too. `BROWSER=webkit npm run test:browser` does the same where that engine is installed. A fix for one engine has broken another before, so look at all three before releasing.

To release, note the changes, raise the version of all five packages and of what they ask of each other, and push. `.github/workflows/release.yml` tests, waits for one approval on GitHub, publishes to npm and tags. npm trusts that file by its name, so do not rename it.

## Rules

- Raised means press, sunken means fill, flat means read, danger resists. A new component has to fit these before it gets a name.
- Change a style once, in `packages/css`. The browser test compares it with Tailwind pixel by pixel.
- A new prop needs a line in `apps/docs/content/props.ts` in both languages. A new component needs an entry in `components.ts` and a demo. Tests fail otherwise.
- The docs are split by platform, the way SEED does it: `foundation` and `components` hold on every platform and carry no code, `react` says how to do it there. There is no section for plain HTML: Presso supports React, and SEED has none either. CSS and Tailwind CSS are two ways to style React, so they belong under React styling and are never set beside React as a third choice. A new platform gets its own section.
- The skill points at the docs and does not repeat them. Change it only when the workflow or the rules change.
- Packages share one version. Note every change in `apps/docs/content/guides.ts` under `react/changes`.

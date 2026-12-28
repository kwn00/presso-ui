# Presso · 프레소

**UI worth pressing.** A design system for React. Style it with plain CSS or Tailwind CSS.

[Docs](https://presso-ui.vercel.app/en) · [한국어](./README.ko.md)

![Presso](./apps/docs/public/og.png)

If you can press it, it is raised, and it goes down when you do.

- **Raised means press.** Only things that act are raised.
- **Sunken means fill.** Inputs and tracks hold a value.
- **Flat means read.** Text and tables sit right on the ground.
- **Danger resists.** What cannot be undone has to be held down.

State is height, too: a busy button stays down until its work is done, and a chosen one stays down until you choose another.

## Install

The components are the same either way. Pick the styles that suit your project.

```sh
npm i @presso-ui/react @presso-ui/css        # with plain CSS
```

```sh
npm i @presso-ui/react @presso-ui/tailwind   # with Tailwind CSS v4
```

[Installation](https://presso-ui.vercel.app/en/react/install) · [Tailwind CSS](https://presso-ui.vercel.app/en/react/tailwind) · [Without React](https://presso-ui.vercel.app/en/html)

## Packages

| | | |
|---|---|---|
| Platform | `@presso-ui/react` | Components for React |
| Styles, pick one | `@presso-ui/css` | Plain CSS |
| | `@presso-ui/tailwind` | The same styles for Tailwind CSS v4, with utilities |
| Shared | `@presso-ui/core` | Hold, press feedback, sound and toasts, without a framework |
| | `@presso-ui/tokens` | Colours, sizes and motion as data |

## For AI tools

```sh
npx skills add kwn00/presso-ui
```

Teaches Claude Code, Cursor, Codex and others to use Presso. The docs also come as [llms.txt](https://presso-ui.vercel.app/llms.txt).

## Blends

Four choices make a blend, short enough to share: `roast-click-low-compact`.

| | |
|---|---|
| `theme` | `steel` `roast` `matcha` `soda` `auto` |
| `press` | `smooth` `bump` `click` |
| `height` | `low` `mid` `high` |
| `density` | `compact` `regular` `roomy` |

## Develop

```sh
npm i
npm run build
npm test               # unit tests
npm run docs           # build the docs
npm run test:browser   # needs Playwright: compares CSS with Tailwind, and opens every docs page
```

The surfaces live once, in `packages/css/src/primitives.css`. Both stylesheets are built from it. A new platform package starts from `@presso-ui/tokens`.

MIT

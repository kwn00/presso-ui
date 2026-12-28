# Presso · 프레소

**UI worth pressing.** One design system for plain CSS, Tailwind CSS and React.

[한국어](./README.ko.md)

If you can press it, it is raised, and it goes down when you do.

- **Raised means press.** Only things that act are raised.
- **Sunken means fill.** Inputs and tracks hold a value.
- **Flat means read.** Text and tables sit right on the ground.
- **Danger resists.** What cannot be undone has to be held down.

State is height, too: a busy button stays down until its work is done, and a chosen one stays down until you choose another.

## Packages

| | |
|---|---|
| `@presso-ui/react` | React |
| `@presso-ui/tailwind` | Tailwind CSS v4 |
| `@presso-ui/css` | Plain CSS |
| `@presso-ui/core` | Hold, press feedback, sound, toasts |
| `@presso-ui/tokens` | Colours and sizes as data, for any platform |

```sh
npm i @presso-ui/react @presso-ui/css
```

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
npm run test:browser   # needs Playwright: compares CSS with Tailwind, and runs axe on the docs
```

The surfaces live once, in `packages/css/src/primitives.css`. Both stylesheets are built from it. A new platform package starts from `@presso-ui/tokens`.

MIT

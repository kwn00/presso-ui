# @presso-ui/tokens

Design tokens as plain data. No DOM and no CSS, so any platform can use them.

순수 데이터로 된 디자인 토큰이에요. DOM도 CSS도 없어서 어떤 플랫폼에서나 쓸 수 있어요.

```sh
npm i @presso-ui/tokens
```

```ts
import { themes, heights, densities, presses, checkTheme } from '@presso-ui/tokens'

themes.steel.accent   // '#ff5029'
heights.mid           // { h: 4, r: 9 }
densities.regular     // { u: 52, gap: 5, text: 16 }
presses.bump          // { ms: 120, settle: 80, ease, path }
checkTheme(myTheme)   // text pairs below WCAG AA. Hex colours only
```

[Docs](https://presso-ui.vercel.app/en/foundation/color) · [문서](https://presso-ui.vercel.app/ko/foundation/color)

MIT

# @presso-ui/css

The styles of Presso as one CSS file. Use it with `@presso-ui/react`, or on its own in HTML.

프레소의 스타일이 담긴 CSS 파일이에요. `@presso-ui/react`와 함께 쓰거나, HTML에서 단독으로 써요.

```sh
npm i @presso-ui/css
```

With React:

```tsx
import '@presso-ui/css'
import { Presso, Button } from '@presso-ui/react'
```

In HTML:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@presso-ui/css@0.2/dist/presso.css">

<html data-ps-theme="steel" data-ps-press="bump" data-ps-height="mid" data-ps-density="regular">
<body class="ps">
  <button class="ps-btn ps-accent">Save</button>
  <input class="ps-input" placeholder="Name">
</body>
```

Everything sits in `@layer presso`, so any rule of yours outside a layer wins. That includes resets: put `* { … }` resets in a layer, and load that file before this one, because layers are ordered by when they first appear.

모든 규칙은 `@layer presso` 안에 있어서, 레이어 밖에 쓴 규칙이 항상 이겨요. 초기화 CSS도 마찬가지라서 `* { … }` 같은 규칙은 레이어에 넣고, 이 파일보다 먼저 불러와 주세요. 레이어의 순서는 처음 나온 순서로 정해져요.

`@presso-ui/css/base.css` has the tokens alone.

토큰만 필요하면 `@presso-ui/css/base.css`를 쓰세요.

Hold, sounds, toasts and the slider's number need [`@presso-ui/core`](../core).

[Docs](https://presso-ui.vercel.app/en/react/install) · [문서](https://presso-ui.vercel.app/ko/react/install)

MIT

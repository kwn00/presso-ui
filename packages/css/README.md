# @presso-ui/css

Presso for plain CSS. One stylesheet, no build step.

순수 CSS용 프레소예요. 파일 하나로 끝나고 빌드가 필요 없어요.

```sh
npm i @presso-ui/css
```

```html
<html data-ps-theme="steel" data-ps-press="bump" data-ps-height="mid" data-ps-density="regular">
<body class="ps">
  <button class="ps-btn ps-accent">Save</button>
  <input class="ps-input" placeholder="Name">
</body>
```

Everything sits in `@layer presso`, so any rule of yours outside a layer wins. That includes resets: put `* { … }` resets in a layer that comes before `presso`.

모든 규칙은 `@layer presso` 안에 있어서, 레이어 밖에 쓴 규칙이 항상 이겨요. 초기화 CSS도 마찬가지라서 `* { … }` 같은 규칙은 `presso`보다 앞선 레이어에 넣어 주세요.

`@presso-ui/css/base.css` has the tokens alone.

토큰만 필요하면 `@presso-ui/css/base.css`를 쓰세요.

Hold, sounds, toasts and the slider's number need [`@presso-ui/core`](../core).

[Docs](https://presso-ui.vercel.app/en/start) · [문서](https://presso-ui.vercel.app/ko/start)

MIT

# @presso-ui/tailwind

Presso for Tailwind CSS v4.

Tailwind CSS v4용 프레소예요.

```sh
npm i @presso-ui/tailwind
```

```css
@import "tailwindcss";
@import "@presso-ui/tailwind";
```

```html
<button class="cap cap-accent h-key px-4 font-semibold">Save</button>
<input class="well h-key w-full px-4">
```

| | |
|---|---|
| Surfaces | `cap` `cap-accent` `cap-solid` `cap-low` `well` |
| Colours | `bg-ground` `text-ink` `text-muted` `bg-cap` `bg-accent` `text-bad` … |
| Sizes | `h-key` `gap-gap` `rounded-key` |
| Variants | `pressed:` `latched:` |

All `ps-*` classes from `@presso-ui/css` are included, so do not load both.

`@presso-ui/css`의 `ps-*` 클래스도 모두 들어 있으니 둘을 함께 불러오지 마세요.

[Docs](https://presso-ui.vercel.app/en/start) · [문서](https://presso-ui.vercel.app/ko/start)

MIT

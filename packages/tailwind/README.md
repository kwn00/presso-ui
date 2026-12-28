# @presso-ui/tailwind

The styles of Presso for Tailwind CSS v4, with its colours and surfaces as utilities. Use it in place of `@presso-ui/css`.

Tailwind CSS v4용 Presso 스타일이에요. 색과 면을 유틸리티로 쓸 수 있어요. `@presso-ui/css` 대신 쓰세요.

```sh
npm i @presso-ui/react @presso-ui/tailwind
```

```css
@import "tailwindcss";
@import "@presso-ui/tailwind";
```

```tsx
import { Button } from '@presso-ui/react'

<Button tone="accent" className="mt-6 w-full">Save</Button>

// Something Presso lacks, made from the same surfaces
<button className="cap grid h-key place-items-center px-4">12 likes</button>
```

| | |
|---|---|
| Surfaces | `cap` `cap-accent` `cap-solid` `cap-low` `well` |
| Colours | `bg-ground` `text-ink` `text-muted` `bg-cap` `bg-accent` `text-bad` … |
| Sizes | `h-key` `gap-gap` `rounded-key` |
| Variants | `pressed:` `latched:` |

All `ps-*` classes from `@presso-ui/css` are included, so do not load both.

`@presso-ui/css`의 `ps-*` 클래스도 모두 들어 있으니 둘을 함께 불러오지 마세요.

[Docs](https://presso-ui.vercel.app/en/react/tailwind) · [문서](https://presso-ui.vercel.app/ko/react/tailwind)

MIT

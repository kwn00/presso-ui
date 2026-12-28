# 프레소 · Presso

**누르고 싶은 화면.** React용 디자인시스템이에요. 스타일은 CSS와 Tailwind CSS 중에서 골라요.

[문서](https://presso-ui.vercel.app/ko) · [English](./README.md)

![프레소](./apps/docs/public/og.png)

누를 수 있는 건 솟아 있고, 누르면 들어갑니다.

- **솟은 건 누른다.** 동작하는 것만 솟아요.
- **파인 건 담는다.** 입력창과 슬라이더 홈에는 값이 들어가요.
- **평평한 건 읽는다.** 글과 표는 바탕에 바로 놓아요.
- **위험한 건 버틴다.** 되돌릴 수 없는 일은 꾹 눌러야 해요.

상태도 높이로 말해요. 일하는 버튼은 끝날 때까지 내려가 있고, 고른 버튼은 다른 것을 고를 때까지 내려가 있어요.

## 설치

컴포넌트는 똑같아요. 스타일만 프로젝트에 맞게 고르세요.

```sh
npm i @presso-ui/react @presso-ui/css        # CSS로 쓸 때
```

```sh
npm i @presso-ui/react @presso-ui/tailwind   # Tailwind CSS v4로 쓸 때
```

[설치](https://presso-ui.vercel.app/ko/react/install) · [Tailwind CSS](https://presso-ui.vercel.app/ko/react/tailwind) · [React 없이 쓰기](https://presso-ui.vercel.app/ko/html)

## 패키지

| | | |
|---|---|---|
| 플랫폼 | `@presso-ui/react` | React 컴포넌트 |
| 스타일 (하나만) | `@presso-ui/css` | CSS |
| | `@presso-ui/tailwind` | 같은 스타일에 유틸리티를 더한 Tailwind CSS v4용 |
| 공통 | `@presso-ui/core` | 꾹 누르기, 누름 반응, 소리, 알림. 프레임워크가 필요 없어요 |
| | `@presso-ui/tokens` | 색, 크기, 움직임 데이터 |

## AI와 함께 쓰기

```sh
npx skills add kwn00/presso-ui
```

Claude Code, Cursor, Codex가 프레소를 제대로 쓰게 돼요. 문서는 [llms.txt](https://presso-ui.vercel.app/ko/llms.txt)로도 볼 수 있어요.

## 블렌드

네 가지를 고르면 나만의 블렌드가 돼요. `roast-click-low-compact`처럼 짧아서 공유하기 쉬워요.

| | |
|---|---|
| `theme` | `steel` `roast` `matcha` `soda` `auto` |
| `press` | `smooth` `bump` `click` |
| `height` | `low` `mid` `high` |
| `density` | `compact` `regular` `roomy` |

MIT

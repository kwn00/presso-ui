# @presso-ui/core

Presso behaviour for the browser, without a framework.

프레임워크 없이 쓰는 Presso의 브라우저 동작이에요.

```sh
npm i @presso-ui/core
```

```js
import { startPresso, setSound, toast, HOLD_EVENT } from '@presso-ui/core'

const stop = startPresso()              // press feedback, hold, slider, stepper
button.addEventListener(HOLD_EVENT, remove)
setSound(true)                          // off until you ask
toast('Saved', { action: { label: 'Undo', onClick: undo } })
```

`@presso-ui/react` runs this for you.

`@presso-ui/react`를 쓰면 자동으로 실행돼요.

[Docs](https://presso-ui.vercel.app/en/react/install) · [문서](https://presso-ui.vercel.app/ko/react/install)

MIT

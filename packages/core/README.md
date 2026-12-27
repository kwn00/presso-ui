# @presso/core

Presso behaviour for the browser, without a framework.

프레임워크 없이 쓰는 프레소의 브라우저 동작이에요.

```sh
npm i @presso/core
```

```js
import { startPresso, setSound, toast, HOLD_EVENT } from '@presso/core'

const stop = startPresso()              // press feedback, hold, slider, stepper
button.addEventListener(HOLD_EVENT, remove)
setSound(true)                          // off until you ask
toast('Saved', { action: { label: 'Undo', onClick: undo } })
```

`@presso/react` runs this for you.

`@presso/react`를 쓰면 자동으로 실행돼요.

MIT

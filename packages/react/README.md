# @presso-ui/react

Presso components for React 18 and up.

React 18부터 쓸 수 있는 프레소 컴포넌트예요.

```sh
npm i @presso-ui/react @presso-ui/css
```

```tsx
import { Presso, Button } from '@presso-ui/react'
import '@presso-ui/css' // or @presso-ui/tailwind in your Tailwind CSS file

<Presso theme="auto" press="bump" height="mid" density="regular" locale="ko">
  <Button tone="accent" onClick={save}>저장</Button>
  <Button onHold={remove}>꾹 눌러 지우기</Button>
</Presso>
```

Button, Row, Stack, Input, Textarea, Select, Checkbox, Switch, Choice, Tabs, Slider, Stepper, Progress, Calendar, Tag, Table, Tooltip, Dialog, toast, and a small icon set.

MIT

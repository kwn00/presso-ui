import type { Guide, Words } from './types';

const foundation = 'Foundation';
const start = 'Getting started';
const styling = 'Styling';

export const guides: Guide[] = [
  {
    id: 'foundation/rules', section: 'foundation', group: foundation, name: 'Rules',
    about: ['색을 보기 전에 손이 먼저 알게 하는 네 가지 약속이에요.', 'Four promises that let the hand know before the eye reads colour.'],
    blocks: [
      { widget: 'rules' },
      { h: ['솟은 건 누른다', 'Raised means press'] },
      { p: ['동작하는 것만 솟아요. 버튼, 탭, 고르기, 달력의 하루하루가 그래요. 누를 수 없는 카드에 그림자를 넣어 띄우지 마세요.', 'Only things that act are raised: buttons, tabs, options, every day of a calendar. Never lift a card that cannot be pressed.'] },
      { h: ['파인 건 담는다', 'Sunken means fill'] },
      { p: ['값이 들어갈 자리는 파여 있어요. 입력창, 슬라이더의 홈, 진행률의 칸, 아직 안 온 내용의 자리예요.', 'Places for a value are sunken: inputs, slider tracks, progress cells, and content still on its way.'] },
      { h: ['평평한 건 읽는다', 'Flat means read'] },
      { p: ['글, 표, 이름표, 안내는 상자에 가두지 않고 바탕에 바로 놓아요. 나눌 때는 상자 대신 여백과 줄을 쓰세요.', 'Text, tables, tags and callouts sit right on the ground. Separate them with space and lines, not boxes.'] },
      { h: ['위험한 건 버틴다', 'Danger resists'] },
      { p: ['되돌릴 수 없는 일은 빨간 버튼 대신 꾹 눌러야 해요. 색을 구분하기 어려워도 똑같이 안전해요. 되돌릴 수 있다면 바로 실행하고 되돌리기를 주세요.', 'What cannot be undone has to be held, rather than coloured red. It is just as safe for people who cannot tell the colours apart. If it can be undone, do it at once and offer an undo.'] },
      { h: ['상태는 높이로 말한다', 'State is height'] },
      { p: ['버튼이 어디까지 내려가 있는지가 곧 상태예요.', 'How far down a button is tells you its state.'] },
      { widget: 'heights' },
    ],
  },
  {
    id: 'foundation/blend', section: 'foundation', group: foundation, name: 'Blend',
    about: ['테마, 누름, 높이, 밀도를 골라 나만의 조합을 만들어요.', 'Choose a theme, press, height and density to make your own.'],
    blocks: [
      { widget: 'blend' },
      { p: ['고른 조합은 `roast-click-low-compact`처럼 짧은 이름이 되고, 링크로 공유할 수 있어요.', 'A blend has a short name such as `roast-click-low-compact`, and travels in a link.'] },
      { p: ['**코드 복사**를 눌러 `<html>`에 붙여 넣으면 그대로 적용돼요. `data-ps-theme`처럼 이미 적어 둔 값이 있으면 지우고 넣으세요. 자세한 방법은 [Theming](react/theming)에 있어요.', 'Press **Copy code** and paste it into your `<html>` tag to use this blend. Remove any `data-ps-` values already there, such as `data-ps-theme`. [Theming in React](react/theming) has the details.'] },
      { table: { head: [['무엇', 'What'], ['값', 'Values'], ['바뀌는 것', 'Changes']], rows: [
        ['`theme`', '`auto` `steel` `roast` `matcha` `soda`', ['색. `auto`는 기기 설정에 따라 `steel`이나 `roast`가 돼요', 'Colour. `auto` follows the device: `steel` or `roast`']],
        ['`press`', '`smooth` `bump` `click`', ['내려가는 움직임과 소리', 'How it goes down, and the sound']],
        ['`height`', '`low` `mid` `high`', ['솟은 높이와 모서리의 둥글기', 'How far it is raised, and how round']],
        ['`density`', '`compact` `regular` `roomy`', ['크기, 간격, 글자. 손가락으로 쓰는 기기에서는 44px보다 작아지지 않아요', 'Size, gap and text. Never below 44px on touch screens']],
      ] } },
      { h: ['소리는 꺼진 채로', 'Sound starts off'] },
      { p: ['누르는 소리는 사용자가 직접 켰을 때만 나요. 소리로만 알 수 있는 정보를 두지 마세요.', 'Presses make a sound only after someone turns it on. Never put information in the sound alone.'] },
    ],
  },
  {
    id: 'foundation/color', section: 'foundation', group: foundation, name: ['Color', 'Colour'],
    about: ['색을 이름이 아니라 맡은 일로 불러요.', 'Colours are named by the job they do.'],
    blocks: [
      { widget: 'colors' },
      { p: ['숫자는 글자와 바탕의 대비예요. 네 테마 모두 WCAG AA 기준인 4.5:1을 넘어요.', 'The figure is the contrast between text and surface. All four themes pass WCAG AA, 4.5:1.'] },
      { table: { head: [['이름', 'Name'], ['맡은 일', 'Job'], ['CSS 변수', 'CSS variable']], rows: [
        ['`ground`', ['모든 것이 놓이는 바탕', 'What everything sits on'], '`--ps-ground`'],
        ['`ink` `muted`', ['글자와 보조 글자', 'Text, and quieter text'], '`--ps-ink` `--ps-muted`'],
        ['`cap` `capEdge` `capInk`', ['솟은 면, 옆면, 그 위의 글자', 'Raised surface, its side, and text on it'], '`--ps-cap` `--ps-cap-edge` `--ps-cap-ink`'],
        ['`low`', ['버튼이 많은 곳의 낮은 면', 'Quiet surface for dense screens'], '`--ps-low`'],
        ['`solid` `solidEdge` `solidInk`', ['골라서 내려가 있는 면', 'Surface that is chosen and down'], '`--ps-solid` `--ps-solid-edge` `--ps-solid-ink`'],
        ['`accent` `accentEdge` `accentInk`', ['화면에서 가장 중요한 하나', 'The one thing that matters most'], '`--ps-accent` `--ps-accent-edge` `--ps-accent-ink`'],
        ['`well` `wellEdge`', ['파인 면과 그 안쪽 그림자', 'Sunken surface and its inner edge'], '`--ps-well` `--ps-well-edge`'],
        ['`bad`', ['오류', 'Errors'], '`--ps-bad`'],
      ] } },
      { p: ['내 색으로 테마를 만들려면 [Theming](react/theming)을 보세요.', 'To make a theme from your own colours, see [theming in React](react/theming).'] },
    ],
  },
  {
    id: 'foundation/writing', section: 'foundation', group: foundation, name: 'Writing',
    about: ['버튼을 누르기 전에 무슨 일이 일어날지 알 수 있게 써요.', 'Write so that people know what will happen before they press.'],
    blocks: [
      { table: { head: [['상황', 'When'], ['이렇게', 'Write'], ['이건 말고', 'Not']], rows: [
        [['버튼', 'Buttons'], ['저장하고 나가기', 'Save and leave'], ['확인', 'OK']],
        [['꾹 누르는 버튼', 'Hold buttons'], ['꾹 눌러 지우기', 'Hold to delete'], ['지우기', 'Delete']],
        [['질문', 'Questions'], ['저장하지 않고 나갈까요?', 'Leave without saving?'], ['정말 진행하시겠습니까?', 'Are you sure?']],
        [['오류', 'Errors'], ['숫자 0 자리에 영문 O가 있어요', 'Use a zero, not the letter O'], ['유효하지 않은 값입니다', 'Invalid value']],
        [['끝났을 때', 'When done'], ['저장했어요', 'Saved'], ['성공적으로 처리되었습니다', 'Operation successful']],
        [['비어 있을 때', 'When empty'], ['찾는 주문이 없어요. 다른 말로 찾아보세요', 'No orders match. Try another word'], ['데이터 없음', 'No data']],
      ] } },
      { h: ['정렬', 'Alignment'] },
      { p: ['글자는 왼쪽에서 시작하고, 숫자와 아이콘만 가운데 놓아요. 버튼이 넓어져도 눈이 갈 자리가 바뀌지 않아요.', 'Words start from the left; only digits and icons are centred. However wide a button gets, the eye knows where to go.'] },
    ],
  },
  {
    id: 'react/install', section: 'react', group: start, name: 'Installation',
    about: ['React 프로젝트에 Presso를 설치해요. React 18부터 쓸 수 있어요.', 'Adds Presso to a React project. React 18 and up.'],
    blocks: [
      { h: ['패키지 설치하기', 'Install the packages'] },
      { code: 'npm i @presso-ui/react @presso-ui/css' },
      { p: ['컴포넌트는 `@presso-ui/react`에, 스타일은 `@presso-ui/css`에 있어요. Tailwind CSS로 만드는 프로젝트라면 [Tailwind CSS](react/tailwind)를 보세요.', 'Components are in `@presso-ui/react`, styles in `@presso-ui/css`. If your project uses Tailwind CSS, see [Tailwind CSS](react/tailwind).'] },
      { h: ['Next.js', 'Next.js'] },
      { p: ['`app/layout.tsx`에서 스타일을 불러오고, `<html>`에 테마를 적고, 전체를 `<Presso>`로 감싸세요. 테마를 `<html>`에 적어야 내용이 짧은 화면에서도 바탕이 끝까지 칠해져요.', 'In `app/layout.tsx`, load the styles, put the theme on `<html>` and wrap everything in `<Presso>`. With the theme on `<html>`, the ground reaches the bottom of the screen even when the content is short.'] },
      { code: `import '@presso-ui/css'
import { Presso } from '@presso-ui/react'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="«ko|en»" data-ps-theme="auto">
      <body>
        <Presso locale="«ko|en»">{children}</Presso>
      </body>
    </html>
  )
}` },
      { p: ['Next.js가 만들어 준 `app/globals.css`는 불러오지 마세요. 바탕색과 버튼 모양을 덮어써요. 내 스타일도 들어 있다면 `body`와 `*` 규칙만 지우세요.', 'Do not load the `app/globals.css` that Next.js made. It overrides the ground and the buttons. If your own styles are in it, remove only its `body` and `*` rules.'] },
      { p: ['컴포넌트에 `use client`가 들어 있어서 서버 컴포넌트에서도 바로 쓸 수 있어요. 다만 `onClick`처럼 함수를 넘기는 파일에는 맨 위에 `\'use client\'`를 적어야 해요.', 'The components carry `use client`, so server components can use them directly. A file that passes a function, such as `onClick`, still needs `\'use client\'` at the top.'] },
      { h: ['Vite', 'Vite'] },
      { p: ['`index.html`의 `<html>`에 `data-ps-theme="auto"`를 적고, `src/main.tsx`에서 감싸세요. Vite가 만들어 준 `src/index.css`는 지우세요. 바탕색과 버튼 모양을 덮어써요.', 'Put `data-ps-theme="auto"` on `<html>` in `index.html`, then wrap the app in `src/main.tsx`. Remove the `src/index.css` that Vite made. It overrides the ground and the buttons.'] },
      { code: `<html lang="«ko|en»" data-ps-theme="auto">` },
      { code: `import '@presso-ui/css'
import { createRoot } from 'react-dom/client'
import { Presso } from '@presso-ui/react'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <Presso locale="«ko|en»">
    <App />
  </Presso>,
)` },
      { h: ['써 보기', 'Try it'] },
      { p: ['Next.js에서는 `app/page.tsx`에, Vite에서는 `src/App.tsx`에 그대로 넣어 보세요.', 'Put this in `app/page.tsx` in Next.js, or in `src/App.tsx` in Vite, just as it is.'] },
      { code: `'use client'
import { Button, toast } from '@presso-ui/react'

export default function Page() {
  return <Button tone="accent" onClick={() => toast('«저장했어요|Saved»')}>«저장|Save»</Button>
}` },
      { p: ['AI 도구로 만들고 있다면 [스킬](ai)을 설치하고 “Presso 설치해 줘”라고 부탁해도 돼요.', 'If you build with an AI tool, install the [skill](ai) and ask it to set up Presso.'] },
      { h: ['알아 두기', 'Good to know'] },
      { list: [
        ['**글꼴:** 함께 설치되지 않아요. 기기에 Pretendard가 없으면 기본 글꼴로 보이니, [Fonts](react/fonts)를 보고 넣어 주세요.', '**Font:** it is not installed along with the packages. Without Pretendard on the device you get the system font, so add it as [Fonts](react/fonts) says.'],
        ['**지원 브라우저:** Chrome 111, Safari 16.4, Firefox 128부터예요. Tailwind CSS v4와 같아요.', '**Browsers:** Chrome 111, Safari 16.4 and Firefox 128 or later, the same as Tailwind CSS v4.'],
      ] },
    ],
  },
  {
    id: 'react/forms', section: 'react', group: start, name: 'Forms',
    about: ['이름, 도움말, 오류를 모든 입력 컴포넌트에 같은 방법으로 붙여요.', 'Every field takes its label, help and error in the same way.'],
    blocks: [
      { widget: 'form' },
      { h: ['이름, 도움말, 오류', 'Label, help and error'] },
      { p: ['`Input`, `Textarea`, `Select`, `Choice`, `Chips`, `Slider`, `Stepper`가 모두 받아요. `Checkbox`는 안에 적은 글자가 이름이라 `label`이 없어요.', '`Input`, `Textarea`, `Select`, `Choice`, `Chips`, `Slider` and `Stepper` all take these. `Checkbox` has no `label`, because the words inside it are its name.'] },
      { table: { head: [['속성', 'Prop'], ['하는 일', 'What it does']], rows: [
        ['`label`', ['늘 보이는 이름. 화면에 이미 이름이 있으면 대신 `aria-label`을 쓰세요', 'A name that is always visible. Use `aria-label` instead when the screen already has one']],
        ['`help`', ['미리 알려 줄 말. 오류가 있는 동안에는 오류가 대신 보여요', 'Something to know in advance. An error takes its place']],
        ['`error`', ['어떻게 고치는지. 넘기면 잘못된 칸으로 표시하고, 스크린 리더가 함께 읽어요', 'How to fix it. It marks the field, and screen readers read it along']],
        ['`required`', ['비워 두면 보내지 못해요. `Slider`와 `Stepper`는 늘 값이 있어서 필요 없어요', 'The form cannot be sent without it. `Slider` and `Stepper` always have a value and do not need it']],
      ] } },
      { h: ['브라우저에 맡기기', 'Leaving it to the browser'] },
      { p: ['`name`과 `required`만 적으면 돼요. 빠진 곳이 있으면 브라우저가 그 칸으로 옮겨 가서 알려 주고, 값은 `FormData`로 한꺼번에 받아요.', 'All it takes is `name` and `required`. If something is missing, the browser goes there and says so. `FormData` holds all the values.'] },
      { code: `'use client'
import { Button, Checkbox, Choice, Input, Stack } from '@presso-ui/react'

export function SignUp({ send }: { send: (data: FormData) => void }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); send(new FormData(event.currentTarget)) }}>
      <Stack>
        <Input label="«이메일|Email»" name="email" type="email" required />
        <Choice
          label="«쓰는 곳|Where you use it»" name="use" required
          options={[{ value: 'work', label: '«회사|Work»' }, { value: 'home', label: '«집|Home»' }]}
        />
        <Checkbox name="terms" required>«이용약관에 동의해요|I agree to the terms»</Checkbox>
        <Button type="submit" tone="accent">«가입하기|Sign up»</Button>
      </Stack>
    </form>
  )
}` },
      { h: ['직접 알려 주기', 'Saying it yourself'] },
      { p: ['서버가 돌려준 오류처럼 직접 정한 말은 `error`로 넘기세요. 그리고 `ref`로 첫 번째 잘못된 칸에 초점을 옮겨 주세요. `Choice`와 `Chips`의 `ref`는 고른 것을, 없으면 첫 번째를 가리켜요.', 'Pass words of your own, such as an error from the server, as `error`. Then use `ref` to move focus to the first field that needs fixing. The `ref` of `Choice` and `Chips` is the chosen option, or else the first.'] },
      { p: ['서버 컴포넌트에서는 `error={error ?? null}`로 적어 주세요. 값이 없는 속성은 브라우저까지 전해지지 않아서, 오류가 나타날 때 칸이 새로 만들어져요.', 'In a server component, write `error={error ?? null}`. A prop without a value does not reach the browser, and the field would be built anew when the error appears.'] },
      { code: `<Choice
  ref={ship} label="«배송|Delivery»" name="ship" options={ships}
  error={errors.ship}
/>` },
      { h: ['React Hook Form', 'React Hook Form'] },
      { p: ['`Input`, `Textarea`, `Select`, `Checkbox`에는 `register`를, 값을 바로 넘겨주는 `Choice`, `Chips`, `Slider`, `Stepper`에는 `Controller`를 쓰세요. 오류가 나면 그 칸으로 초점도 옮겨 줘요. 이때 `register`로 적은 칸을 먼저 보니까, 섞어 쓴다면 아래 예시처럼 뒤쪽 칸도 `Controller`로 적어야 위에서부터 차례로 가요.', 'Use `register` for `Input`, `Textarea`, `Select` and `Checkbox`, and `Controller` for `Choice`, `Chips`, `Slider` and `Stepper`, which hand you the value itself. It also moves focus to the field with the error. Fields with `register` come first there, so in a mixed form write the later ones with `Controller` too, as below, to go from top to bottom.'] },
      { code: `'use client'
import { Controller, useForm } from 'react-hook-form'
import { Button, Checkbox, Choice, Input, Stack, toast } from '@presso-ui/react'

const ships = [
  { value: 'home', label: '«택배|To my door»' },
  { value: 'shop', label: '«직접 받기|Pick up»' },
]

export function Order() {
  const { control, register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '', ship: '', terms: false },
  })
  return (
    <form noValidate onSubmit={handleSubmit(() => { toast('«주문했어요|Ordered»') })}>
      <Stack>
        <Input
          label="«이메일|Email»" type="email" error={errors.email?.message}
          {...register('email', { required: '«이메일을 적어 주세요|Write your email»' })}
        />
        <Controller
          name="ship" control={control} rules={{ required: '«받을 방법을 골라 주세요|Choose how to receive it»' }}
          render={({ field, fieldState }) => (
            <Choice label="«배송|Delivery»" options={ships} error={fieldState.error?.message} {...field} />
          )}
        />
        <Controller
          name="terms" control={control} rules={{ required: '«동의해야 주문할 수 있어요|You need to agree before you can order»' }}
          render={({ field: { value, ...field }, fieldState }) => (
            <Checkbox checked={value} error={fieldState.error?.message} {...field}>«이용약관에 동의해요|I agree to the terms»</Checkbox>
          )}
        />
        <Button type="submit" tone="accent">«주문하기|Order»</Button>
      </Stack>
    </form>
  )
}` },
    ],
  },
  {
    id: 'react/theming', section: 'react', group: styling, name: 'Theming',
    about: ['블렌드를 고르고, 일부만 바꾸고, 내 색으로 만들어요.', 'Choose a blend, change part of it, and use your own colours.'],
    blocks: [
      { h: ['블렌드 고르기', 'Choosing a blend'] },
      { p: ['화면 전체의 블렌드는 `<html>`에 적어요.', 'The blend of the whole page goes on `<html>`.'] },
      { code: `<html data-ps-theme="roast" data-ps-press="click" data-ps-height="low" data-ps-density="compact">` },
      { p: ['값마다 어떻게 달라지는지는 [Blend](foundation/blend)에서 직접 바꿔 보세요.', 'Try every value yourself on the [blend](foundation/blend) page.'] },
      { h: ['일부만 바꾸기', 'Changing one part'] },
      { p: ['`<Presso>`를 겹쳐 쓰면 안쪽만 바뀌어요. 적지 않은 값은 바깥에서 물려받아요.', 'Nest `<Presso>` to change only what is inside. Anything you leave out is inherited.'] },
      { code: `<Page />
<Presso density="compact">
  <OrderTable />
</Presso>` },
      { props: 'PressoProps' },
      { h: ['내 색으로 만들기', 'Using your own colours'] },
      { p: ['가까운 테마에서 시작해 필요한 색만 바꾸세요. `checkTheme`이 읽기 어려운 짝을 알려 줘요.', 'Start from the nearest theme and change what you need. `checkTheme` lists any pair that is hard to read.'] },
      { code: 'npm i @presso-ui/tokens' },
      { code: `import { Presso } from '@presso-ui/react'
import { themes, checkTheme } from '@presso-ui/tokens'

const mine = {
  ...themes.steel,
  accent: '#ffb300',
  accentEdge: '#a86f00',
  accentInk: '#2b1c00',
}

console.log(checkTheme(mine)) // «[]이면 통과|[] means it passes»

<Presso theme={mine} style={{ minHeight: '100dvh', display: 'flow-root' }}>…</Presso>` },
      { p: ['색은 `#ffb300`처럼 16진수로 적으세요. 다른 표기는 대비를 잴 수 없어서, `checkTheme`이 `NaN`으로 알려 줘요. 내 색은 `<html>`에 적을 수 없으니 높이를 직접 채워 주세요. `<html>`의 `data-ps-theme`은 그대로 두세요. 화면 가장자리의 여백을 없애 줘요.', 'Write colours in hex, such as `#ffb300`. Contrast cannot be measured in any other form, and `checkTheme` reports it as `NaN`. Your own colours cannot go on `<html>`, so fill the height yourself. Keep `data-ps-theme` on `<html>`. It removes the margin around the page.'] },
      { h: ['고른 블렌드 기억하기', 'Remembering a choice'] },
      { p: ['`saveBlend`로 저장하고 `<head>`에 `blendScript`를 넣으면, 다시 왔을 때 깜빡임 없이 고른 모습으로 열려요. Next.js에서는 `app/layout.tsx`에 넣으세요. 이때 `<Presso>`에는 값을 적지 마세요. `<html>`의 값을 물려받아야 하거든요.', 'Store it with `saveBlend` and put `blendScript` in `<head>`, and the next visit opens in that blend without a flash. In Next.js that goes in `app/layout.tsx`. Leave the values off `<Presso>`, so that it inherits from `<html>`.'] },
      { code: 'npm i @presso-ui/core' },
      { code: `import { blendScript } from '@presso-ui/core'
import { Presso } from '@presso-ui/react'

<html lang="«ko|en»" data-ps-theme="auto" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: blendScript }} />
  </head>
  <body>
    <Presso locale="«ko|en»">{children}</Presso>
  </body>
</html>` },
      { p: ['Vite에서는 `vite.config.ts`가 `index.html`에 넣어 주게 하세요.', 'In Vite, have `vite.config.ts` write it into `index.html`.'] },
      { code: `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { blendScript } from '@presso-ui/core'

export default defineConfig({
  plugins: [
    react(),
    { name: 'blend', transformIndexHtml: () => [{ tag: 'script', children: blendScript }] },
  ],
})` },
      { p: ['설정 화면에서는 `readBlend`로 지금 고른 것을 보여 주세요. 서버는 저장된 값을 모르니, 브라우저가 읽을 때까지는 아무것도 고르지 않은 채로 두세요.', 'On a settings page, show the current choice with `readBlend`. The server cannot know what was saved, so leave nothing chosen until the browser has read it.'] },
      { code: `'use client'
import { useState, useSyncExternalStore } from 'react'
import { Choice, readBlend, saveBlend } from '@presso-ui/react'

const themes = [
  { value: 'auto', label: '«기기와 같게|Same as device»' },
  { value: 'steel', label: '«밝게|Light»' },
  { value: 'roast', label: '«어둡게|Dark»' },
]
const never = () => () => {}

export function ThemeChoice() {
  const saved = useSyncExternalStore(never, () => readBlend()?.theme ?? 'auto', () => null)
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <Choice
      label="«테마|Theme»" options={themes} value={picked ?? saved}
      onChange={(theme) => { setPicked(theme); saveBlend({ theme }) }}
    />
  )
}` },
      { h: ['소리', 'Sound'] },
      { p: ['소리는 늘 꺼진 채로 시작해요. 사용자가 켰을 때만 `sound`를 넘기세요.', 'Sound always starts off. Pass `sound` only once someone has turned it on.'] },
      { code: '<Presso sound={soundOn}>…</Presso>' },
    ],
  },
  {
    id: 'react/fonts', section: 'react', group: styling, name: 'Fonts',
    about: ['Presso는 글꼴 이름만 적어 두고, 파일은 내려받지 않아요.', 'Presso names a font but does not download it.'],
    blocks: [
      { p: ['설치된 Pretendard가 있으면 그걸 쓰고, 없으면 기기의 기본 글꼴로 보여요. 어느 기기에서나 같은 모습으로 보이게 하려면 Pretendard를 함께 설치하세요.', 'It uses Pretendard when the device has it, and the system font when it does not. To look the same everywhere, install Pretendard too.'] },
      { code: 'npm i pretendard' },
      { code: `import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@presso-ui/css'` },
      { h: ['다른 글꼴 쓰기', 'Using another font'] },
      { p: ['`--ps-font`만 바꾸면 모든 컴포넌트가 따라와요. 굵기가 여러 단계인 가변 글꼴이 잘 어울려요.', 'Change `--ps-font` and every component follows. Variable fonts with many weights suit it best.'] },
      { code: `:root {
  --ps-font: "Inter Variable", system-ui, sans-serif;
}` },
    ],
  },
  {
    id: 'react/tailwind', section: 'react', group: styling, name: 'Tailwind CSS',
    about: ['Tailwind CSS로 만드는 프로젝트에서 Presso를 써요. v4가 필요해요.', 'Uses Presso in a project built with Tailwind CSS. Needs v4.'],
    blocks: [
      { h: ['설정하기', 'Set it up'] },
      { p: ['`@presso-ui/css` 자리에 `@presso-ui/tailwind`를 넣으면 돼요. 같은 스타일이 들어 있으니 둘을 함께 불러오지 마세요.', 'Use `@presso-ui/tailwind` in place of `@presso-ui/css`. It holds the same styles, so do not load both.'] },
      { code: 'npm i @presso-ui/react @presso-ui/tailwind' },
      { code: `@import "tailwindcss";
@import "@presso-ui/tailwind";` },
      { p: ['Next.js에서는 `app/globals.css`에 적고, 거기 있던 `body` 규칙은 지우세요. 바탕색을 덮어써요.', 'In Next.js these go in `app/globals.css`. Remove the `body` rule that is already there. It overrides the ground.'] },
      { p: ['`<Presso>`로 감싸는 것은 [Installation](react/install)과 같아요. 컴포넌트도 똑같이 써요.', 'Wrapping in `<Presso>` is the same as in [Installation](react/install), and so are the components.'] },
      { h: ['컴포넌트에 유틸리티 더하기', 'Utilities on components'] },
      { p: ['컴포넌트의 스타일보다 유틸리티가 이겨요. 여백이나 너비를 `className`으로 바로 바꾸세요.', 'Utilities win over component styles, so set margins and widths right in `className`.'] },
      { code: `<Button tone="accent" className="mt-6 w-full">«저장|Save»</Button>` },
      { h: ['토큰을 유틸리티로 쓰기', 'Tokens as utilities'] },
      { p: ['화면을 짤 때도 같은 색과 크기를 쓰세요. 테마를 바꾸면 함께 바뀌어요.', 'Lay out screens with the same colours and sizes. They change along with the theme.'] },
      { code: `<section className="bg-ground text-ink">
  <h2 className="text-2xl font-bold">«이번 달 주문|Orders this month»</h2>
  <p className="text-muted">«어제보다 12건 많아요|12 more than yesterday»</p>
</section>` },
      { table: { head: [['종류', 'Kind'], ['이름', 'Names']], rows: [
        [['색', 'Colours'], '`ground` `ink` `muted` `cap` `cap-edge` `cap-ink` `low` `solid` `solid-edge` `solid-ink` `accent` `accent-edge` `accent-ink` `well` `well-edge` `bad`'],
        [['크기', 'Sizes'], '`h-key` `gap-gap` `rounded-key`'],
        [['상태', 'Variants'], '`pressed:` `latched:`'],
      ] } },
      { p: ['색 이름은 `bg-`, `text-`, `border-`처럼 색을 받는 유틸리티에 모두 붙일 수 있어요.', 'Colour names work with any utility that takes a colour, such as `bg-`, `text-` and `border-`.'] },
      { h: ['없는 컴포넌트는 직접 만들기', 'Making what is missing'] },
      { p: ['`cap`은 솟은 면, `well`은 파인 면이에요. 누르는 움직임까지 들어 있어서, Presso에 없는 컴포넌트도 같은 규칙으로 만들 수 있어요. 먼저 [Components](components/button)에 비슷한 것이 있는지 확인하세요.', '`cap` is a raised surface and `well` a sunken one. The press motion comes with them, so anything Presso lacks can follow the same rules. Check the [components](components/button) first.'] },
      { code: `<button className="cap grid h-key place-items-center px-4 font-semibold">«좋아요 12|12 likes»</button>
<button className="cap cap-accent h-key px-4 font-semibold">«구독하기|Subscribe»</button>
<div className="well h-key px-4">«여기에 놓으세요|Drop it here»</div>` },
      { p: ['`cap-accent`, `cap-solid`, `cap-low`는 `cap`과 함께 쓰는 색이에요.', '`cap-accent`, `cap-solid` and `cap-low` are colours to use along with `cap`.'] },
    ],
  },
  {
    id: 'react/layers', section: 'react', group: styling, name: 'Cascade layers',
    about: ['내가 쓴 CSS가 Presso의 스타일을 이기게 해요.', 'Lets the CSS you write win over Presso.'],
    blocks: [
      { p: ['`@presso-ui/css`의 규칙은 모두 `@layer presso` 안에 있어요. 레이어 밖에 쓴 규칙은 늘 레이어 안의 규칙을 이기니까, 내 CSS는 따로 할 일 없이 먹혀요.', 'Everything in `@presso-ui/css` sits in `@layer presso`. Rules outside a layer always beat rules inside one, so your CSS wins with nothing to set up.'] },
      { code: `.my-button { border-radius: 99px; }` },
      { h: ['초기화 CSS는 앞 레이어에', 'Put resets in an earlier layer'] },
      { p: ['같은 이유로 초기화 CSS도 Presso를 이겨요. `* { margin: 0 }` 같은 규칙이 버튼의 옆면 자리를 지우지 않도록 앞선 레이어에 넣어 주세요. 이 파일은 **`@presso-ui/css`보다 먼저** 불러와야 해요. 레이어의 순서는 처음 나온 순서로 정해지거든요.', 'For the same reason a reset beats Presso too. Put rules like `* { margin: 0 }` in an earlier layer, or they remove the room for a button’s side. Load this file **before `@presso-ui/css`**, because layers are ordered by when they first appear.'] },
      { code: `@layer reset, presso;

@layer reset {
  * { margin: 0; }
}` },
      { p: ['Tailwind CSS를 v3로 쓰고 있다면 `@tailwind base`를 `@layer reset` 안에 넣어 주세요. 그러지 않으면 버튼의 바탕이 사라져요.', 'On Tailwind CSS v3, put `@tailwind base` inside `@layer reset`. Otherwise buttons lose their surface.'] },
      { p: ['Tailwind CSS v4를 쓰면 순서가 이미 맞춰져 있어서 이 설정이 필요 없어요.', 'With Tailwind CSS v4 the order is already right, and you can skip this.'] },
    ],
  },
  {
    id: 'ai', section: 'ai', group: 'AI', name: ['AI와 함께 쓰기', 'Using it with AI'],
    about: ['Claude Code, Cursor, Codex 같은 도구가 Presso를 제대로 쓰게 해요.', 'Helps Claude Code, Cursor, Codex and others use Presso well.'],
    blocks: [
      { h: ['스킬', 'Skill'] },
      { p: ['프로젝트에서 한 번 실행하면, 쓰고 있는 도구에 맞는 자리에 설치돼요.', 'Run this once in your project. It installs to the right place for the tools you use.'] },
      { code: 'npx skills add kwn00/presso-ui' },
      { p: ['설치한 뒤에는 평소처럼 부탁하세요.', 'Then ask as you normally would.'] },
      { list: [
        ['“Presso 설치해 줘”', '“Set up Presso”'],
        ['“Presso로 주문 목록 화면을 만들어 줘”', '“Build an order list with Presso”'],
        ['“이 화면이 Presso 규칙에 맞는지 봐 줘”', '“Does this screen follow the Presso rules?”'],
      ] },
      { p: ['스킬은 이 사이트의 최신 문서를 읽고 답해요. 최신 버전으로 바꾸려면 `npx skills update`, 지우려면 `npx skills remove presso-ui`를 쓰세요.', 'The skill reads the latest docs on this site. Use `npx skills update` to update it and `npx skills remove presso-ui` to take it out.'] },
      { h: ['AI가 읽는 문서', 'Docs for models'] },
      { p: ['사람이 보는 문서와 같은 원본에서 나와요. 어떤 페이지든 주소 끝에 `.md`를 붙이면 글만 볼 수 있어요.', 'They come from the same source as these pages. Add `.md` to any address to get plain text.'] },
      { table: { head: [['주소', 'Address'], ['내용', 'What it holds']], rows: [
        ['[/llms.txt](/llms.txt)', ['영어 문서 목록', 'Index of the English docs']],
        ['[/ko/llms.txt](/ko/llms.txt)', ['한국어 문서 목록', 'Index of the Korean docs']],
        ['[/llms-full.txt](/llms-full.txt)', ['영어 문서 전체', 'All the English docs in one file']],
      ] } },
    ],
  },
  {
    id: 'react/changes', section: 'react', group: 'Updates', name: 'Changes',
    about: ['버전마다 달라진 것을 적어요.', 'What is different in each version.'],
    blocks: [
      { h: ['0.3.2', '0.3.2'] },
      { p: ['실제 앱 화면을 Presso로 만들어 보면서 부딪힌 것을 고쳤어요. 거의 모두 `Dialog` 이야기예요.', 'Fixes for what got in the way while building the screens of a real app. Nearly all of it is about `Dialog`.'] },
      { list: [
        ['달라짐: `actions`가 없는 `Dialog`는 제목 옆에 닫기 버튼이 생겨요. 직접 만든 닫기 버튼이 있다면 `closeButton={false}`로 끄세요.', 'Changed: a `Dialog` without `actions` has a close button beside its title. If you made one yourself, turn this one off with `closeButton={false}`.'],
        ['`dismissible="escape"`가 생겼어요. 바깥을 눌러도 닫히지 않고, Esc로는 닫혀요.', 'New: `dismissible="escape"` ignores a press outside and still closes on Escape.'],
        ['달라짐: 휴대폰처럼 손가락으로 쓰는 화면에서는 `Dialog`가 제목부터 시작해요. 열자마자 키보드가 올라오지 않아요. 바로 써야 하는 칸에는 `autoFocus`를 켜세요.', 'Changed: on touch screens a `Dialog` starts at its title, so no keyboard comes up as it opens. Set `autoFocus` on a field that people should type in at once.'],
        ['확인창, 메뉴, 알림을 빠르게 두 번 눌러 닫아도, 그 밑에 있던 것이 눌리지 않아요.', 'A double press that closes a dialog, a menu or a toast no longer presses what was underneath.'],
        ['알림이 확인창의 버튼을 가리지 않고 그 위로 올라가요.', 'A toast no longer covers the buttons of a dialog, but goes above them.'],
        ['긴 확인창을 스크롤해도 아래 버튼 대신 그 밑의 `Slider`, `Switch`, `Checkbox`가 눌리지 않아요.', 'In a long dialog that is scrolled, the `Slider`, `Switch` or `Checkbox` under the buttons no longer takes their presses.'],
      ] },
      { h: ['0.3.1', '0.3.1'] },
      { list: [
        ['Safari에서 긴 확인창 안의 칸을 Tab으로 옮겨 다닐 때, 칸이 아래 버튼 뒤나 확인창 위로 숨지 않아요.', 'In Safari, moving through the fields of a long dialog with Tab no longer leaves them behind the buttons or above the top edge.'],
      ] },
      { h: ['0.3.0', '0.3.0'] },
      { p: ['폼을 다듬었어요. 입력 컴포넌트가 모두 이름, 도움말, 오류를 같은 방법으로 받아요. 자세한 건 [Forms](react/forms)에 있어요.', 'This one is about forms. Every field now takes its label, help and error in the same way. See [Forms](react/forms).'] },
      { list: [
        ['달라짐: `Choice`, `Chips`, `Stepper`의 `label`이 화면에 보여요. 예전처럼 숨기려면 `aria-label`로 바꾸세요.', 'Changed: the `label` of `Choice`, `Chips` and `Stepper` is shown. To keep it out of sight as before, use `aria-label`.'],
        ['달라짐: 이름이 보이면 `Input`처럼 바깥을 감싸는 요소가 생겨요. `className`이나 `style`로 `grid-column`, `margin`, `flex`를 주고 있었다면, 바깥에 요소를 하나 두고 거기로 옮겨 주세요.', 'Changed: with a visible label they sit inside a wrapper, as `Input` does. If you place one with `grid-column`, `margin` or `flex` through `className` or `style`, move that to an element of your own around it.'],
        ['`Checkbox`, `Choice`, `Chips`, `Slider`, `Stepper`가 `help`와 `error`를 받아요. `Slider`는 `label`도 받아요.', '`Checkbox`, `Choice`, `Chips`, `Slider` and `Stepper` take `help` and `error`. `Slider` takes a `label` too.'],
        ['`Choice`와 `Chips`에 `required`와 `disabled`가 생겼어요.', 'New: `required` and `disabled` on `Choice` and `Chips`.'],
        ['`Choice`, `Chips`, `Stepper`가 `ref`를 받아서, 오류가 난 곳으로 초점을 옮길 수 있어요.', '`Choice`, `Chips` and `Stepper` take a `ref`, so you can move focus to the one with an error.'],
        ['`Menu`의 항목에 `onHold`가 생겼어요. 목록 안에서도 지우기는 꾹 눌러야 해요.', 'New: `onHold` on the items of a `Menu`, so that deleting takes a hold there too.'],
        ['날짜, 시간, 파일 칸이 Presso답게 보여요.', 'Date, time and file fields look the part.'],
        ['표의 머리글을 `position: sticky`로 고정해도 아래 선이 남아 있어요.', 'The line under a table header stays when you make it `position: sticky`.'],
        ['달라짐: 그래서 `Table`의 테두리를 더는 합치지 않아요. `tr`, `thead`, `tbody`, `tfoot`에 그은 선은 보이지 않으니 `th`와 `td`에 그어 주세요.', 'Changed: for that, `Table` no longer collapses its borders. Lines drawn on `tr`, `thead`, `tbody` or `tfoot` do not show, so draw them on `th` and `td`.'],
        ['달라짐: `Stepper`에 숫자를 직접 쓰면 쓰는 동안 `onChange`가 불려요. 전에는 칸을 떠날 때 불렸어요.', 'Changed: typing a number into a `Stepper` calls `onChange` as you type. It used to wait until you left the field.'],
        ['폼을 초기화한 뒤에도 `Choice`가 고른 것을 잃지 않아요. 서버 액션이 오류를 돌려줄 때 생기던 일이에요.', '`Choice` keeps what it should after a form resets, as happens when a server action returns errors.'],
        ['`toast`의 글자가 0.05초 뒤에 들어가요. 더 많은 스크린 리더가 읽게 하려는 거예요. 테스트에서 바로 찾고 있다면 기다려 주세요.', 'The words of a `toast` go in after 0.05 seconds, so that more screen readers read them. If a test looks for them at once, let it wait.'],
        ['달라짐: 칸이 든 `Stack`은 간격이 넓어졌어요. `Stepper`의 `id`는 입력칸에 붙어요.', 'Changed: a `Stack` of fields has wider gaps. The `id` of a `Stepper` goes on its input.'],
      ] },
      { h: ['0.2.2', '0.2.2'] },
      { list: [
        ['확인창이 열려 있는 동안 뒤 화면이 움직이지 않아요. 긴 확인창은 제목부터 보이고, 버튼은 늘 아래에 있어요.', 'The page behind an open dialog stays still. A long dialog opens at its title, with its buttons always at the bottom.'],
        ['`Menu`와 `Tooltip`이 스크롤되는 표나 화면 끝에서 잘리지 않아요. 목록은 스크롤해도 버튼을 따라다녀요.', '`Menu` and `Tooltip` are no longer cut off by a scrolling table or the edge of the screen, and a menu follows its button as things scroll.'],
        ['휴대폰에서 꾹 누르는 버튼 위를 쓸어도 화면이 스크롤돼요.', 'On phones, a swipe that starts on a hold button scrolls the page.'],
        ['`Calendar`가 `min`과 `max` 밖의 달로 넘어가지 않아요.', '`Calendar` does not page past the months of `min` and `max`.'],
        ['달라짐: `Menu`의 목록은 이제 스크립트가 자리를 정해요. `.ps-menu-list`의 위치를 직접 바꿔 두었다면 지워 주세요.', 'Changed: a script now places the list of a `Menu`. If you moved `.ps-menu-list` yourself, remove that.'],
      ] },
      { h: ['0.2.1', '0.2.1'] },
      { p: ['실제로 쓰면서 부딪힐 문제를 모아 고쳤어요.', 'Fixes for problems you would run into in real use.'] },
      { list: [
        ['`<html>`에 적은 `height="low"`, `press="smooth"`, `density="compact"`가 무시되지 않아요.', '`height="low"`, `press="smooth"` and `density="compact"` are no longer ignored on `<html>`.'],
        ['최신 TypeScript에서 `import \'@presso-ui/css\'`가 오류를 내지 않아요.', '`import \'@presso-ui/css\'` type checks on current TypeScript.'],
        ['꾹 누르기: 손가락을 버튼 밖으로 빼면 멈추고, 도중에 꺼지거나 사라진 버튼은 실행되지 않아요. 스크린 리더에서도 두 번 눌러 실행할 수 있어요.', 'Hold: sliding off the button stops it, and a button that is turned off or removed meanwhile does nothing. Screen readers can confirm with a second press.'],
        ['긴 버튼 글자가 화면 밖으로 나가지 않고 줄을 바꿔요.', 'Long button labels wrap instead of running off the screen.'],
        ['확인창: `dismissible={false}`가 Esc를 여러 번 눌러도 닫히지 않고, 바깥을 눌러 닫을 때 뒤에 있는 것이 같이 눌리지 않아요. 파일 고르기를 취소해도 닫히지 않아요.', 'Dialog: `dismissible={false}` holds however often Escape is pressed, a press outside no longer reaches what is underneath, and cancelling a file picker does not close it.'],
        ['확인창이 열려 있어도 알림의 되돌리기를 누를 수 있어요. 누르려고 하는 동안에는 알림이 사라지지 않아요.', 'A toast’s Undo works while a dialog is open, and the toast waits while you are about to press it.'],
        ['입력창에 첫 오류가 나타날 때 쓰던 글자가 지워지지 않아요.', 'A field keeps what was typed when its first error appears.'],
        ['`asChild`가 `onClick`, `onHold`, `busy`, `disabled`, `ref`, `style`을 링크에 전해요.', '`asChild` passes `onClick`, `onHold`, `busy`, `disabled`, `ref` and `style` on to the link.'],
        ['겹쳐 쓴 `<Presso>`가 언어와 소리를 바깥에서 물려받아요. `lang`은 `locale`을 적었을 때만 붙어요.', 'A nested `<Presso>` inherits language and sound. `lang` is written only when `locale` is given.'],
        ['달력이 바깥에서 바꾼 날짜를 따라가고, 서버에서 그린 화면과 어긋나지 않아요.', 'Calendar follows a date set from outside, and no longer disagrees with server-rendered pages.'],
        ['`Calendar`와 `Choice`의 `value`에 `null`을 넘겨 고른 것을 지울 수 있어요. 폼을 초기화하면 `Choice`, `Chips`, `Slider`, `Stepper`도 처음으로 돌아가요.', '`Calendar` and `Choice` take `null` to clear the choice. Resetting a form also resets `Choice`, `Chips`, `Slider` and `Stepper`.'],
        ['`saveBlend`에 하나만 넘겨도 전에 저장한 나머지가 남아 있어요.', '`saveBlend` with one part keeps the parts saved earlier.'],
        ['Windows 고대비 화면에서도 버튼과 고른 상태가 보여요. 꺼진 입력창은 꺼져 보여요.', 'Buttons and chosen states show in Windows high contrast, and disabled fields look disabled.'],
        ['`checkTheme`이 읽을 수 없는 색과 흐린 글자까지 확인해요. `soda`의 보조 글자와 오류 색이 조금 밝아졌어요.', '`checkTheme` also reports colours it cannot read and text that is drawn fainter. The quieter text and errors in `soda` are slightly lighter.'],
        ['새로 생김: `Tooltip`의 `align`, `Stepper`의 `name`, `AccordionItem`의 `id`', 'New: `align` on `Tooltip`, `name` on `Stepper`, `id` on `AccordionItem`'],
        ['달라짐: `<html>`에 `data-ps-theme`을 적으면 바탕이 화면 끝까지 칠해지고 `<body>`의 여백이 없어져요. 버튼 높이는 `min-height`로 정해서, 더 낮게 만들려면 `min-height`를 바꿔야 해요.', 'Changed: `data-ps-theme` on `<html>` paints the whole page and removes the margin of `<body>`. Button height is now a `min-height`, so change that to make one shorter.'],
      ] },
      { h: ['0.2.0', '0.2.0'] },
      { list: [
        ['새 컴포넌트: `Menu`, `Chips`, `Accordion`, `Callout`, `Skeleton`', 'New components: `Menu`, `Chips`, `Accordion`, `Callout`, `Skeleton`'],
        ['`Button`에 `asChild`가 생겨서 링크를 버튼 모양으로 그릴 수 있어요.', '`Button` takes `asChild`, to draw a link as a button.'],
        ['`Dialog`에 `sheet`가 생겨서 휴대폰에서 아래에서 올라와요.', '`Dialog` takes `sheet`, to rise from the bottom on phones.'],
        ['`saveBlend`, `readBlend`, `blendScript`로 고른 블렌드를 깜빡임 없이 기억해요.', '`saveBlend`, `readBlend` and `blendScript` remember a blend without a flash.'],
        ['`@presso-ui/css/base.css`에 토큰만 담았어요. `@presso-ui/tokens`에는 누르는 움직임이 데이터로 들어갔어요.', '`@presso-ui/css/base.css` holds only the tokens, and `@presso-ui/tokens` now has press motion as data.'],
        ['고침: `toast`가 `<Presso>`의 테마를 따라가고, 열린 확인창 위에 보여요.', 'Fixed: `toast` follows the theme of `<Presso>` and shows above an open dialog.'],
        ['고침: 스크린 리더가 버튼의 글자와 `hint`를 붙여 읽지 않아요.', 'Fixed: screen readers no longer run a button’s text and `hint` together.'],
        ['달라짐: `<Presso>`에 적지 않은 값은 기본값으로 되돌아가지 않고 바깥에서 물려받아요.', 'Changed: parts left off `<Presso>` are inherited, rather than reset to the default.'],
        ['달라짐: `@presso-ui/tokens`의 `presses`가 이름 목록에서 움직임 데이터로 바뀌었어요.', 'Changed: `presses` in `@presso-ui/tokens` holds motion data, not a list of names.'],
      ] },
      { h: ['0.1.0', '0.1.0'] },
      { p: ['첫 버전이에요.', 'The first version.'] },
    ],
  },
];

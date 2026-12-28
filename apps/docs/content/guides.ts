import type { Guide, Words } from './types';

const foundation: Words = ['기초', 'Foundation'];
const start: Words = ['시작하기', 'Getting started'];
const styling: Words = ['스타일링', 'Styling'];

export const guides: Guide[] = [
  {
    id: 'foundation/rules', section: 'foundation', group: foundation, name: ['규칙', 'Rules'],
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
    id: 'foundation/blend', section: 'foundation', group: foundation, name: ['블렌드', 'Blend'],
    about: ['테마, 누름, 높이, 밀도를 골라 나만의 조합을 만들어요.', 'Choose a theme, press, height and density to make your own.'],
    blocks: [
      { widget: 'blend' },
      { p: ['고른 조합은 `roast-click-low-compact`처럼 짧은 이름이 되고, 링크로 공유할 수 있어요.', 'A blend has a short name such as `roast-click-low-compact`, and travels in a link.'] },
      { table: { head: [['무엇', 'What'], ['값', 'Values'], ['바뀌는 것', 'Changes']], rows: [
        ['`theme`', '`auto` `steel` `roast` `matcha` `soda`', ['색. `auto`는 기기 설정에 따라 `steel`이나 `roast`가 돼요', 'Colour. `auto` follows the device: `steel` or `roast`']],
        ['`press`', '`smooth` `bump` `click`', ['내려가는 움직임과 소리', 'How it goes down, and the sound']],
        ['`height`', '`low` `mid` `high`', ['솟은 높이와 모서리의 둥글기', 'How far it is raised, and how round']],
        ['`density`', '`compact` `regular` `roomy`', ['크기, 간격, 글자', 'Size, gap and text']],
      ] } },
      { h: ['소리는 꺼진 채로', 'Sound starts off'] },
      { p: ['누르는 소리는 사용자가 직접 켰을 때만 나요. 소리로만 알 수 있는 정보를 두지 마세요.', 'Presses make a sound only after someone turns it on. Never put information in the sound alone.'] },
      { p: ['적용하는 방법은 [React 테마](react/theming)에 있어요.', 'To apply one, see [theming in React](react/theming).'] },
    ],
  },
  {
    id: 'foundation/color', section: 'foundation', group: foundation, name: ['색', 'Colour'],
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
      { p: ['내 색으로 테마를 만들려면 [React 테마](react/theming)를 보세요.', 'To make a theme from your own colours, see [theming in React](react/theming).'] },
    ],
  },
  {
    id: 'foundation/writing', section: 'foundation', group: foundation, name: ['글쓰기', 'Writing'],
    about: ['버튼을 누르기 전에 무슨 일이 일어날지 알 수 있게 써요.', 'Write so that people know what will happen before they press.'],
    blocks: [
      { table: { head: [['상황', 'When'], ['이렇게', 'Write'], ['이건 말고', 'Not']], rows: [
        [['버튼', 'Buttons'], ['저장하고 나가기', 'Save and leave'], ['확인', 'OK']],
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
    id: 'react/install', section: 'react', group: start, name: ['설치', 'Installation'],
    about: ['React 프로젝트에 프레소를 설치해요. React 18부터 쓸 수 있어요.', 'Adds Presso to a React project. React 18 and up.'],
    blocks: [
      { h: ['패키지 설치하기', 'Install the packages'] },
      { code: 'npm i @presso-ui/react @presso-ui/css' },
      { p: ['컴포넌트는 `@presso-ui/react`에, 스타일은 `@presso-ui/css`에 있어요. Tailwind CSS로 만드는 프로젝트라면 [Tailwind CSS](react/tailwind)를 보세요.', 'Components are in `@presso-ui/react`, styles in `@presso-ui/css`. If your project uses Tailwind CSS, see [Tailwind CSS](react/tailwind).'] },
      { h: ['Next.js', 'Next.js'] },
      { p: ['`app/layout.tsx`에서 스타일을 불러오고 전체를 `<Presso>`로 감싸세요. 컴포넌트에 `use client`가 들어 있어서 서버 컴포넌트에서도 바로 쓸 수 있어요.', 'Load the styles in `app/layout.tsx` and wrap everything in `<Presso>`. The components carry `use client`, so server components can use them directly.'] },
      { code: `import '@presso-ui/css'
import { Presso } from '@presso-ui/react'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="«ko|en»">
      <body style={{ margin: 0 }}>
        <Presso theme="auto" locale="«ko|en»">{children}</Presso>
      </body>
    </html>
  )
}` },
      { h: ['Vite', 'Vite'] },
      { p: ['`src/main.tsx`에서 똑같이 하면 돼요.', 'Do the same in `src/main.tsx`.'] },
      { code: `import '@presso-ui/css'
import { createRoot } from 'react-dom/client'
import { Presso } from '@presso-ui/react'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <Presso theme="auto" locale="«ko|en»">
    <App />
  </Presso>,
)` },
      { h: ['써 보기', 'Try it'] },
      { code: `import { Button, toast } from '@presso-ui/react'

<Button tone="accent" onClick={() => toast('«저장했어요|Saved»')}>«저장|Save»</Button>` },
      { p: ['AI 도구로 만들고 있다면 [스킬](ai)을 설치하고 “프레소 설치해 줘”라고 부탁해도 돼요.', 'If you build with an AI tool, install the [skill](ai) and ask it to set up Presso.'] },
    ],
  },
  {
    id: 'react/theming', section: 'react', group: styling, name: ['테마', 'Theming'],
    about: ['블렌드를 고르고, 일부만 바꾸고, 내 색으로 만들어요.', 'Choose a blend, change part of it, and use your own colours.'],
    blocks: [
      { h: ['블렌드 고르기', 'Choosing a blend'] },
      { code: `<Presso theme="roast" press="click" height="low" density="compact" locale="«ko|en»">
  <App />
</Presso>` },
      { p: ['값마다 어떻게 달라지는지는 [블렌드](foundation/blend)에서 직접 바꿔 보세요.', 'Try every value yourself on the [blend](foundation/blend) page.'] },
      { h: ['일부만 바꾸기', 'Changing one part'] },
      { p: ['`<Presso>`를 겹쳐 쓰면 안쪽만 바뀌어요. 적지 않은 값은 바깥에서 물려받아요.', 'Nest `<Presso>` to change only what is inside. Anything you leave out is inherited.'] },
      { code: `<Presso theme="steel">
  <Page />
  <Presso density="compact">
    <OrderTable />
  </Presso>
</Presso>` },
      { h: ['내 색으로 만들기', 'Using your own colours'] },
      { p: ['가까운 테마에서 시작해 필요한 색만 바꾸세요. `checkTheme`이 읽기 어려운 짝을 알려 줘요.', 'Start from the nearest theme and change what you need. `checkTheme` lists any pair that is hard to read.'] },
      { code: `import { Presso, themes, checkTheme } from '@presso-ui/react'

const mine = {
  ...themes.steel,
  accent: '#ffb300',
  accentEdge: '#a86f00',
  accentInk: '#2b1c00',
}

console.log(checkTheme(mine)) // «[]이면 통과|[] means it passes»

<Presso theme={mine}>…</Presso>` },
      { h: ['고른 블렌드 기억하기', 'Remembering a choice'] },
      { p: ['`saveBlend`로 저장하고 `<head>`에 `blendScript`를 넣으면, 다시 왔을 때 깜빡임 없이 고른 모습으로 열려요. 이때 `<Presso>`에는 값을 적지 마세요. `<html>`의 값을 물려받아야 하거든요.', 'Store it with `saveBlend` and put `blendScript` in `<head>`, and the next visit opens in that blend without a flash. Leave the values off `<Presso>`, so that it inherits from `<html>`.'] },
      { code: `import { Presso, blendScript } from '@presso-ui/react'

<html lang="«ko|en»" data-ps-theme="auto" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: blendScript }} />
  </head>
  <body>
    <Presso locale="«ko|en»">{children}</Presso>
  </body>
</html>` },
      { code: `import { saveBlend } from '@presso-ui/react'

<Button onClick={() => saveBlend({ theme: 'roast' })}>«어둡게|Dark»</Button>` },
      { h: ['소리', 'Sound'] },
      { p: ['소리는 늘 꺼진 채로 시작해요. 사용자가 켰을 때만 `sound`를 넘기세요.', 'Sound always starts off. Pass `sound` only once someone has turned it on.'] },
      { code: '<Presso sound={soundOn}>…</Presso>' },
    ],
  },
  {
    id: 'react/fonts', section: 'react', group: styling, name: ['글꼴', 'Fonts'],
    about: ['프레소는 글꼴 이름만 적어 두고, 파일은 내려받지 않아요.', 'Presso names a font but does not download it.'],
    blocks: [
      { p: ['설치된 Pretendard가 있으면 그걸 쓰고, 없으면 기기의 기본 글꼴로 보여요. 어느 기기에서나 같은 모습으로 보이게 하려면 Pretendard를 함께 설치하세요.', 'It uses Pretendard when the device has it, and the system font when it does not. To look the same everywhere, install Pretendard too.'] },
      { code: 'npm i pretendard' },
      { code: `import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@presso-ui/css'` },
      { h: ['다른 글꼴 쓰기', 'Using another font'] },
      { p: ['`--ps-font`만 바꾸면 모든 부품이 따라와요. 굵기가 여러 단계인 가변 글꼴이 잘 어울려요.', 'Change `--ps-font` and every component follows. Variable fonts with many weights suit it best.'] },
      { code: `:root {
  --ps-font: "Inter Variable", system-ui, sans-serif;
}` },
    ],
  },
  {
    id: 'react/tailwind', section: 'react', group: styling, name: ['Tailwind CSS', 'Tailwind CSS'],
    about: ['Tailwind CSS로 만드는 프로젝트에서 프레소를 써요. v4가 필요해요.', 'Uses Presso in a project built with Tailwind CSS. Needs v4.'],
    blocks: [
      { h: ['설정하기', 'Set it up'] },
      { p: ['`@presso-ui/css` 자리에 `@presso-ui/tailwind`를 넣으면 돼요. 같은 스타일이 들어 있으니 둘을 함께 불러오지 마세요.', 'Use `@presso-ui/tailwind` in place of `@presso-ui/css`. It holds the same styles, so do not load both.'] },
      { code: 'npm i @presso-ui/react @presso-ui/tailwind' },
      { code: `@import "tailwindcss";
@import "@presso-ui/tailwind";` },
      { p: ['`<Presso>`로 감싸는 것은 [설치](react/install)와 같아요. 컴포넌트도 똑같이 써요.', 'Wrapping in `<Presso>` is the same as in [Installation](react/install), and so are the components.'] },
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
      { h: ['없는 부품은 직접 만들기', 'Making what is missing'] },
      { p: ['`cap`은 솟은 면, `well`은 파인 면이에요. 누르는 움직임까지 들어 있어서, 프레소에 없는 부품도 같은 규칙으로 만들 수 있어요. 먼저 [부품](components/button)에 비슷한 것이 있는지 확인하세요.', '`cap` is a raised surface and `well` a sunken one. The press motion comes with them, so anything Presso lacks can follow the same rules. Check the [components](components/button) first.'] },
      { code: `<button className="cap grid h-key place-items-center px-4 font-semibold">«좋아요 12|12 likes»</button>
<button className="cap cap-accent h-key px-4 font-semibold">«구독하기|Subscribe»</button>
<div className="well h-key px-4">«여기에 놓으세요|Drop it here»</div>` },
      { p: ['`cap-accent`, `cap-solid`, `cap-low`는 `cap`과 함께 쓰는 색이에요.', '`cap-accent`, `cap-solid` and `cap-low` are colours to use along with `cap`.'] },
    ],
  },
  {
    id: 'react/layers', section: 'react', group: styling, name: ['스타일 우선순위', 'Cascade layers'],
    about: ['내가 쓴 CSS가 프레소의 스타일을 이기게 해요.', 'Lets the CSS you write win over Presso.'],
    blocks: [
      { p: ['`@presso-ui/css`의 규칙은 모두 `@layer presso` 안에 있어요. 레이어 밖에 쓴 규칙은 늘 레이어 안의 규칙을 이기니까, 내 CSS는 따로 할 일 없이 먹혀요.', 'Everything in `@presso-ui/css` sits in `@layer presso`. Rules outside a layer always beat rules inside one, so your CSS wins with nothing to set up.'] },
      { code: `.my-button { border-radius: 99px; }` },
      { h: ['초기화 CSS는 앞 레이어에', 'Put resets in an earlier layer'] },
      { p: ['같은 이유로 초기화 CSS도 프레소를 이겨요. `* { margin: 0 }` 같은 규칙이 버튼의 옆면 자리를 지우지 않도록 앞선 레이어에 넣어 주세요.', 'For the same reason a reset beats Presso too. Put rules like `* { margin: 0 }` in an earlier layer, or they remove the room for a button’s side.'] },
      { code: `@layer reset, presso;

@layer reset {
  * { margin: 0; }
}` },
      { p: ['Tailwind CSS를 쓰면 순서가 이미 맞춰져 있어서 이 설정이 필요 없어요.', 'With Tailwind CSS the order is already right, and you can skip this.'] },
    ],
  },
  {
    id: 'html', section: 'html', group: start, name: ['HTML에서 쓰기', 'Using it in HTML'],
    about: ['React를 쓰지 않는 곳에서는 클래스를 직접 붙여요.', 'Where there is no React, add the classes yourself.'],
    blocks: [
      { h: ['불러오기', 'Load it'] },
      { p: ['빌드 도구가 없어도 돼요. 파일 하나를 불러오고 `<body>`에 `ps`를 붙이세요.', 'No build tool needed. Load one file and put `ps` on `<body>`.'] },
      { code: `<html lang="«ko|en»" data-ps-theme="auto" data-ps-press="bump" data-ps-height="mid" data-ps-density="regular">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@presso-ui/css@0.2/dist/presso.css">
  </head>
  <body class="ps" style="margin:0">
    <button class="ps-btn ps-accent">«저장|Save»</button>
  </body>
</html>` },
      { h: ['움직이게 하기', 'Make it move'] },
      { p: ['꾹 누르기, 슬라이더의 값, 수량 버튼, 알림, 소리는 `@presso-ui/core`가 맡아요. 메뉴와 탭처럼 여닫는 동작은 직접 넣어야 해요.', '`@presso-ui/core` takes care of hold, slider values, stepper buttons, toasts and sound. Opening and closing, as in menus and tabs, is up to you.'] },
      { code: `<script type="module">
  import { startPresso, toast } from 'https://cdn.jsdelivr.net/npm/@presso-ui/core@0.2/dist/index.js'
  startPresso()
</script>` },
      { h: ['부품별 마크업', 'Markup by component'] },
      { p: ['언제 쓰는지는 부품마다 있는 가이드를 보세요.', 'For when to use each one, see its guide.'] },
      { markup: true },
    ],
  },
  {
    id: 'ai', section: 'ai', group: ['AI', 'AI'], name: ['AI와 함께 쓰기', 'Using it with AI'],
    about: ['Claude Code, Cursor, Codex 같은 도구가 프레소를 제대로 쓰게 해요.', 'Helps Claude Code, Cursor, Codex and others use Presso well.'],
    blocks: [
      { h: ['스킬', 'Skill'] },
      { p: ['프로젝트에서 한 번 실행하면, 쓰고 있는 도구에 맞는 자리에 설치돼요.', 'Run this once in your project. It installs to the right place for the tools you use.'] },
      { code: 'npx skills add kwn00/presso-ui' },
      { p: ['설치한 뒤에는 평소처럼 부탁하세요.', 'Then ask as you normally would.'] },
      { list: [
        ['“프레소 설치해 줘”', '“Set up Presso”'],
        ['“프레소로 주문 목록 화면을 만들어 줘”', '“Build an order list with Presso”'],
        ['“이 화면이 프레소 규칙에 맞는지 봐 줘”', '“Does this screen follow the Presso rules?”'],
      ] },
      { p: ['스킬은 이 사이트의 최신 문서를 읽고 답해요. 고치려면 `npx skills update`, 지우려면 `npx skills remove presso-ui`를 쓰세요.', 'The skill reads the latest docs on this site. Use `npx skills update` to update it and `npx skills remove presso-ui` to take it out.'] },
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
    id: 'react/changes', section: 'react', group: ['업데이트', 'Updates'], name: ['바뀐 점', 'Changes'],
    about: ['버전마다 달라진 것을 적어요.', 'What is different in each version.'],
    blocks: [
      { h: ['0.2.1', '0.2.1'] },
      { list: [
        ['고침: `<html>`에 적은 `height="low"`, `press="smooth"`, `density="compact"`가 무시되고 기본값으로 나오던 문제를 고쳤어요.', 'Fixed: `height="low"`, `press="smooth"` and `density="compact"` were ignored when set on `<html>`, and the default showed instead.'],
      ] },
      { h: ['0.2.0', '0.2.0'] },
      { list: [
        ['새 부품: `Menu`, `Chips`, `Accordion`, `Callout`, `Skeleton`', 'New components: `Menu`, `Chips`, `Accordion`, `Callout`, `Skeleton`'],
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

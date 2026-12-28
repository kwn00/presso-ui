import type { Guide } from './types';

export const guides: Guide[] = [
  {
    id: 'start', section: 'start', name: ['시작하기', 'Get started'],
    about: ['쓰는 방식에 맞는 패키지만 설치하세요.', 'Install only the packages that suit how you work.'],
    blocks: [
      { table: { head: [['패키지', 'Package'], ['언제', 'When']], rows: [
        ['`@presso-ui/react`', ['React 18 이상에서 컴포넌트로 쓸 때', 'Components for React 18 and up']],
        ['`@presso-ui/css`', ['순수 CSS로 쓸 때. React와도 함께 써요', 'Plain CSS, also the styles for React']],
        ['`@presso-ui/tailwind`', ['Tailwind CSS v4로 쓸 때. `@presso-ui/css` 대신 써요', 'Tailwind CSS v4, in place of `@presso-ui/css`']],
        ['`@presso-ui/core`', ['React 없이 꾹 누르기, 소리, 알림이 필요할 때', 'Hold, sound and toasts without React']],
        ['`@presso-ui/tokens`', ['색과 크기를 데이터로 쓸 때', 'Colours and sizes as data']],
      ] } },
      { h: ['React', 'React'] },
      { code: 'npm i @presso-ui/react @presso-ui/css' },
      { p: ['앱의 뿌리를 `<Presso>`로 한 번 감싸면 끝이에요.', 'Wrap your app in `<Presso>` once, and that is all.'] },
      { code: `import { Presso, Button } from '@presso-ui/react'
import '@presso-ui/css'

export default function App() {
  return (
    <Presso theme="auto" locale="«ko|en»">
      <Button tone="accent">«저장|Save»</Button>
    </Presso>
  )
}` },
      { p: ['Next.js에서는 `app/layout.tsx`에 넣으세요. 컴포넌트에 `use client`가 이미 들어 있어서 서버 컴포넌트에서 바로 불러올 수 있어요.', 'In Next.js, put it in `app/layout.tsx`. The components already carry `use client`, so server components can import them directly.'] },
      { h: ['Tailwind CSS', 'Tailwind CSS'] },
      { code: 'npm i @presso-ui/tailwind' },
      { code: `@import "tailwindcss";
@import "@presso-ui/tailwind";` },
      { p: ['`cap`은 솟은 면, `well`은 파인 면이에요. 크기와 여백은 다른 유틸리티로 정하세요. React와 함께 쓸 때도 `@presso-ui/css` 대신 이 파일 하나만 불러오면 돼요.', '`cap` is a raised surface and `well` a sunken one. Size them with any other utility. With React, load this file in place of `@presso-ui/css`.'] },
      { code: `<button class="cap cap-accent h-key px-4 font-semibold">«저장|Save»</button>
<input class="well h-key w-full px-4" aria-label="«이름|Name»">` },
      { table: { head: [['종류', 'Kind'], ['이름', 'Names']], rows: [
        [['면', 'Surfaces'], '`cap` `cap-accent` `cap-solid` `cap-low` `well`'],
        [['색', 'Colours'], '`bg-ground` `bg-cap` `bg-low` `bg-well` `bg-solid` `bg-accent` `text-ink` `text-muted` `text-bad`'],
        [['크기', 'Sizes'], '`h-key` `gap-gap` `rounded-key`'],
        [['상태', 'Variants'], '`pressed:` `latched:`'],
      ] } },
      { h: ['순수 CSS', 'Plain CSS'] },
      { code: 'npm i @presso-ui/css' },
      { p: ['빌드 도구가 없어도 돼요. 파일 하나를 불러오고 클래스를 붙이세요.', 'No build tool needed. Load one file and add classes.'] },
      { code: `<html data-ps-theme="auto">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@presso-ui/css@0.2/dist/presso.css">
  <body class="ps">
    <button class="ps-btn ps-accent">«저장|Save»</button>
  </body>
</html>` },
      { p: ['꾹 누르기, 소리, 알림, 수량 버튼에는 `@presso-ui/core`가 필요해요. React 패키지에는 이미 들어 있어요.', 'Hold, sound, toasts and stepper buttons need `@presso-ui/core`. The React package already includes it.'] },
      { code: `import { startPresso, toast } from '@presso-ui/core'

startPresso()
toast('«저장했어요|Saved»')` },
      { h: ['내 스타일이 이기게 하기', 'Letting your styles win'] },
      { p: ['순수 CSS의 모든 규칙은 `@layer presso` 안에 있어서, 레이어 밖에 쓴 규칙이 늘 이겨요. 초기화 CSS도 마찬가지예요. `* { margin: 0 }` 같은 규칙은 앞선 레이어에 넣어 주세요.', 'Everything in the plain CSS sits in `@layer presso`, so any rule outside a layer wins. That includes resets: put rules like `* { margin: 0 }` in an earlier layer.'] },
      { code: `@layer reset, presso;

@layer reset {
  * { margin: 0; }
}` },
    ],
  },
  {
    id: 'rules', section: 'foundation', name: ['규칙', 'Rules'],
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
    id: 'blend', section: 'foundation', name: ['블렌드', 'Blend'],
    about: ['테마, 누름, 높이, 밀도를 골라 나만의 조합을 만들어요.', 'Choose a theme, press, height and density to make your own.'],
    blocks: [
      { widget: 'blend' },
      { p: ['고른 조합은 `roast-click-low-compact`처럼 짧은 이름이 되고, 링크로 공유할 수 있어요.', 'A blend has a short name such as `roast-click-low-compact`, and travels in a link.'] },
      { table: { head: [['무엇', 'What'], ['값', 'Values'], ['바뀌는 것', 'Changes']], rows: [
        ['`theme`', '`auto` `steel` `roast` `matcha` `soda`', ['색. `auto`는 기기 설정에 따라 `steel`이나 `roast`가 돼요', 'Colour. `auto` follows the device: `steel` or `roast`']],
        ['`press`', '`smooth` `bump` `click`', ['내려가는 움직임과 소리', 'How it goes down, and the sound']],
        ['`height`', '`low` `mid` `high`', ['솟은 높이와 모서리의 둥글기', 'How far it is raised, and how round']],
        ['`density`', '`compact` `regular` `roomy`', ['크기, 간격, 글자. 손가락으로 쓰는 기기에서는 44px보다 작아지지 않아요', 'Size, gap and text. Never below 44px on touch screens']],
      ] } },
      { h: ['일부만 바꾸기', 'Changing one part'] },
      { p: ['`<Presso>`를 겹쳐 쓰면 안쪽만 바뀌어요. 적지 않은 값은 바깥에서 물려받아요.', 'Nest `<Presso>` to change only what is inside. Anything you leave out is inherited.'] },
      { code: `<Presso theme="steel">
  <Page />
  <Presso density="compact">
    <OrderTable />
  </Presso>
</Presso>` },
      { h: ['고른 블렌드 기억하기', 'Remembering a choice'] },
      { p: ['`saveBlend`로 저장하고 `<head>`에 `blendScript`를 넣으면, 다시 왔을 때 깜빡임 없이 고른 모습으로 열려요. `<Presso>`에는 값을 적지 마세요. `<html>`의 값을 물려받아야 하거든요.', 'Store it with `saveBlend` and put `blendScript` in `<head>`, and the next visit opens in that blend without a flash. Leave the props off `<Presso>`, so that it inherits from `<html>`.'] },
      { code: `import { blendScript } from '@presso-ui/core'

<html lang="«ko|en»" data-ps-theme="auto" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: blendScript }} />
  </head>
  …
</html>` },
      { code: `import { saveBlend } from '@presso-ui/react'

<Button onClick={() => saveBlend({ theme: 'roast' })}>«어둡게|Dark»</Button>` },
      { h: ['소리', 'Sound'] },
      { p: ['소리는 늘 꺼진 채로 시작해요. 사용자가 켰을 때만 `<Presso sound>`를 넘기세요.', 'Sound always starts off. Pass `<Presso sound>` only when the reader has turned it on.'] },
    ],
  },
  {
    id: 'color', section: 'foundation', name: ['색', 'Colour'],
    about: ['색을 이름이 아니라 맡은 일로 불러요.', 'Colours are named by the job they do.'],
    blocks: [
      { widget: 'colors' },
      { p: ['숫자는 글자와 바탕의 대비예요. 네 테마 모두 WCAG AA 기준인 4.5:1을 넘어요.', 'The figure is the contrast between text and surface. All four themes pass WCAG AA, 4.5:1.'] },
      { h: ['내 테마 만들기', 'Making a theme'] },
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
      { table: { head: [['이름', 'Name'], ['맡은 일', 'Job'], ['CSS 변수', 'CSS variable']], rows: [
        ['`ground`', ['모든 것이 놓이는 바탕', 'What everything sits on'], '`--ps-ground`'],
        ['`ink` `muted`', ['글자와 보조 글자', 'Text, and quieter text'], '`--ps-ink` `--ps-muted`'],
        ['`cap` `capEdge` `capInk`', ['솟은 면, 옆면, 그 위의 글자', 'Raised surface, its side, and text on it'], '`--ps-cap` …'],
        ['`low`', ['버튼이 많은 곳의 낮은 면', 'Quiet surface for dense screens'], '`--ps-low`'],
        ['`solid` `solidEdge` `solidInk`', ['골라서 내려가 있는 면', 'Surface that is chosen and down'], '`--ps-solid` …'],
        ['`accent` `accentEdge` `accentInk`', ['화면에서 가장 중요한 하나', 'The one thing that matters most'], '`--ps-accent` …'],
        ['`well` `wellEdge`', ['파인 면과 그 안쪽 그림자', 'Sunken surface and its inner edge'], '`--ps-well` …'],
        ['`bad`', ['오류', 'Errors'], '`--ps-bad`'],
      ] } },
    ],
  },
  {
    id: 'writing', section: 'foundation', name: ['글쓰기', 'Writing'],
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
    id: 'ai', section: 'more', name: ['AI와 함께 쓰기', 'Using it with AI'],
    about: ['Claude Code, Cursor, Codex 같은 도구가 프레소를 제대로 쓰게 해요.', 'Helps Claude Code, Cursor, Codex and others use Presso well.'],
    blocks: [
      { h: ['스킬', 'Skill'] },
      { p: ['프로젝트에서 한 번 실행하면, 쓰고 있는 도구에 맞는 자리에 설치돼요.', 'Run this once in your project. It installs to the right place for the tools you use.'] },
      { code: 'npx skills add kwn00/presso-ui' },
      { p: ['설치한 뒤에는 평소처럼 부탁하세요. “프레소로 주문 목록 화면을 만들어 줘”, “이 화면이 프레소 규칙에 맞는지 봐 줘”처럼요. 스킬은 이 사이트의 최신 문서를 읽고 답해요.', 'Then ask as you normally would: “Build an order list with Presso”, or “Does this screen follow the Presso rules?” The skill reads the latest docs on this site.'] },
      { p: ['고치려면 `npx skills update`, 지우려면 `npx skills remove presso-ui`를 쓰세요.', 'Use `npx skills update` to update it and `npx skills remove presso-ui` to take it out.'] },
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
    id: 'changes', section: 'more', name: ['바뀐 점', 'Changes'],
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

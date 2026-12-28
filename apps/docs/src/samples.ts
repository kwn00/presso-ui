export type Flavor = 'css' | 'tailwind' | 'react';
type Words = [ko: string, en: string];
export interface Sample { id: string; name: Words; about: Words; css: string; tailwind: string; react: string }

const same = (code: string) => ({ css: code, tailwind: code });

/** `ko|en` inside «» is picked by language. */
export const samples: Sample[] = [
  {
    id: 'button', name: ['버튼', 'Button'], about: ['글자는 왼쪽에서 시작해요. 주황은 화면에 하나만 두세요.', 'Labels start from the left. Keep one accent per screen.'],
    css: `<button class="ps-btn ps-accent">
  «저장|Save» <small class="ps-hint">Enter</small>
</button>
<button class="ps-btn ps-solid">«미리보기|Preview»</button>
<button class="ps-btn">«취소|Cancel»</button>
<button class="ps-btn" disabled>«저장할 게 없어요|Nothing to save»</button>`,
    tailwind: `<button class="cap cap-accent flex h-key items-center px-4 font-semibold">
  «저장|Save» <small class="ml-auto">Enter</small>
</button>
<button class="cap cap-solid h-key px-4 text-left font-semibold">«미리보기|Preview»</button>
<button class="cap h-key px-4 text-left font-semibold">«취소|Cancel»</button>`,
    react: `<Button tone="accent" hint="Enter">«저장|Save»</Button>
<Button tone="solid">«미리보기|Preview»</Button>
<Button>«취소|Cancel»</Button>
<Button disabled>«저장할 게 없어요|Nothing to save»</Button>`,
  },
  {
    id: 'busy', name: ['하는 중', 'Busy'], about: ['일이 끝날 때까지 내려가 있어요. 그동안 다시 눌러도 반응하지 않습니다.', 'Stays down until the work is done, and ignores presses meanwhile.'],
    ...same(`<button class="ps-btn ps-accent" aria-busy="true">«저장하는 중|Saving»</button>`),
    react: `<Button tone="accent" busy={saving} onClick={save}>
  {saving ? '«저장하는 중|Saving»' : '«저장|Save»'}
</Button>`,
  },
  {
    id: 'hold', name: ['꾹 누르기', 'Hold'], about: ['되돌릴 수 없는 일에 쓰세요. 스크린 리더에서는 두 번 누르는 방식으로 바뀌어요.', 'For actions that cannot be undone. Screen readers get a second press instead.'],
    ...same(`<button class="ps-btn ps-hold" id="remove"><span>«꾹 눌러 지우기|Hold to delete»</span></button>

<script type="module">
  import { startPresso, HOLD_EVENT } from '@presso-ui/core'
  startPresso()
  remove.addEventListener(HOLD_EVENT, () => { /* «지우기|delete» */ })
</script>`),
    react: `<Button onHold={remove}>«꾹 눌러 지우기|Hold to delete»</Button>`,
  },
  {
    id: 'choice', name: ['하나만 고르기', 'Choice'], about: ['고른 것이 내려가 있어요. 화살표 키로도 옮길 수 있습니다.', 'The chosen one stays down. Arrow keys work too.'],
    ...same(`<div class="ps-stack" role="radiogroup" aria-label="«배송|Delivery»">
  <label class="ps-btn ps-option">
    <input type="radio" name="ship" checked>
    <span>«내일 도착|Tomorrow»</span><small class="ps-hint">«3,000원|$3»</small>
  </label>
  <label class="ps-btn ps-option">
    <input type="radio" name="ship">
    <span>«이번 주 안에|This week»</span><small class="ps-hint">«무료|Free»</small>
  </label>
</div>`),
    react: `<Choice
  label="«배송|Delivery»" direction="stack" defaultValue="fast"
  options={[
    { value: 'fast', label: '«내일 도착|Tomorrow»', hint: '«3,000원|$3»' },
    { value: 'slow', label: '«이번 주 안에|This week»', hint: '«무료|Free»' },
  ]}
/>`,
  },
  {
    id: 'switch', name: ['스위치', 'Switch'], about: ['양쪽 중 하나는 늘 눌려 있어요. 색을 몰라도 상태를 읽을 수 있습니다.', 'One half is always down, so you can read it without colour.'],
    ...same(`<span class="ps-switch">
  <input type="checkbox" role="switch" aria-label="«댓글 알림|Comment alerts»" checked>
  <span aria-hidden="true">«끔|Off»</span><span aria-hidden="true">«켬|On»</span>
</span>`),
    react: `<Switch aria-label="«댓글 알림|Comment alerts»" defaultChecked />`,
  },
  {
    id: 'checkbox', name: ['체크', 'Checkbox'], about: ['브라우저의 체크박스를 그대로 써서 폼에서도 잘 동작해요.', 'A real checkbox underneath, so forms just work.'],
    ...same(`<label class="ps-check">
  <input type="checkbox" checked><i></i>
  <span>«이용약관에 동의해요|I agree to the terms»</span>
</label>`),
    react: `<Checkbox defaultChecked>«이용약관에 동의해요|I agree to the terms»</Checkbox>`,
  },
  {
    id: 'input', name: ['입력', 'Input'], about: ['값을 담는 곳은 파여 있어요. 오류는 고치는 방법을 적어 주세요.', 'Anything that holds a value is sunken. Say how to fix an error.'],
    css: `<div class="ps-field">
  <label class="ps-label" for="code">«할인 코드|Promo code»</label>
  <input class="ps-input" id="code" value="BOM-2O26"
    aria-invalid="true" aria-describedby="code-error">
  <div class="ps-error" id="code-error">«숫자 0 자리에 영문 O가 있어요|Use a zero, not the letter O»</div>
</div>`,
    tailwind: `<label for="code" class="font-semibold">«할인 코드|Promo code»</label>
<input id="code" value="BOM-2O26" aria-invalid="true" aria-describedby="code-error"
  class="well h-key w-full px-4">
<p id="code-error" class="font-semibold text-bad">«숫자 0 자리에 영문 O가 있어요|Use a zero, not the letter O»</p>`,
    react: `<Input
  label="«할인 코드|Promo code»" defaultValue="BOM-2O26"
  error="«숫자 0 자리에 영문 O가 있어요|Use a zero, not the letter O»"
/>`,
  },
  {
    id: 'select', name: ['선택', 'Select'], about: ['휴대폰에서는 기본 선택 화면이 떠요.', 'Phones show their own native picker.'],
    ...same(`<span class="ps-select">
  <select class="ps-btn" aria-label="«반복|Repeat»">
    <option>«매일 아침|Every morning»</option>
    <option>«매주 월요일|Every Monday»</option>
  </select>
  <svg class="ps-icon" viewBox="0 0 20 20"><path d="M4 7.5l6 6 6-6"/></svg>
</span>`),
    react: `<Select aria-label="«반복|Repeat»">
  <option>«매일 아침|Every morning»</option>
  <option>«매주 월요일|Every Monday»</option>
</Select>`,
  },
  {
    id: 'slider', name: ['슬라이더', 'Slider'], about: ['값이 손잡이에 적혀 있어요.', 'The value rides on the thumb.'],
    ...same(`<div class="ps-slider" style="--ps-value:40">
  <i></i>
  <input type="range" value="40" aria-label="«음량|Volume»">
  <output class="ps-cap" aria-hidden="true">40</output>
</div>
<!-- «@presso-ui/core의 startPresso()가 값을 맞춰 줘요|startPresso() from @presso-ui/core keeps the value in step» -->`),
    react: `<Slider aria-label="«음량|Volume»" defaultValue={40} />`,
  },
  {
    id: 'stepper', name: ['수량', 'Stepper'], about: ['직접 입력하거나 위아래 화살표로도 바꿀 수 있어요.', 'Type a number, or use the up and down arrows.'],
    ...same(`<div class="ps-stepper" role="group" aria-label="«수량|Quantity»">
  <button class="ps-btn ps-square" data-ps-step="-1" aria-label="«줄이기|Decrease»">−</button>
  <input class="ps-input" type="number" value="3" min="0" aria-label="«수량|Quantity»">
  <button class="ps-btn ps-square" data-ps-step="1" aria-label="«늘리기|Increase»">+</button>
</div>`),
    react: `<Stepper label="«수량|Quantity»" defaultValue={3} max={10} />`,
  },
  {
    id: 'tabs', name: ['탭', 'Tabs'], about: ['화살표 키로 옮겨 다녀요.', 'Move with the arrow keys.'],
    ...same(`<div class="ps-row" role="tablist" aria-label="«주문|Orders»">
  <button class="ps-btn" role="tab" aria-selected="true">«전체|All»</button>
  <button class="ps-btn" role="tab" aria-selected="false">«완료|Done»</button>
</div>`),
    react: `<Tabs label="«주문|Orders»" tabs={[
  { id: 'all', label: '«전체|All»', content: '«주문 12건|12 orders»' },
  { id: 'done', label: '«완료|Done»', content: '«완료 8건|8 done»' },
]} />`,
  },
  {
    id: 'calendar', name: ['달력', 'Calendar'], about: ['화살표로 날짜를, Page Up과 Page Down으로 달을 옮겨요.', 'Arrows move by day, Page Up and Page Down by month.'],
    ...same(`<div class="ps-calendar-grid">
  <button class="ps-day" aria-pressed="true">27</button>
  <button class="ps-day">28</button>
  <!-- … -->
</div>`),
    react: `<Calendar onChange={setDate} />`,
  },
  {
    id: 'progress', name: ['진행률', 'Progress'], about: ['누를 수 없으니 솟지 않아요. 파인 칸이 채워집니다.', 'It cannot be pressed, so it is not raised. Wells fill up.'],
    ...same(`<div class="ps-progress" role="progressbar" aria-label="«올리는 중|Uploading»" aria-valuenow="50">
  <i data-on></i><i data-on></i><i></i><i></i>
</div>`),
    react: `<Progress label="«올리는 중|Uploading»" value={58} />`,
  },
  {
    id: 'dialog', name: ['확인창', 'Dialog'], about: ['버튼이 아래쪽을 꽉 채워서 엄지로 누르기 쉬워요.', 'Actions fill the bottom edge, within reach of a thumb.'],
    ...same(`<dialog class="ps-dialog" id="leave" aria-labelledby="leave-title">
  <h2 class="ps-dialog-title" id="leave-title">«저장하지 않고 나갈까요?|Leave without saving?»</h2>
  <div class="ps-dialog-body">«쓰던 내용이 사라져요.|Your draft will be lost.»</div>
  <form method="dialog" class="ps-row">
    <button class="ps-btn">«나가기|Leave»</button>
    <button class="ps-btn ps-accent ps-wide">«저장하고 나가기|Save and leave»</button>
  </form>
</dialog>
<!-- leave.showModal() -->`),
    react: `<Dialog
  open={open} onClose={close} title="«저장하지 않고 나갈까요?|Leave without saving?»"
  actions={<>
    <Button onClick={leave}>«나가기|Leave»</Button>
    <Button tone="accent" wide onClick={save}>«저장하고 나가기|Save and leave»</Button>
  </>}
>
  «쓰던 내용이 사라져요.|Your draft will be lost.»
</Dialog>`,
  },
  {
    id: 'toast', name: ['알림', 'Toast'], about: ['한 번에 하나만 보여요. 되돌리기를 함께 넣을 수 있습니다.', 'One at a time. It can carry an undo.'],
    ...same(`import { toast } from '@presso-ui/core'

toast('«저장했어요|Saved»', { action: { label: '«되돌리기|Undo»', onClick: undo } })`),
    react: `import { toast } from '@presso-ui/react'

toast('«저장했어요|Saved»', { action: { label: '«되돌리기|Undo»', onClick: undo } })`,
  },
  {
    id: 'tag', name: ['이름표', 'Tag'], about: ['읽기만 하는 것이라 평평해요. 색 대신 채운 정도로 구분합니다.', 'Flat, because it is only read. Fill tells them apart, not hue.'],
    ...same(`<span class="ps-tag">«준비|Ready»</span>
<span class="ps-tag" data-state="half">«배송 중|On its way»</span>
<span class="ps-tag" data-state="full">«도착|Delivered»</span>
<span class="ps-tag" data-state="hot">«확인 필요|Needs a look»</span>`),
    react: `<Tag>«준비|Ready»</Tag>
<Tag state="half">«배송 중|On its way»</Tag>
<Tag state="full">«도착|Delivered»</Tag>
<Tag state="hot">«확인 필요|Needs a look»</Tag>`,
  },
  {
    id: 'tools', name: ['아이콘 버튼과 도움말', 'Icon buttons'], about: ['글자가 없는 버튼에는 꼭 이름을 붙여 주세요.', 'A button without a word always needs a name.'],
    ...same(`<span class="ps-tip">
  <button class="ps-btn ps-square" aria-label="«찾기|Search»">
    <svg class="ps-icon" viewBox="0 0 20 20">…</svg>
  </button>
  <span role="tooltip">«찾기|Search»</span>
</span>`),
    react: `<Tooltip text="«찾기|Search»">
  <Button icon={<IconSearch />} aria-label="«찾기|Search»" />
</Tooltip>`,
  },
];

export const pick = (text: string, ko: boolean) => text.replace(/«([^|»]*)\|([^»]*)»/g, (_, a: string, b: string) => (ko ? a : b));

import type { ComponentDoc } from './types';

export const components: ComponentDoc[] = [
  {
    id: 'button', group: 'press', name: 'Button',
    about: ['무언가를 실행해요. 솟아 있고, 누르면 들어갑니다.', 'Runs an action. It is raised, and goes down when pressed.'],
    examples: [
      {
        id: 'button', title: ['네 가지 톤', 'Four tones'],
        text: ['`accent`는 화면에 하나, `solid`는 그다음으로 중요한 일, `low`는 표처럼 버튼이 많은 곳에 써요.', 'One `accent` per screen, `solid` for the next most important, and `low` where there are many buttons, such as tables.'],
        react: `<Button tone="accent" hint="Enter">«저장|Save»</Button>
<Button tone="solid">«미리보기|Preview»</Button>
<Button>«취소|Cancel»</Button>
<Button tone="low">«자세히|Details»</Button>
<Button disabled>«저장할 게 없어요|Nothing to save»</Button>`,
      },
      {
        id: 'busy', title: ['하는 중', 'Busy'],
        text: ['일이 끝날 때까지 내려가 있어요. 그동안 다시 눌러도 반응하지 않아서 두 번 저장되지 않아요.', 'Stays down until the work is done, and ignores presses meanwhile, so nothing is saved twice.'],
        react: `<Button tone="accent" busy={saving} onClick={save}>
  {saving ? '«저장하는 중|Saving»' : '«저장|Save»'}
</Button>`,
      },
      {
        id: 'hold', title: ['꾹 누르기', 'Hold'],
        text: ['삭제처럼 되돌릴 수 없는 일에 써요. 확인창을 하나 줄일 수 있습니다. 글자는 “꾹 눌러”로 시작하세요. 그러지 않으면 짧게 눌러 본 사람은 고장 난 줄 알아요.', 'For actions that cannot be undone, such as deleting. It saves you a confirmation dialog. Start the label with “Hold to”. Without it, someone who taps thinks the button is broken.'],
        react: `<Button onHold={remove}>«꾹 눌러 지우기|Hold to delete»</Button>`,
      },
      {
        id: 'link', title: ['링크를 버튼으로', 'A link as a button'],
        text: ['다른 화면으로 가면 버튼이 아니라 링크예요. `asChild`를 쓰면 모양만 버튼이 됩니다. Next.js의 `Link`도 그대로 감싸세요.', 'If it goes to another page it is a link. `asChild` borrows the look only. Wrap Next.js `Link` the same way.'],
        react: `<Button asChild tone="solid">
  <a href="/rules">«규칙 보기|See the rules»</a>
</Button>`,
      },
      {
        id: 'row', title: ['나란히 놓기', 'Side by side'],
        text: ['함께 쓰는 버튼은 한 칸 간격으로 붙여요. 중요한 쪽을 `wide`로 넓히세요.', 'Buttons that belong together sit one gap apart. Give the important one `wide`.'],
        react: `<Row>
  <Button>«나중에|Later»</Button>
  <Button tone="accent" wide>«지금 시작하기|Start now»</Button>
</Row>`,
      },
      {
        id: 'icons', title: ['아이콘만', 'Icon only'],
        text: ['글자가 없으면 `aria-label`이 꼭 필요해요. 빠뜨리면 개발 중에 경고가 떠요.', 'Without text, `aria-label` is required. You get a warning in development if it is missing.'],
        react: `<Button icon={<IconSearch />} aria-label="«찾기|Search»" />
<Button icon={<IconBold />} aria-label="«굵게|Bold»" pressed={bold} onClick={toggle} />`,
      },
    ],
    use: [['저장, 보내기, 열기처럼 바로 일어나는 일', 'Things that happen at once: save, send, open'], ['글자는 “저장”처럼 하는 일을 그대로', 'Say what it does: “Save”, not “OK”'], ['다른 화면으로 갈 때는 버튼 모양의 링크', 'A link that looks like a button when it goes to another page']],
    avoid: [['한 화면에 강조 버튼 두 개', 'Two accent buttons on one screen'], ['되돌릴 수 있는 일에 꾹 누르기', 'Hold for something that can be undone'], ['버튼을 네 개 이상 나란히. 남는 건 메뉴에 넣으세요', 'Four or more in a row. Move the rest into a menu']],
    access: [['꾹 누르기는 Enter나 Space를 눌러도 되고, 스크린 리더에서는 두 번 누르는 방식으로 바뀌어요.', 'Hold also works with Enter or Space, and becomes two presses in a screen reader.'], ['하는 중에도 초점을 잃지 않아요.', 'A busy button keeps focus.']],
    props: ['ButtonProps'],
  },
  {
    id: 'menu', group: 'press', name: 'Menu',
    about: ['버튼 하나에 할 일을 여러 개 담아요. 열려 있는 동안 버튼이 내려가 있어요.', 'Keeps several actions behind one button, which stays down while the list is open.'],
    examples: [{
      id: 'menu',
      react: `<Menu
  label="«더 보기|More»"
  items={[
    { label: '«이름 바꾸기|Rename»', hint: 'R', onSelect: rename },
    { label: '«복사하기|Duplicate»', hint: 'D', onSelect: duplicate },
    { label: '«보관하기|Archive»', onSelect: archive, disabled: true },
    { label: '«꾹 눌러 지우기|Hold to delete»', onHold: remove },
  ]}
/>`,
    }],
    use: [['자주 쓰지 않는 할 일을 모을 때', 'Gathering actions people rarely need'], ['표의 줄마다 할 일이 셋 이상일 때', 'Three or more actions on every table row'], ['되돌릴 수 없는 일은 목록 안에서도 꾹 누르기로', 'Hold for what cannot be undone, inside the list too']],
    avoid: [['값을 고를 때. 그건 Select나 Choice예요', 'Choosing a value. That is Select or Choice'], ['가장 중요한 할 일을 숨길 때', 'Hiding the main action']],
    access: [['화살표, Home, End로 옮기고 첫 글자를 치면 바로 가요.', 'Arrows, Home and End move; typing a first letter jumps.'], ['Esc로 닫으면 초점이 버튼으로 돌아와요.', 'Escape closes it and returns focus to the button.']],
    props: ['MenuProps', 'MenuItem'],
  },
  {
    id: 'choice', group: 'press', name: 'Choice',
    about: ['여럿 중 하나를 골라요. 고른 것이 내려가 있어요.', 'Pick exactly one. The chosen one stays down.'],
    examples: [{
      id: 'choice',
      react: `<Choice
  label="«배송|Delivery»" direction="stack" defaultValue="fast"
  options={[
    { value: 'fast', label: '«내일 도착|Tomorrow»', hint: '«3,000원|$3»' },
    { value: 'slow', label: '«이번 주 안에|This week»', hint: '«무료|Free»' },
  ]}
/>`,
    }],
    use: [['선택지가 둘에서 다섯 개일 때', 'Two to five options'], ['고르기 전에 모두 비교해야 할 때', 'When people need to compare them all first']],
    avoid: [['선택지가 다섯 개를 넘을 때. Select를 쓰세요', 'More than five options. Use Select'], ['내용을 갈아 끼울 때. 그건 Tabs예요', 'Switching content. That is Tabs']],
    access: [['진짜 라디오 버튼이라 화살표로 옮기고 폼과 함께 제출돼요.', 'Real radio buttons: arrows move, and forms submit them.']],
    react: [['`label`은 화면에 보여요. 화면에 이미 이름이 있으면 대신 `aria-label`을 쓰세요.', '`label` is shown. Use `aria-label` instead when the screen already names it.'], ['도움말과 오류를 붙이는 방법은 [Forms](react/forms)에 있어요.', '[Forms](react/forms) shows how to add help and error text.']],
    props: ['ChoiceProps', 'Option'],
  },
  {
    id: 'chips', group: 'press', name: 'Chips',
    about: ['원하는 만큼 골라요. 고른 것들이 내려가 있어요.', 'Pick any number. Chosen ones stay down.'],
    examples: [{
      id: 'chips',
      react: `<Chips
  label="«좋아하는 맛|Flavours you like»" defaultValue={['nutty']}
  options={[
    { value: 'nutty', label: '«고소한|Nutty»' },
    { value: 'fruity', label: '«새콤한|Fruity»' },
    { value: 'smoky', label: '«진한|Smoky»' },
    { value: 'sweet', label: '«달콤한|Sweet»' },
  ]}
/>`,
    }],
    use: [['짧은 낱말로 거르거나 취향을 물을 때', 'Filtering, or asking for tastes, with short words']],
    avoid: [['문장처럼 긴 선택지. Checkbox를 쓰세요', 'Options as long as a sentence. Use Checkbox'], ['눌러도 아무 일이 없는 표시. Tag를 쓰세요', 'Marks that do nothing. Use Tag']],
    access: [['하나하나가 체크박스예요. Tab으로 옮기고 Space로 골라요.', 'Each is a checkbox: Tab moves, Space picks.']],
    react: [['`label`은 화면에 보여요. 화면에 이미 이름이 있으면 대신 `aria-label`을 쓰세요.', '`label` is shown. Use `aria-label` instead when the screen already names it.'], ['도움말과 오류를 붙이는 방법은 [Forms](react/forms)에 있어요.', '[Forms](react/forms) shows how to add help and error text.']],
    props: ['ChipsProps', 'Option'],
  },
  {
    id: 'checkbox', group: 'press', name: 'Checkbox',
    about: ['맞으면 켜고 아니면 꺼요. 저장을 눌러야 적용되는 곳에 써요.', 'On or off, taking effect when a form is saved.'],
    examples: [
      {
        id: 'checkbox',
        react: `<Checkbox defaultChecked>«이용약관에 동의해요|I agree to the terms»</Checkbox>
<Checkbox indeterminate>«모두 고르기|Select all»</Checkbox>`,
      },
      {
        id: 'checkbox-error', title: ['오류', 'Error'],
        text: ['왜 켜야 하는지 적어 주세요. 폼에서 쓰는 방법은 [Forms](react/forms)에 있어요.', 'Say why it has to be on. [Forms](react/forms) shows how to use it in one.'],
        react: `<Checkbox error="«동의해야 가입할 수 있어요|You need to agree before you can sign up»">
  «이용약관에 동의해요|I agree to the terms»
</Checkbox>`,
      },
    ],
    use: [['동의처럼 문장으로 묻는 것', 'Statements, such as agreeing to terms'], ['목록에서 여러 줄을 고를 때', 'Selecting rows in a list']],
    avoid: [['바로 적용되는 설정. Switch를 쓰세요', 'Settings that apply at once. Use Switch'], ['“받지 않기” 같은 부정문', 'Negative wording such as “Do not send”']],
    access: [['글자를 눌러도 켜져요. 누르는 영역이 44px보다 작아지지 않아요.', 'Pressing the words works too, and the target never drops below 44px.']],
    props: ['CheckboxProps'],
  },
  {
    id: 'switch', group: 'press', name: 'Switch',
    about: ['설정을 바로 켜고 꺼요. 양쪽 중 하나는 늘 눌려 있어서 색을 몰라도 읽을 수 있어요.', 'Turns a setting on or off at once. One half is always down, so it reads without colour.'],
    examples: [{
      id: 'switch',
      react: `<Switch aria-label="«댓글 알림|Comment alerts»" defaultChecked />
<Switch aria-label="«광고 소식|Offers»" />`,
    }],
    use: [['누르자마자 적용되는 설정', 'Settings that apply at once']],
    avoid: [['저장 버튼이 있는 폼. Checkbox를 쓰세요', 'Forms with a save button. Use Checkbox'], ['켬과 끔 말고 다른 뜻을 담기', 'Anything other than on and off']],
    access: [['무엇을 켜는지 이름이 꼭 있어야 해요.', 'It always needs a name that says what it turns on.'], ['색과 함께 글자와 높이로도 켜졌는지 알 수 있어요.', 'Words and depth show the state as well as colour.']],
    react: [['`aria-label`이나 `<label>`로 이름을 붙이세요.', 'Name it with `aria-label` or a `<label>`.'], ['켬과 끔은 `<Presso locale>`을 따라가요.', 'The words On and Off follow `<Presso locale>`.']],
    props: ['SwitchProps'],
  },
  {
    id: 'tabs', group: 'press', name: 'Tabs',
    about: ['같은 자리의 내용을 갈아 끼워요.', 'Swaps the content in one place.'],
    examples: [{
      id: 'tabs',
      react: `<Tabs label="«주문|Orders»" tabs={[
  { id: 'all', label: '«전체|All»', content: '«주문 12건|12 orders»' },
  { id: 'done', label: '«완료|Done»', content: '«완료 8건|8 done»' },
]} />`,
    }],
    use: [['나란히 볼 필요가 없는 내용', 'Content people need not see side by side']],
    avoid: [['순서대로 거쳐야 하는 단계', 'Steps that must be done in order'], ['탭이 다섯 개를 넘을 때', 'More than five tabs']],
    access: [['좌우 화살표, Home, End로 옮겨요.', 'Left, Right, Home and End move between tabs.']],
    props: ['TabsProps', 'Tab'],
  },
  {
    id: 'calendar', group: 'press', name: 'Calendar',
    about: ['날짜 하나를 골라요. 하루하루가 눌리는 버튼이에요.', 'Picks one date. Every day is a button.'],
    examples: [{
      id: 'calendar',
      react: `<Calendar onChange={setDate} min={new Date()} />`,
    }],
    use: [['요일이나 며칠 뒤인지가 중요할 때', 'When the weekday, or how far off it is, matters']],
    avoid: [['생일처럼 이미 아는 먼 날짜. 입력이 빨라요', 'Dates people know by heart, such as a birthday. Typing is faster']],
    access: [['화살표로 하루나 한 주씩, Page Up과 Page Down으로 한 달씩 옮겨요.', 'Arrows move by day or week, Page Up and Page Down by month.'], ['요일과 달 이름을 함께 읽어 줘요.', 'The weekday and month are read out with each day.']],
    react: [['고른 날짜를 지우려면 `value`에 `null`을 넘기세요.', 'To clear the chosen day, pass `null` as `value`.'], ['서버에서는 자리만 잡아 두고 브라우저에서 그려요. 서버와 읽는 사람의 오늘이 다를 수 있거든요.', 'A server only holds its place, and the browser draws it, because today may differ between the two.'], ['Next.js에서 `cacheComponents`를 켰다면, `new Date()`를 넘기는 컴포넌트를 `<Suspense>`로 감싸세요.', 'In Next.js with `cacheComponents` on, wrap the component that passes `new Date()` in `<Suspense>`.'], ['요일과 달 이름은 `<Presso locale>`을 따라가요.', 'Weekdays and months follow `<Presso locale>`.']],
    props: ['CalendarProps'],
  },
  {
    id: 'input', group: 'fill', name: 'Input',
    about: ['글자를 담아요. 값이 들어가는 자리라서 파여 있어요.', 'Holds text. It is sunken because a value goes in.'],
    examples: [
      {
        id: 'input', title: ['이름과 오류', 'Label and error'],
        text: ['오류에는 무엇이 틀렸는지보다 어떻게 고치는지를 적어 주세요. 오류가 있는 동안에는 도움말 대신 보여요.', 'An error should say how to fix it, not only what went wrong. It takes the place of the help text.'],
        react: `<Input
  label="«할인 코드|Promo code»" defaultValue="BOM-2O26"
  help="«영수증 아래쪽에 있어요|It is at the bottom of your receipt»"
  error="«숫자 0 자리에 영문 O가 있어요|Use a zero, not the letter O»"
/>`,
      },
      {
        id: 'textarea', title: ['긴 글', 'Longer text'],
        react: `<Textarea label="«메모|Note»" help="«나만 볼 수 있어요|Only you can see this»" />`,
      },
    ],
    use: [['이름표를 늘 보이게 두기', 'A label that is always visible'], ['정해진 형식이 있으면 미리 알려 주기', 'Giving the format in advance if there is one']],
    avoid: [['칸 안의 예시 글자를 이름표 대신 쓰기. 쓰는 순간 사라져요', 'Placeholder text as a label. It vanishes when typing starts'], ['값이 몇 개뿐일 때. Choice를 쓰세요', 'A handful of possible values. Use Choice']],
    access: [['이름표, 도움말, 오류를 입력창과 함께 읽어 줘요.', 'The label, hint and error are read together with the field.'], ['글자가 16px보다 작아지지 않아서 아이폰에서 화면이 확대되지 않아요.', 'Text never drops below 16px, so iPhones do not zoom in.']],
    react: [['`type`을 `date`, `time`, `file`로 바꾸면 브라우저의 기본 선택이 떠요.', 'With `type` set to `date`, `time` or `file` the browser brings its own picker.'], ['여러 칸을 묶어 쓰는 방법은 [Forms](react/forms)에 있어요.', '[Forms](react/forms) shows how fields work together.']],
    props: ['InputProps', 'TextareaProps'],
  },
  {
    id: 'select', group: 'fill', name: 'Select',
    about: ['긴 목록에서 하나를 골라요. 휴대폰에서는 기본 선택 화면이 떠요.', 'Picks one from a long list. Phones show their own picker.'],
    examples: [{
      id: 'select',
      react: `<Select label="«반복|Repeat»">
  <option>«매일 아침|Every morning»</option>
  <option>«매주 월요일|Every Monday»</option>
</Select>`,
    }],
    use: [['선택지가 다섯 개를 넘을 때', 'More than five options']],
    avoid: [['선택지가 서너 개일 때. Choice가 한 번 덜 눌러요', 'Three or four options. Choice saves a press']],
    access: [['브라우저의 기본 선택이라 키보드와 스크린 리더가 그대로 동작해요.', 'It is the browser’s own control, so keyboards and screen readers just work.']],
    props: ['SelectProps'],
  },
  {
    id: 'slider', group: 'fill', name: 'Slider',
    about: ['대략의 값을 골라요. 값이 손잡이에 적혀 있어요.', 'Picks a rough value, which rides on the thumb.'],
    examples: [{
      id: 'slider',
      react: `<Slider label="«음량|Volume»" defaultValue={40} />`,
    }],
    use: [['음량이나 밝기처럼 느낌으로 맞추는 값', 'Values set by feel, such as volume']],
    avoid: [['금액처럼 정확해야 하는 값. Input이나 Stepper를 쓰세요', 'Exact values such as money. Use Input or Stepper']],
    access: [['단위가 있으면 값과 함께 읽어 줘요.', 'Units are read out along with the value.']],
    react: [['`label`은 화면에 보여요. 화면에 이미 이름이 있으면 대신 `aria-label`을 쓰세요.', '`label` is shown. Use `aria-label` instead when the screen already names it.'], ['도움말과 오류를 붙이는 방법은 [Forms](react/forms)에 있어요.', '[Forms](react/forms) shows how to add help and error text.'], ['단위는 `format`으로 붙여요. `format={(v) => v + "%"}`처럼요.', 'Add units with `format`, as in `format={(v) => v + "%"}`.']],
    props: ['SliderProps'],
  },
  {
    id: 'stepper', group: 'fill', name: 'Stepper',
    about: ['작은 수를 정확하게 정해요. 직접 써도 돼요.', 'Sets a small number exactly. Typing works too.'],
    examples: [{
      id: 'stepper',
      react: `<Stepper label="«수량|Quantity»" defaultValue={3} max={10} />`,
    }],
    use: [['수량이나 인원처럼 한두 번 눌러 맞추는 수', 'Quantities a press or two away']],
    avoid: [['수십 번 눌러야 하는 큰 수', 'Large numbers that take dozens of presses']],
    access: [['위아래 화살표로 바꿀 수 있고, 끝에 닿으면 버튼이 꺼져요.', 'Up and Down change it, and a button turns off at the limit.']],
    react: [['`label`은 화면에 보여요. 화면에 이미 이름이 있으면 대신 `aria-label`을 쓰세요.', '`label` is shown. Use `aria-label` instead when the screen already names it.'], ['도움말과 오류를 붙이는 방법은 [Forms](react/forms)에 있어요.', '[Forms](react/forms) shows how to add help and error text.']],
    props: ['StepperProps'],
  },
  {
    id: 'accordion', group: 'open', name: 'Accordion',
    about: ['긴 내용을 접어 둬요. 펼친 것은 버튼이 내려가 있어요.', 'Folds long content away. An open section keeps its button down.'],
    examples: [{
      id: 'accordion',
      react: `<Accordion single items={[
  { title: '«언제 도착하나요?|When will it arrive?»', content: '«오늘 주문하면 내일 도착해요.|Order today and it arrives tomorrow.»', open: true },
  { title: '«바꿀 수 있나요?|Can I exchange it?»', content: '«받고 7일 안에 바꿀 수 있어요.|Within 7 days of delivery.»' },
]} />`,
    }],
    use: [['자주 묻는 질문처럼 일부만 읽는 내용', 'Content people read only part of, such as FAQs']],
    avoid: [['꼭 읽어야 하는 내용. 펼쳐 두세요', 'Anything everyone must read. Leave it open']],
    access: [['자바스크립트가 없어도 열려요.', 'It opens even without JavaScript.']],
    props: ['AccordionProps', 'AccordionItem'],
  },
  {
    id: 'dialog', group: 'open', name: 'Dialog',
    about: ['하던 일을 멈추고 물어봐요. 버튼이 아래쪽을 꽉 채워서 엄지로 누르기 쉬워요.', 'Stops people to ask something. Its actions fill the bottom edge, within reach of a thumb.'],
    examples: [
      {
        id: 'dialog', title: ['확인받기', 'Asking first'],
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
        id: 'sheet', title: ['아래에서 올라오기', 'From the bottom'],
        text: ['`sheet`를 켜면 휴대폰에서는 아래에서 올라오고, 넓은 화면에서는 가운데에 떠요.', 'With `sheet` it rises from the bottom on phones and stays centred on wide screens.'],
        react: `<Dialog
  sheet open={open} onClose={close} title="«어떤 우유로 할까요?|Which milk?»"
  actions={<Button tone="accent" onClick={close}>«이걸로 할게요|Use this one»</Button>}
>
  <Choice aria-label="«우유|Milk»" direction="stack" options={milks} onChange={pick} />
</Dialog>`,
      },
      {
        id: 'read', title: ['읽고 닫기', 'Reading and closing'],
        text: ['고를 것이 없으면 `actions`를 비워 두세요. 제목 옆에 닫기 버튼이 생기고, 아래로 읽어 내려가도 그 자리에 있어요.', 'With nothing to decide, leave out `actions`. A close button appears beside the title, and stays there however far one reads.'],
        react: `<Dialog sheet open={open} onClose={close} title="«원두 이야기|About the beans»">
  <p>«에티오피아 시다모에서 온 원두예요. 꽃향기가 나고 끝맛이 깔끔해요.|These come from Sidamo in Ethiopia. They smell of flowers and finish clean.»</p>
  <p>«볶은 지 2주 안에 드시면 가장 맛있어요.|They are best within two weeks of roasting.»</p>
</Dialog>`,
      },
      {
        id: 'draft', title: ['쓰던 내용 지키기', 'Keeping what was typed'],
        text: ['칸을 채우는 확인창에는 `dismissible="escape"`를 쓰세요. 바깥을 잘못 눌러도 닫히지 않고, Esc로는 닫을 수 있어요.', 'Use `dismissible="escape"` where people type. A stray press outside does not close it, and Escape still does.'],
        react: `<Dialog
  open={open} onClose={close} dismissible="escape" title="«새 메뉴|New item»"
  actions={<>
    <Button onClick={close}>«취소|Cancel»</Button>
    <Button tone="accent" wide onClick={save}>«추가하기|Add»</Button>
  </>}
>
  <Input label="«이름|Name»" placeholder="«아인슈페너|Einspänner»" />
</Dialog>`,
      },
    ],
    use: [['제목에 질문을 그대로 쓰기', 'Put the question itself in the title'], ['버튼에는 “확인” 대신 일어날 일 적기', 'Buttons that say what happens, not “OK”']],
    avoid: [['알리기만 할 때. Toast나 Callout을 쓰세요', 'Only telling people something. Use Toast or Callout'], ['확인창 위에 또 확인창', 'A dialog on top of a dialog'], ['닫기 하나로 아래를 다 채우기. 제목 옆 닫기 버튼이면 충분해요', 'Filling the bottom edge with nothing but Close. The button beside the title is enough'], ['삭제 확인. 꾹 누르기로 줄일 수 있어요', 'Confirming a delete. Hold can replace it']],
    access: [['열리면 초점이 안에 머물고, 닫으면 있던 곳으로 돌아가요.', 'Focus stays inside, then returns to where it was.'], ['Esc, 바깥, 닫기 버튼으로 닫아요. 글자를 쓰는 창에서는 바깥 누르기를 끄고, 꼭 답해야 하는 질문에서는 모두 끄세요.', 'Escape, a press outside or the close button closes it. Turn off the press outside where people type, and all of them where an answer is needed.'], ['손가락으로 쓰는 화면에서는 제목부터 시작해요. 열자마자 키보드가 올라와 내용을 가리지 않아요.', 'On touch screens it starts at the title, so no keyboard comes up over the dialog as it opens.']],
    react: [['꼭 답해야 하면 `dismissible={false}`를 쓰세요. 그때는 닫을 버튼을 꼭 넣어야 해요.', 'Use `dismissible={false}` when an answer is needed, and always give a button that closes it.'], ['닫기 버튼을 직접 넣었다면 `closeButton={false}`로 하나를 끄세요.', 'If you bring a close button of your own, turn the other one off with `closeButton={false}`.'], ['검색처럼 바로 써야 하는 창이라면 `Input`이나 `Textarea`에 `autoFocus`를 켜세요. 손가락으로 쓰는 화면에서도 그 칸부터 시작해요.', 'If people open it to type at once, as in a search, set `autoFocus` on the `Input` or `Textarea`. It then starts there on touch screens too.'], ['닫기 버튼이 있는 창 안에서 표의 머리글 등을 고정할 때는 `top: var(--ps-dialog-top, 0px)`로 제목 아래에 두세요.', 'To keep something in place inside a dialog with a close button, such as a table header, put it below the title with `top: var(--ps-dialog-top, 0px)`.']],
    props: ['DialogProps'],
  },
  {
    id: 'toast', group: 'open', name: 'Toast',
    about: ['방금 일어난 일을 잠깐 알려요. 한 번에 하나만 보여요.', 'Says briefly what just happened. Only one shows at a time.'],
    examples: [{
      id: 'toast',
      react: `import { toast } from '@presso-ui/react'

toast('«저장했어요|Saved»', { action: { label: '«되돌리기|Undo»', onClick: undo } })`,
    }],
    use: [['저장, 복사, 삭제가 끝났을 때', 'After saving, copying or deleting'], ['되돌릴 수 있으면 되돌리기와 함께', 'With an undo whenever there is one']],
    avoid: [['꼭 봐야 하는 내용. 사라지니까요', 'Anything people must see. It goes away'], ['오류. 문제가 생긴 자리에 적어 주세요', 'Errors. Say them where they happened']],
    access: [['스크린 리더가 하던 말을 끊지 않고 읽어요.', 'Screen readers announce it without interrupting.'], ['화면의 테마를 그대로 따라가요.', 'It follows the theme of the screen.']],
    react: [['`<Presso>` 안에 놓여요. 컴포넌트 밖에서도 부를 수 있어요.', 'It is placed inside `<Presso>`, and can be called from anywhere.']],
    props: ['ToastOptions'],
  },
  {
    id: 'tooltip', group: 'open', name: 'Tooltip',
    about: ['아이콘 버튼의 이름을 보여 줘요.', 'Shows the name of an icon button.'],
    examples: [{
      id: 'tooltip',
      react: `<Tooltip text="«찾기|Search»">
  <Button icon={<IconSearch />} aria-label="«찾기|Search»" />
</Tooltip>`,
    }],
    use: [['글자가 없는 버튼', 'Buttons without words']],
    avoid: [['꼭 필요한 설명. 휴대폰에서는 볼 수 없어요', 'Anything essential. Phones never show it']],
    access: [['키보드 초점에도 나타나고 Esc로 숨겨요.', 'It also shows on keyboard focus, and Escape hides it.']],
    react: [['화면 가장자리에서는 알아서 안쪽으로 옮겨요. 늘 한쪽에 맞추고 싶을 때만 `align`을 쓰세요.', 'It moves inwards by itself near the edge of the screen. Use `align` only to line it up with one side.']],
    props: ['TooltipProps'],
  },
  {
    id: 'progress', group: 'read', name: 'Progress',
    about: ['얼마나 됐는지 보여 줘요. 누를 수 없으니 솟지 않고, 파인 칸이 채워져요.', 'Shows how far along something is. It cannot be pressed, so wells fill up instead.'],
    examples: [{
      id: 'progress',
      text: ['칸만으로는 정확히 몇인지 알기 어려워요. 숫자를 옆에 적어 주세요.', 'Cells alone do not tell the exact number, so write it beside them.'],
      react: `<p>«사진 올리는 중|Uploading your photo», 58%</p>
<Progress label="«올리는 중|Uploading»" value={58} />`,
    }],
    use: [['남은 양을 알 수 있을 때', 'When you know how much is left'], ['몇 퍼센트인지 숫자로도 적기', 'Writing the percentage beside it as well']],
    avoid: [['얼마나 걸릴지 모를 때. 하는 중인 버튼이나 Skeleton을 쓰세요', 'When you do not know. Use a busy button or Skeleton']],
    access: [['99%에서 다 찬 것처럼 보이지 않도록 마지막 칸은 100%에만 채워요.', 'The last cell fills only at 100%, so 99% never looks finished.']],
    props: ['ProgressProps'],
  },
  {
    id: 'skeleton', group: 'read', name: 'Skeleton',
    about: ['내용이 올 자리를 먼저 보여 줘요. 아직 비어 있어서 파여 있어요.', 'Holds the place of content on its way. It is sunken because it is still empty.'],
    examples: [{
      id: 'skeleton',
      react: `<Skeleton width="60%" height={24} />
<Skeleton />
<Skeleton width="80%" />`,
    }],
    use: [['불러온 뒤의 크기와 비슷하게', 'Close to the size of what will load']],
    avoid: [['금방 뜨는 내용. 깜빡임만 늘어요', 'Content that loads at once. It only flickers']],
    access: [['스크린 리더에는 숨기고, 불러오는 중이라는 것만 알려요.', 'Hidden from screen readers, which only hear that something is loading.'], ['움직임 줄이기를 켜면 멈춰 있어요.', 'It holds still when reduced motion is on.']],
    react: [['감싼 요소에 `aria-busy="true"`를 붙이고, 다 불러오면 떼세요.', 'Put `aria-busy="true"` on the wrapper, and take it off once loaded.']],
    props: ['SkeletonProps'],
  },
  {
    id: 'callout', group: 'read', name: 'Callout',
    about: ['글 사이에서 눈에 띄어야 하는 말이에요. 읽기만 하니까 평평해요.', 'A message that should stand out in the page. It is only read, so it is flat.'],
    examples: [{
      id: 'callout',
      react: `<Callout title="«연휴에는 배송이 쉬어요|No deliveries over the holiday»">
  «1월 2일부터 다시 보내 드려요.|We ship again from January 2.»
</Callout>
<Callout tone="hot" title="«주소를 확인해 주세요|Check your address»">
  «동호수가 빠져 있어요.|The flat number is missing.»
</Callout>`,
    }],
    use: [['화면에 계속 남아 있어야 하는 말', 'Messages that should stay on the page']],
    avoid: [['한 화면에 여러 개. 모두 안 읽게 돼요', 'Several on one screen. People skip them all']],
    access: [['색만으로 구분하지 않고 아이콘과 제목이 함께 있어요.', 'An icon and a title carry the meaning, not colour alone.']],
    props: ['CalloutProps'],
  },
  {
    id: 'tag', group: 'read', name: 'Tag',
    about: ['상태를 짧게 알려요. 색 대신 채운 정도로 구분해요.', 'Names a state. Fill tells them apart, not hue.'],
    examples: [{
      id: 'tag',
      react: `<Tag>«준비|Ready»</Tag>
<Tag state="half">«배송 중|On its way»</Tag>
<Tag state="full">«도착|Delivered»</Tag>
<Tag state="hot">«확인 필요|Needs a look»</Tag>`,
    }],
    use: [['순서가 있는 상태. 비었다가 차오르게', 'States in order, filling up as they go']],
    avoid: [['누를 수 있는 것. Chips를 쓰세요', 'Anything that can be pressed. Use Chips']],
    access: [['글자가 늘 함께 있어서 색을 몰라도 읽혀요.', 'Words are always there, so colour is never needed.']],
    props: ['TagProps'],
  },
  {
    id: 'table', group: 'read', name: 'Table',
    about: ['줄을 맞춰 비교해요. 상자 없이 바탕에 바로 놓고, 버튼은 낮춰요.', 'Lines things up to compare. It sits right on the ground, with quieter buttons.'],
    examples: [{
      id: 'table',
      react: `<Table>
  <thead>
    <tr><th>«주문|Order»</th><th className="ps-num">«금액|Amount»</th><th>«상태|Status»</th></tr>
  </thead>
  <tbody>
    <tr><td>«머그컵 2개|2 mugs»</td><td className="ps-num">«32,000원|$32»</td><td><Tag>«준비|Ready»</Tag></td></tr>
    <tr data-selected=""><td>«나무 도마|Oak board»</td><td className="ps-num">«56,000원|$56»</td><td><Tag state="full">«도착|Delivered»</Tag></td></tr>
  </tbody>
</Table>`,
    }],
    use: [['숫자는 오른쪽에 맞추기', 'Numbers lined up on the right'], ['줄마다 있는 버튼은 낮은 톤으로', 'The low tone for buttons on every row']],
    avoid: [['휴대폰에서 열이 네 개를 넘는 표', 'More than four columns on a phone']],
    access: [['열마다 제목을 두세요. 비워 보이고 싶으면 스크린 리더만 읽는 이름을 넣어요.', 'Give every column a heading. If it should look empty, add a name only screen readers get.']],
    react: [['숫자 칸에는 `ps-num`, 고른 줄에는 `data-selected`, 숨긴 이름에는 `ps-sr`를 붙이세요.', 'Use `ps-num` on number cells, `data-selected` on chosen rows and `ps-sr` on hidden names.']],
    props: [],
  },
];

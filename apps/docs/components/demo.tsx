'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Accordion, Button, Calendar, Callout, Checkbox, Chips, Choice, Dialog, IconBold, IconImage, IconLink, IconList, IconSearch, Input, Menu, Progress, Row, Select, Skeleton, Slider, Stack,
  Stepper, Switch, Table, Tabs, Tag, Textarea, Tooltip, toast,
} from '@presso-ui/react';
import type { Lang } from '../content/types';

type T = (ko: string, en: string) => string;

function Busy({ t }: { t: T }) {
  const [busy, setBusy] = useState(false);
  return <Button tone="accent" busy={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); toast(t('저장했어요', 'Saved')); }, 1800); }}>{busy ? t('저장하는 중', 'Saving') : t('저장', 'Save')}</Button>;
}
function Icons({ t }: { t: T }) {
  const [bold, setBold] = useState(true);
  return <div className="line"><Button icon={<IconSearch />} aria-label={t('찾기', 'Search')} /><Button icon={<IconBold />} aria-label={t('굵게', 'Bold')} pressed={bold} onClick={() => setBold(!bold)} /></div>;
}
function Code({ t }: { t: T }) {
  const [code, setCode] = useState('BOM-2O26');
  const wrong = /O/i.test(code.split('-')[1] ?? '');
  return <Input label={t('할인 코드', 'Promo code')} value={code} onChange={(e) => setCode(e.target.value)} error={wrong ? t('숫자 0 자리에 영문 O가 있어요', 'Use a zero, not the letter O') : undefined} help={t('영수증 아래쪽에 있어요', 'It is at the bottom of your receipt')} />;
}
function Upload({ t }: { t: T }) {
  const [up, setUp] = useState(58);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const run = () => {
    clearInterval(timer.current);
    let n = 0;
    setUp(0);
    timer.current = setInterval(() => { n += 2; setUp(n); if (n >= 100) clearInterval(timer.current); }, 40);
  };
  return <Stack style={{ gap: 12 }}><p>{t('사진 올리는 중', 'Uploading your photo')}, {up}%</p><Progress label={t('올리는 중', 'Uploading')} value={up} /><Button onClick={run}>{t('다시 올리기', 'Upload again')}</Button></Stack>;
}
function Agree({ t }: { t: T }) {
  const [on, setOn] = useState(false);
  return <Checkbox checked={on} onChange={(e) => setOn(e.target.checked)} error={on ? undefined : t('동의해야 가입할 수 있어요', 'You need to agree before you can sign up')}>{t('이용약관에 동의해요', 'I agree to the terms')}</Checkbox>;
}
function Leave({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <><Button onClick={() => setOpen(true)}>{t('확인창 열기', 'Open dialog')}</Button><Dialog open={open} onClose={close} title={t('저장하지 않고 나갈까요?', 'Leave without saving?')} actions={<><Button onClick={close}>{t('나가기', 'Leave')}</Button><Button tone="accent" wide onClick={() => { close(); toast(t('저장했어요', 'Saved')); }}>{t('저장하고 나가기', 'Save and leave')}</Button></>}>{t('쓰던 내용이 사라져요.', 'Your draft will be lost.')}</Dialog></>;
}
function Milk({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const milks = [{ value: 'cow', label: t('우유', 'Whole') }, { value: 'oat', label: t('귀리', 'Oat'), hint: t('+500원', '+$0.50') }, { value: 'soy', label: t('두유', 'Soy') }];
  const [milk, setMilk] = useState('cow');
  return <><Button hint={milks.find((m) => m.value === milk)?.label} onClick={() => setOpen(true)}>{t('우유 고르기', 'Choose milk')}</Button><Dialog sheet open={open} onClose={() => setOpen(false)} title={t('어떤 우유로 할까요?', 'Which milk?')} actions={<Button tone="accent" onClick={() => setOpen(false)}>{t('이걸로 할게요', 'Use this one')}</Button>}><Choice aria-label={t('우유', 'Milk')} direction="stack" options={milks} value={milk} onChange={setMilk} /></Dialog></>;
}

function Beans({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('원두 이야기 보기', 'About the beans')}</Button>
      <Dialog sheet open={open} onClose={() => setOpen(false)} title={t('원두 이야기', 'About the beans')}>
        <p>{t('에티오피아 시다모에서 온 원두예요. 꽃향기가 나고 끝맛이 깔끔해요.', 'These come from Sidamo in Ethiopia. They smell of flowers and finish clean.')}</p>
        <p>{t('볶은 지 2주 안에 드시면 가장 맛있어요.', 'They are best within two weeks of roasting.')}</p>
      </Dialog>
    </>
  );
}
function NewItem({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('새 메뉴 추가', 'Add an item')}</Button>
      <Dialog
        open={open} onClose={close} dismissible="escape" title={t('새 메뉴', 'New item')}
        actions={<><Button onClick={close}>{t('취소', 'Cancel')}</Button><Button tone="accent" wide onClick={() => { close(); toast(t('추가했어요', 'Added')); }}>{t('추가하기', 'Add')}</Button></>}
      >
        <Input label={t('이름', 'Name')} placeholder={t('아인슈페너', 'Einspänner')} />
      </Dialog>
    </>
  );
}

export function Demo({ id, lang }: { id: string; lang: Lang }) {
  const t: T = (ko, en) => (lang === 'ko' ? ko : en);
  const did = (ko: string, en: string) => () => { toast(t(ko, en)); };
  const demos: Record<string, () => ReactNode> = {
    button: () => <Stack><Button tone="accent" hint="Enter">{t('저장', 'Save')}</Button><Button tone="solid">{t('미리보기', 'Preview')}</Button><Button>{t('취소', 'Cancel')}</Button><Button tone="low">{t('자세히', 'Details')}</Button><Button disabled>{t('저장할 게 없어요', 'Nothing to save')}</Button></Stack>,
    busy: () => <Busy t={t} />,
    hold: () => <Button onHold={did('지웠어요', 'Deleted')}>{t('꾹 눌러 지우기', 'Hold to delete')}</Button>,
    link: () => <Button asChild tone="solid"><a href={`/${lang}/foundation/rules`}>{t('규칙 보기', 'See the rules')}</a></Button>,
    row: () => <Row><Button>{t('나중에', 'Later')}</Button><Button tone="accent" wide>{t('지금 시작하기', 'Start now')}</Button></Row>,
    icons: () => <Icons t={t} />,
    menu: () => <Menu label={t('더 보기', 'More')} items={[{ label: t('이름 바꾸기', 'Rename'), hint: 'R', onSelect: did('이름을 바꿨어요', 'Renamed') }, { label: t('복사하기', 'Duplicate'), hint: 'D', onSelect: did('복사본을 만들었어요', 'Duplicated') }, { label: t('보관하기', 'Archive'), onSelect: () => {}, disabled: true }, { label: t('꾹 눌러 지우기', 'Hold to delete'), onHold: did('지웠어요', 'Deleted') }]} />,
    choice: () => <Choice label={t('배송', 'Delivery')} direction="stack" defaultValue="fast" options={[{ value: 'fast', label: t('내일 도착', 'Tomorrow'), hint: t('3,000원', '$3') }, { value: 'slow', label: t('이번 주 안에', 'This week'), hint: t('무료', 'Free') }]} />,
    chips: () => <Chips label={t('좋아하는 맛', 'Flavours you like')} defaultValue={['nutty']} options={[{ value: 'nutty', label: t('고소한', 'Nutty') }, { value: 'fruity', label: t('새콤한', 'Fruity') }, { value: 'smoky', label: t('진한', 'Smoky') }, { value: 'sweet', label: t('달콤한', 'Sweet') }]} />,
    checkbox: () => <div style={{ display: 'grid', justifyItems: 'start' }}><Checkbox defaultChecked>{t('이용약관에 동의해요', 'I agree to the terms')}</Checkbox><Checkbox indeterminate>{t('모두 고르기', 'Select all')}</Checkbox></div>,
    'checkbox-error': () => <Agree t={t} />,
    switch: () => <div className="line"><Switch aria-label={t('댓글 알림', 'Comment alerts')} defaultChecked /><Switch aria-label={t('광고 소식', 'Offers')} /></div>,
    tabs: () => <Tabs label={t('주문', 'Orders')} tabs={[{ id: 'all', label: t('전체', 'All'), content: t('주문 12건', '12 orders') }, { id: 'done', label: t('완료', 'Done'), content: t('완료 8건', '8 done') }]} />,
    calendar: () => <Calendar min={new Date()} />,
    input: () => <Code t={t} />,
    textarea: () => <Textarea label={t('메모', 'Note')} help={t('나만 볼 수 있어요', 'Only you can see this')} />,
    select: () => <Select label={t('반복', 'Repeat')}><option>{t('매일 아침', 'Every morning')}</option><option>{t('매주 월요일', 'Every Monday')}</option></Select>,
    slider: () => <Slider label={t('음량', 'Volume')} defaultValue={40} />,
    stepper: () => <Stepper label={t('수량', 'Quantity')} defaultValue={3} max={10} />,
    accordion: () => <Accordion single items={[{ title: t('언제 도착하나요?', 'When will it arrive?'), content: t('오늘 주문하면 내일 도착해요.', 'Order today and it arrives tomorrow.'), open: true }, { title: t('바꿀 수 있나요?', 'Can I exchange it?'), content: t('받고 7일 안에 바꿀 수 있어요.', 'Within 7 days of delivery.') }]} />,
    dialog: () => <Leave t={t} />,
    read: () => <Beans t={t} />,
    draft: () => <NewItem t={t} />,
    sheet: () => <Milk t={t} />,
    toast: () => <Button onClick={() => toast(t('저장했어요', 'Saved'), { action: { label: t('되돌리기', 'Undo'), onClick: did('되돌렸어요', 'Undone') } })}>{t('알림 띄우기', 'Show toast')}</Button>,
    tooltip: () => <div className="line">{([[t('목록', 'List'), <IconList key="a" />], [t('링크', 'Link'), <IconLink key="b" />], [t('그림', 'Image'), <IconImage key="c" />], [t('찾기', 'Search'), <IconSearch key="d" />]] as [string, ReactNode][]).map(([name, icon]) => <Tooltip key={name} text={name}><Button icon={icon} aria-label={name} /></Tooltip>)}</div>,
    progress: () => <Upload t={t} />,
    skeleton: () => <div style={{ display: 'grid', gap: 10 }} aria-busy="true"><Skeleton width="60%" height={24} /><Skeleton /><Skeleton width="80%" /></div>,
    callout: () => <div style={{ display: 'grid', gap: 20 }}><Callout title={t('연휴에는 배송이 쉬어요', 'No deliveries over the holiday')}>{t('1월 2일부터 다시 보내 드려요.', 'We ship again from January 2.')}</Callout><Callout tone="hot" title={t('주소를 확인해 주세요', 'Check your address')}>{t('동호수가 빠져 있어요.', 'The flat number is missing.')}</Callout></div>,
    tag: () => <div className="line" style={{ gap: '8px 20px' }}><Tag>{t('준비', 'Ready')}</Tag><Tag state="half">{t('배송 중', 'On its way')}</Tag><Tag state="full">{t('도착', 'Delivered')}</Tag><Tag state="hot">{t('확인 필요', 'Needs a look')}</Tag></div>,
    table: () => <Table><thead><tr><th>{t('주문', 'Order')}</th><th className="ps-num">{t('금액', 'Amount')}</th><th>{t('상태', 'Status')}</th></tr></thead><tbody><tr><td>{t('머그컵 2개', '2 mugs')}</td><td className="ps-num">{t('32,000원', '$32')}</td><td><Tag>{t('준비', 'Ready')}</Tag></td></tr><tr data-selected=""><td>{t('나무 도마', 'Oak board')}</td><td className="ps-num">{t('56,000원', '$56')}</td><td><Tag state="full">{t('도착', 'Delivered')}</Tag></td></tr></tbody></Table>,
  };
  const demo = demos[id];
  if (!demo) throw new Error(`No demo called ${id}`);
  return demo();
}

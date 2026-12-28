import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Button, Calendar, Checkbox, Choice, Dialog, IconBold, IconImage, IconLink, IconList, IconSearch, Input, Presso, Progress, Row, Select, Slider, Stack,
  Stepper, Switch, Table, Tabs, Tag, Tooltip, blendToString, contrast, parseBlend, themes, toast, type Blend, type Locale, type ThemeColors,
} from '@presso-ui/react';
import '@presso-ui/css';
import './docs.css';
import { pick, samples, type Flavor } from './samples';

type T = (ko: string, en: string) => string;

const axes = (t: T): [keyof Blend, string, [string, string][]][] => [
  ['theme', t('테마', 'Theme'), [['steel', t('스틸', 'Steel')], ['roast', t('로스트', 'Roast')], ['matcha', t('말차', 'Matcha')], ['soda', t('소다', 'Soda')]]],
  ['press', t('누름', 'Press'), [['smooth', t('부드럽게', 'Smooth')], ['bump', t('걸리게', 'Bump')], ['click', t('딸깍', 'Click')]]],
  ['height', t('높이', 'Height'), [['low', t('낮게', 'Low')], ['mid', t('보통', 'Mid')], ['high', t('높게', 'High')]]],
  ['density', t('밀도', 'Density'), [['compact', t('촘촘', 'Compact')], ['regular', t('보통', 'Regular')], ['roomy', t('넉넉', 'Roomy')]]],
];

async function copy(text: string, t: T) {
  try {
    await navigator.clipboard.writeText(text);
    toast(t('복사했어요', 'Copied'));
  } catch {
    toast(t('복사하지 못했어요. 글자를 직접 골라 복사해 주세요.', 'Could not copy. Select the text instead.'));
  }
}

function Demo({ id, t }: { id: string; t: T }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('BOM-2O26');
  const [up, setUp] = useState(58);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  switch (id) {
    case 'button': return <Stack><Button tone="accent" hint="Enter">{t('저장', 'Save')}</Button><Button tone="solid">{t('미리보기', 'Preview')}</Button><Button>{t('취소', 'Cancel')}</Button><Button disabled>{t('저장할 게 없어요', 'Nothing to save')}</Button></Stack>;
    case 'busy': return <Button tone="accent" busy={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); toast(t('저장했어요', 'Saved')); }, 1800); }}>{busy ? t('저장하는 중', 'Saving') : t('저장', 'Save')}</Button>;
    case 'hold': return <Button onHold={() => toast(t('지웠어요', 'Deleted'))}>{t('꾹 눌러 지우기', 'Hold to delete')}</Button>;
    case 'choice': return <Choice label={t('배송', 'Delivery')} direction="stack" defaultValue="fast" options={[{ value: 'fast', label: t('내일 도착', 'Tomorrow'), hint: t('3,000원', '$3') }, { value: 'slow', label: t('이번 주 안에', 'This week'), hint: t('무료', 'Free') }]} />;
    case 'switch': return <Switch aria-label={t('댓글 알림', 'Comment alerts')} defaultChecked />;
    case 'checkbox': return <Checkbox defaultChecked>{t('이용약관에 동의해요', 'I agree to the terms')}</Checkbox>;
    case 'input': {
      const wrong = /O/i.test(code.split('-')[1] ?? '');
      return <Input label={t('할인 코드', 'Promo code')} value={code} onChange={(e) => setCode(e.target.value)} error={wrong ? t('숫자 0 자리에 영문 O가 있어요', 'Use a zero, not the letter O') : undefined} help={t('영수증 아래쪽에 있어요', 'It is at the bottom of your receipt')} />;
    }
    case 'select': return <Select aria-label={t('반복', 'Repeat')}><option>{t('매일 아침', 'Every morning')}</option><option>{t('매주 월요일', 'Every Monday')}</option></Select>;
    case 'slider': return <Slider aria-label={t('음량', 'Volume')} defaultValue={40} />;
    case 'stepper': return <Stepper label={t('수량', 'Quantity')} defaultValue={3} max={10} />;
    case 'tabs': return <Tabs label={t('주문', 'Orders')} tabs={[{ id: 'all', label: t('전체', 'All'), content: t('주문 12건', '12 orders') }, { id: 'done', label: t('완료', 'Done'), content: t('완료 8건', '8 done') }]} />;
    case 'calendar': return <Calendar defaultValue={new Date()} />;
    case 'progress': return <Stack style={{ gap: 12 }}><Progress label={t('올리는 중', 'Uploading')} value={up} /><Button hint={`${up}%`} onClick={() => { clearInterval(timer.current); let n = 0; setUp(0); timer.current = setInterval(() => { n += 2; setUp(n); if (n >= 100) clearInterval(timer.current); }, 40); }}>{t('다시 올리기', 'Upload again')}</Button></Stack>;
    case 'dialog': return <><Button onClick={() => setOpen(true)}>{t('확인창 열기', 'Open dialog')}</Button><Dialog open={open} onClose={() => setOpen(false)} title={t('저장하지 않고 나갈까요?', 'Leave without saving?')} actions={<><Button onClick={() => setOpen(false)}>{t('나가기', 'Leave')}</Button><Button tone="accent" wide onClick={() => setOpen(false)}>{t('저장하고 나가기', 'Save and leave')}</Button></>}>{t('쓰던 내용이 사라져요.', 'Your draft will be lost.')}</Dialog></>;
    case 'toast': return <Button onClick={() => toast(t('저장했어요', 'Saved'), { action: { label: t('되돌리기', 'Undo'), onClick: () => {} } })}>{t('알림 띄우기', 'Show toast')}</Button>;
    case 'tag': return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}><Tag>{t('준비', 'Ready')}</Tag><Tag state="half">{t('배송 중', 'On its way')}</Tag><Tag state="full">{t('도착', 'Delivered')}</Tag><Tag state="hot">{t('확인 필요', 'Needs a look')}</Tag></div>;
    case 'tools': return <Tools t={t} />;
  }
  return null;
}

function Tools({ t }: { t: T }) {
  const [on, setOn] = useState(true);
  const list: [string, ReactNode][] = [[t('목록', 'List'), <IconList />], [t('링크', 'Link'), <IconLink />], [t('그림', 'Image'), <IconImage />], [t('찾기', 'Search'), <IconSearch />]];
  return (
    <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
      <Tooltip text={t('굵게', 'Bold')}><Button icon={<IconBold />} aria-label={t('굵게', 'Bold')} pressed={on} onClick={() => setOn(!on)} /></Tooltip>
      {list.map(([name, icon]) => <Tooltip key={name} text={name}><Button icon={icon} aria-label={name} /></Tooltip>)}
    </div>
  );
}

function Pay({ t, ko }: { t: T; ko: boolean }) {
  const [n, setN] = useState(50);
  const money = ko ? `${(n * 1000).toLocaleString('ko-KR')}원` : `$${n.toLocaleString('en-US')}`;
  return (
    <div>
      <h3>{t('김하늘 님에게', 'How much should')}<br />{t('얼마를 보낼까요?', 'we send to Haneul?')}</h3>
      <div className="ps-well amt" aria-live="polite">{money}</div>
      <div className="pad">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'].map((k) => <Button key={k} onClick={() => setN((v) => Math.min(99999, Number(`${v}${k}`)))}>{k}</Button>)}<Button onClick={() => setN((v) => Math.floor(v / 10))}>{t('지움', 'Del')}</Button></div>
      <Button tone="accent" block disabled={!n} onClick={() => toast(t(`${money}을 보냈어요`, `Sent ${money}`))}>{t('보내기', 'Send')}</Button>
    </div>
  );
}

function Members({ t }: { t: T }) {
  const all: [string, string][] = [[t('이서준', 'Seojun Lee'), t('디자인', 'Design')], [t('박지우', 'Jiwoo Park'), t('개발', 'Engineering')], [t('최유나', 'Yuna Choi'), t('마케팅', 'Marketing')]];
  const [gone, setGone] = useState<number[]>([]);
  return (
    <div className="mem">
      <h3>{t('멤버 관리', 'Members')}</h3>
      {all.map(([name, team], i) => !gone.includes(i) && (
        <div key={i}>
          <p><b>{name}</b>{team}</p>
          <Switch aria-label={t(`${name} 접속`, `${name} access`)} defaultChecked={i !== 2} />
          <Button tone="low" onHold={() => { setGone((g) => [...g, i]); toast(t(`${name} 님을 내보냈어요`, `${name} was removed`), { action: { label: t('되돌리기', 'Undo'), onClick: () => setGone((g) => g.filter((x) => x !== i)) } }); }}>{t('꾹 내보내기', 'Hold to remove')}</Button>
        </div>
      ))}
    </div>
  );
}

function Orders({ t, ko }: { t: T; ko: boolean }) {
  const rows: [string, string, number, 'empty' | 'half' | 'full' | 'hot'][] = [
    [t('정민재', 'Minjae'), t('머그컵 2개', '2 mugs'), 32, 'empty'], [t('오수아', 'Sua'), t('린넨 앞치마', 'Linen apron'), 48, 'half'],
    [t('한지호', 'Jiho'), t('나무 도마', 'Oak board'), 56, 'hot'], [t('윤서연', 'Seoyeon'), t('유리 화병', 'Glass vase'), 39, 'full'],
  ];
  const states = { empty: t('준비', 'Ready'), half: t('배송 중', 'On its way'), full: t('도착', 'Delivered'), hot: t('확인 필요', 'Needs a look') };
  const jobs = { empty: t('보내기', 'Ship'), half: t('위치 보기', 'Track'), full: t('영수증', 'Receipt'), hot: t('주소 확인', 'Fix address') };
  const [sel, setSel] = useState([2]);
  return (
    <div style={{ marginTop: 'clamp(28px,4vw,48px)' }}>
      <h3>{t('주문', 'Orders')}</h3>
      <Table>
        <thead><tr><th style={{ width: 44 }}><span className="ps-sr">{t('고르기', 'Select')}</span></th><th>{t('주문', 'Order')}</th><th className="ps-num">{t('금액', 'Amount')}</th><th>{t('상태', 'Status')}</th><th className="hide-s"><span className="ps-sr">{t('할 일', 'Action')}</span></th></tr></thead>
        <tbody>{rows.map(([name, item, n, s], i) => (
          <tr key={i} data-selected={sel.includes(i) ? '' : undefined}>
            <td><Checkbox aria-label={t(`${name} 주문`, `${name}'s order`)} checked={sel.includes(i)} onChange={() => setSel((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i]))} /></td>
            <td><b>{name}</b><br />{item}</td><td className="ps-num">{ko ? `${n},000원` : `$${n}`}</td><td><Tag state={s}>{states[s]}</Tag></td>
            <td className="hide-s" style={{ textAlign: 'right' }}><Button tone="low">{jobs[s]}</Button></td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  );
}

function App() {
  const [blend, setBlend] = useState<Blend>(() => (location.hash.split('-').length === 4 ? parseBlend(location.hash) : { ...parseBlend(''), theme: matchMedia('(prefers-color-scheme:dark)').matches ? 'roast' : 'steel' }));
  const [locale, setLocale] = useState<Locale>(() => (navigator.language.startsWith('ko') ? 'ko' : 'en'));
  const [sound, setSound] = useState(false);
  const [flavor, setFlavor] = useState<Flavor>('react');
  const ko = locale === 'ko';
  const t: T = (a, b) => (ko ? a : b);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  useEffect(() => {
    const read = () => location.hash.split('-').length === 4 && setBlend(parseBlend(location.hash));
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  // Toasts live on <body>, outside the provider.
  useEffect(() => { for (const [k, v] of Object.entries(blend)) document.documentElement.setAttribute(`data-ps-${k}`, v); }, [blend]);
  const change = (key: keyof Blend, value: string) => {
    const next = { ...blend, [key]: value } as Blend;
    setBlend(next);
    history.replaceState(null, '', `#${blendToString(next)}`);
  };
  const name = blendToString(blend);
  const colors: ThemeColors = themes[blend.theme === 'auto' ? 'steel' : blend.theme];
  const surfaces: [string, keyof ThemeColors, keyof ThemeColors, string][] = [
    [t('바탕', 'Ground'), 'ground', 'ink', 'ground'], [t('솟음', 'Cap'), 'cap', 'capInk', 'cap'], [t('파임', 'Well'), 'well', 'ink', 'well'],
    [t('낮은 키', 'Low'), 'low', 'ink', 'low'], [t('고정', 'Solid'), 'solid', 'solidInk', 'solid'], [t('강조', 'Accent'), 'accent', 'accentInk', 'accent'],
  ];
  return (
    <Presso {...blend} locale={locale} sound={sound} className={`page ${locale}`}>
      <div className="w">
        <nav className="top" aria-label="Language / 언어"><Choice label="Language / 언어" value={locale} onChange={setLocale} options={[{ value: 'ko', label: '한국어' }, { value: 'en', label: 'English' }]} /></nav>
        <header className="head">
          <div><h1>{t('프레소', 'Presso')}</h1><p>{t('누를 수 있는 건 솟아 있고, 누르면 들어갑니다. 순수 CSS, Tailwind, React에서 똑같이 눌리는 디자인시스템이에요.', 'If you can press it, it is raised, and it goes down when you do. One design system for plain CSS, Tailwind and React.')}</p></div>
          <div className="blend">
            {axes(t).map(([key, label, options]) => <div key={key}><b>{label}</b><Choice label={label} value={blend[key]} onChange={(v) => change(key, v)} options={options.map(([value, text]) => ({ value, label: text }))} /></div>)}
            <div><b>{t('소리', 'Sound')}</b><Choice label={t('소리', 'Sound')} value={sound ? 'on' : 'off'} onChange={(v) => setSound(v === 'on')} options={[{ value: 'off', label: t('끔', 'Off') }, { value: 'on', label: t('켬', 'On') }]} /></div>
            <div><b>{t('공유', 'Share')}</b><Row><Button tone="accent" hint={name} onClick={() => { change('theme', blend.theme); void copy(`${location.href.split('#')[0]}#${name}`, t); }}>{t('내 블렌드 복사', 'Copy my blend')}</Button></Row></div>
          </div>
        </header>
        <main>
        <section className="sec"><h2>{t('쓰는 방식에 맞게 골라 담기', 'Take only what you need')}</h2>
          <div className="way">
            <div><h3>CSS</h3><pre>{`npm i @presso-ui/css\n\nimport '@presso-ui/css'\n\n<html data-ps-theme="${blend.theme}"\n  data-ps-press="${blend.press}"\n  data-ps-height="${blend.height}"\n  data-ps-density="${blend.density}">`}</pre><p>{t('빌드 없이 파일 하나로 써요. 꾹 누르기, 소리, 알림이 필요하면 @presso-ui/core를 더하세요.', 'One file, no build step. Add @presso-ui/core for hold, sound and toasts.')}</p></div>
            <div><h3>Tailwind</h3><pre>{`npm i @presso-ui/tailwind\n\n@import "tailwindcss";\n@import "@presso-ui/tailwind";\n\n<button class="cap cap-accent\n  h-key px-4 font-semibold">`}</pre><p>{t('Tailwind CSS v4용이에요. cap과 well을 다른 유틸리티와 섞어 쓰세요.', 'For Tailwind CSS v4. Mix cap and well with any other utility.')}</p></div>
            <div><h3>React</h3><pre>{`npm i @presso-ui/react @presso-ui/css\n\nimport { Presso, Button }\n  from '@presso-ui/react'\nimport '@presso-ui/css'\n\n<Presso theme="${blend.theme}"\n  press="${blend.press}">`}</pre><p>{t('React 18부터 써요. Tailwind를 쓰면 CSS 대신 @presso-ui/tailwind를 불러오세요.', 'React 18 and up. With Tailwind, load @presso-ui/tailwind instead of the CSS.')}</p></div>
          </div></section>

        <section className="sec"><h2>{t('규칙 네 가지', 'Four rules')}</h2><div className="law">
          <div><div className="show"><Button>{t('솟음', 'Raised')}</Button></div><h3>{t('솟은 건 누른다', 'Raised means press')}</h3><p>{t('버튼, 탭, 메뉴처럼 동작하는 것만 솟아요.', 'Only things that act are raised.')}</p></div>
          <div><div className="show"><Input aria-label={t('파임', 'Sunken')} defaultValue={t('파임', 'Sunken')} /></div><h3>{t('파인 건 담는다', 'Sunken means fill')}</h3><p>{t('입력창과 슬라이더 홈처럼 값이 들어가요.', 'Inputs and tracks hold a value.')}</p></div>
          <div><div className="show"><b style={{ fontSize: 22, letterSpacing: '-.03em' }}>{t('평평함', 'Flat')}</b></div><h3>{t('평평한 건 읽는다', 'Flat means read')}</h3><p>{t('글과 표는 상자 없이 바탕에 바로 놓아요.', 'Text and tables sit right on the ground.')}</p></div>
          <div><div className="show"><Button tone="solid" onHold={() => toast(t('지웠어요', 'Deleted'))}>{t('꾹 지우기', 'Hold')}</Button></div><h3>{t('위험한 건 버틴다', 'Danger resists')}</h3><p>{t('되돌릴 수 없는 일은 누르는 힘으로 막아요.', 'What cannot be undone takes effort, not a red button.')}</p></div>
        </div></section>

        <section className="sec"><h2>{t('부품', 'Components')}</h2>
          <div className="flavor"><Choice label={t('코드 종류', 'Code flavour')} value={flavor} onChange={setFlavor} options={[{ value: 'css', label: 'CSS' }, { value: 'tailwind', label: 'Tailwind' }, { value: 'react', label: 'React' }]} /></div>
          {samples.map((s) => { const code = pick(s[flavor], ko); return (
            <div className="part" key={s.id}><div><h3>{t(...s.name)}</h3><p>{t(...s.about)}</p><Demo id={s.id} t={t} /></div>
              <div className="code"><pre tabIndex={0} aria-label={t(`${s.name[0]} 코드`, `${s.name[1]} code`)}><code>{code}</code></pre><Button tone="low" onClick={() => copy(code, t)}>{t('복사', 'Copy')}</Button></div></div>
          ); })}
        </section>

        <section className="sec"><h2>{t('보통 화면에 얹으면', 'On everyday screens')}</h2><p>{t('화면 속 이름과 금액은 예시예요.', 'Names and amounts are made up.')}</p><div className="scr"><Pay t={t} ko={ko} key={locale} /><div><Members t={t} /><Orders t={t} ko={ko} /></div></div></section>

        <section className="sec"><h2>{t('색은 역할로 불러요', 'Colours are named by role')}</h2><p>{t('역할마다 색을 채우면 새 테마가 됩니다. 숫자는 글자와 바탕의 대비이고, checkTheme()이 기준에 못 미치는 짝을 알려 줘요.', 'Fill each role and you have a theme. The figure is text contrast; checkTheme() lists any pair that falls short.')}</p>
          <div className="tok">{surfaces.map(([label, bg, fg]) => <div key={bg} style={{ background: colors[bg], color: colors[fg], boxShadow: bg === 'ground' ? 'inset 0 0 0 2px var(--ps-well-edge)' : undefined }}>{label}<small>{colors[bg]}<br />{contrast(colors[bg], colors[fg]).toFixed(1)}:1</small></div>)}</div></section>
        </main>
      </div>
    </Presso>
  );
}

createRoot(document.getElementById('root')!).render(<App />);

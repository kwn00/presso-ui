'use client';
import { useState } from 'react';
import { Button, Checkbox, Switch, Table, Tag, toast } from '@presso-ui/react';
import type { Lang } from '../content/types';

type T = (ko: string, en: string) => string;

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

export function Screens({ lang }: { lang: Lang }) {
  const ko = lang === 'ko';
  const t: T = (a, b) => (ko ? a : b);
  return <div className="scr"><Pay t={t} ko={ko} /><div><Members t={t} /><Orders t={t} ko={ko} /></div></div>;
}

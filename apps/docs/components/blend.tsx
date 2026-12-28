'use client';
import { Button, Choice, Row, toast, type Blend } from '@presso-ui/react';
import type { Lang } from '../content/types';
import { useBlend, useSound } from './store';

export async function copy(text: string, lang: Lang, done = lang === 'ko' ? '복사했어요' : 'Copied') {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    toast(lang === 'ko' ? '복사하지 못했어요. 글자를 직접 골라 복사해 주세요.' : 'Could not copy. Select the text instead.');
  }
}

export function BlendPanel({ lang }: { lang: Lang }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const { blend, name, change } = useBlend();
  const [sound, setSound] = useSound();
  const axes: [keyof Blend, string, [string, string][]][] = [
    ['theme', t('테마', 'Theme'), [['auto', t('자동', 'Auto')], ['steel', t('스틸', 'Steel')], ['roast', t('로스트', 'Roast')], ['matcha', t('말차', 'Matcha')], ['soda', t('소다', 'Soda')]]],
    ['press', t('누름', 'Press'), [['smooth', t('부드럽게', 'Smooth')], ['bump', t('걸리게', 'Bump')], ['click', t('딸깍', 'Click')]]],
    ['height', t('높이', 'Height'), [['low', t('낮게', 'Low')], ['mid', t('보통', 'Mid')], ['high', t('높게', 'High')]]],
    ['density', t('밀도', 'Density'), [['compact', t('촘촘', 'Compact')], ['regular', t('보통', 'Regular')], ['roomy', t('넉넉', 'Roomy')]]],
  ];
  return (
    <div className="blend">
      {axes.map(([key, label, options]) => (
        <div key={key}><b>{label}</b><Choice aria-label={label} value={blend[key]} onChange={(value) => change(key, value)} options={options.map(([value, text]) => ({ value, label: text }))} /></div>
      ))}
      <div><b>{t('소리', 'Sound')}</b><Choice aria-label={t('소리', 'Sound')} value={sound ? 'on' : 'off'} onChange={(v) => setSound(v === 'on')} options={[{ value: 'off', label: t('끔', 'Off') }, { value: 'on', label: t('켬', 'On') }]} /></div>
      <div><b>{t('공유', 'Share')}</b><Row><Button tone="accent" hint={name} onClick={() => void copy(`${location.origin}/${lang}#${name}`, lang)}>{t('링크 복사', 'Copy link')}</Button></Row></div>
      <div><b>{t('코드', 'Code')}</b><Row><Button hint="<html>" onClick={() => void copy(axes.map(([key]) => `data-ps-${key}="${blend[key]}"`).join(' '), lang, t('복사했어요. <html>에 있던 data-ps- 값을 이걸로 바꾸세요', 'Copied. Put it on <html>, in place of any data-ps- values there'))}>{t('코드 복사', 'Copy code')}</Button></Row></div>
    </div>
  );
}

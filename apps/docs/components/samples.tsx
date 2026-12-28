'use client';
import { Button, Input, toast } from '@presso-ui/react';
import type { Lang } from '../content/types';

export function RuleSamples({ lang, heading: H = 'h3' }: { lang: Lang; heading?: 'h2' | 'h3' }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  return (
    <div className="law">
      <div><div className="show"><Button>{t('솟음', 'Raised')}</Button></div><H>{t('솟은 건 누른다', 'Raised means press')}</H><p>{t('버튼, 탭, 메뉴처럼 동작하는 것만 솟아요.', 'Only things that act are raised.')}</p></div>
      <div><div className="show"><Input aria-label={t('파임', 'Sunken')} defaultValue={t('파임', 'Sunken')} /></div><H>{t('파인 건 담는다', 'Sunken means fill')}</H><p>{t('입력창과 슬라이더 홈처럼 값이 들어가요.', 'Inputs and tracks hold a value.')}</p></div>
      <div><div className="show"><b style={{ fontSize: 22, letterSpacing: '-.03em' }}>{t('평평함', 'Flat')}</b></div><H>{t('평평한 건 읽는다', 'Flat means read')}</H><p>{t('글과 표는 상자 없이 바탕에 바로 놓아요.', 'Text and tables sit right on the ground.')}</p></div>
      <div><div className="show"><Button tone="solid" onHold={() => toast(t('지웠어요', 'Deleted'))}>{t('꾹 지우기', 'Hold')}</Button></div><H>{t('위험한 건 버틴다', 'Danger resists')}</H><p>{t('되돌릴 수 없는 일은 누르는 힘으로 막아요.', 'What cannot be undone takes effort, not a red button.')}</p></div>
    </div>
  );
}

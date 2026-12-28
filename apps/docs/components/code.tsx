'use client';
import { Button } from '@presso-ui/react';
import type { Lang } from '../content/types';
import { copy } from './blend';

export function Code({ code, lang }: { code: string; lang: Lang }) {
  const ko = lang === 'ko';
  return (
    <div className={code.includes('\n') ? 'code' : 'code one'}>
      <pre tabIndex={0} role="group" aria-label={ko ? '코드' : 'Code'}><code>{code}</code></pre>
      <Button tone="low" onClick={() => void copy(code, lang)}>{ko ? '복사' : 'Copy'}</Button>
    </div>
  );
}

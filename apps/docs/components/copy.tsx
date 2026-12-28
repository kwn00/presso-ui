'use client';
import { Button } from '@presso-ui/react';
import type { Lang } from '../content/types';
import { copy } from './blend';

export function CopyButton({ code, lang }: { code: string; lang: Lang }) {
  return <Button tone="low" onClick={() => void copy(code, lang)}>{lang === 'ko' ? '복사' : 'Copy'}</Button>;
}

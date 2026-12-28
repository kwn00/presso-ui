'use client';
import { useRef, useState, type FormEvent } from 'react';
import { Button, Checkbox, Chips, Choice, Input, Stack, Stepper, toast } from '@presso-ui/react';
import type { Lang } from '../content/types';

type Name = 'email' | 'ship' | 'terms';

/** A form that checks itself: every message says what to do, and focus goes to the first one. */
export function OrderForm({ lang }: { lang: Lang }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const fields = { email: useRef<HTMLInputElement>(null), ship: useRef<HTMLInputElement>(null), terms: useRef<HTMLInputElement>(null) };
  const fixed = (name: Name) => setErrors((all) => ({ ...all, [name]: undefined }));
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: typeof errors = {
      email: /.+@.+[.].+/.test(String(data.get('email'))) ? undefined : t('name@example.com처럼 적어 주세요', 'Write it like name@example.com'),
      ship: data.has('ship') ? undefined : t('받을 방법을 골라 주세요', 'Choose how to receive it'),
      terms: data.has('terms') ? undefined : t('동의해야 주문할 수 있어요', 'You need to agree before you can order'),
    };
    setErrors(next);
    const first = (Object.keys(fields) as Name[]).find((name) => next[name]);
    if (first) fields[first].current?.focus();
    else toast(t('주문했어요', 'Ordered'));
  };
  return (
    <form className="form" noValidate onSubmit={send}>
      <Stack>
        <Input ref={fields.email} label={t('이메일', 'Email')} name="email" type="email" autoComplete="email" help={t('주문 내역을 보내 드려요', 'We send your receipt here')} error={errors.email} onChange={() => fixed('email')} />
        <Choice
          ref={fields.ship} label={t('배송', 'Delivery')} name="ship" error={errors.ship} onChange={() => fixed('ship')}
          options={[{ value: 'home', label: t('택배', 'To my door') }, { value: 'shop', label: t('직접 받기', 'Pick up') }]}
        />
        <Chips label={t('원두', 'Beans')} name="beans" options={[{ value: 'nutty', label: t('고소한', 'Nutty') }, { value: 'fruity', label: t('새콤한', 'Fruity') }, { value: 'decaf', label: t('디카페인', 'Decaf') }]} />
        <Stepper label={t('수량', 'Quantity')} name="count" defaultValue={1} min={1} max={5} help={t('한 사람이 5개까지 살 수 있어요', 'Up to 5 per person')} />
        <Checkbox ref={fields.terms} name="terms" error={errors.terms} onChange={() => fixed('terms')}>{t('이용약관에 동의해요', 'I agree to the terms')}</Checkbox>
        <Button type="submit" tone="accent">{t('주문하기', 'Order')}</Button>
      </Stack>
    </form>
  );
}

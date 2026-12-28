'use client';
import { Button, Choice } from '@presso-ui/react';
import { pick, type Example, type Flavor, type Lang } from '../content/types';
import { copy } from './blend';
import { useFlavor } from './store';

export function Code({ code, lang }: { code: string; lang: Lang }) {
  const ko = lang === 'ko';
  return (
    <div className={code.includes('\n') ? 'code' : 'code one'}>
      <pre tabIndex={0} role="group" aria-label={ko ? '코드' : 'Code'}><code>{code}</code></pre>
      <Button tone="low" onClick={() => void copy(code, lang)}>{ko ? '복사' : 'Copy'}</Button>
    </div>
  );
}

export function FlavorPicker({ lang }: { lang: Lang }) {
  const [flavor, setFlavor] = useFlavor();
  const options: { value: Flavor; label: string }[] = [{ value: 'react', label: 'React' }, { value: 'css', label: 'CSS' }, { value: 'tailwind', label: 'Tailwind' }];
  return <Choice className="flavor" label={lang === 'ko' ? '코드 종류' : 'Code flavour'} value={flavor} onChange={setFlavor} options={options} />;
}

export function ExampleCode({ example, lang }: { example: Pick<Example, 'react' | 'css' | 'tailwind'>; lang: Lang }) {
  const [flavor] = useFlavor();
  return <Code lang={lang} code={pick(example[flavor] ?? example.css, lang)} />;
}

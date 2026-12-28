import { contrast, themes } from '@presso-ui/tokens';
import { surfaces } from '../content';
import { say, type Lang } from '../content/types';
import { BlendPanel } from './blend';
import { OrderForm } from './form';
import { RuleSamples } from './samples';

const Heights = ({ lang }: { lang: Lang }) => {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const rows: [string, string, number, string][] = [
    [t('평소', 'At rest'), t('끝까지 솟아 있어요', 'All the way up'), 104, ''], [t('올림', 'Hover'), t('살짝 내려가요', 'Dips a little'), 88, ''],
    [t('누름', 'Pressed'), t('바닥까지 들어가요', 'All the way down'), 52, 'g'], [t('하는 중', 'Busy'), t('일이 끝나야 올라와요', 'Up again when done'), 52, 'g'],
    [t('켜짐', 'Chosen'), t('다시 누를 때까지 내려가 있어요', 'Down until pressed again'), 52, 'g'], [t('못 누름', 'Off'), t('옆면 없이 테두리만', 'No side, just an outline'), 52, 'z'],
  ];
  return <ul className="lv">{rows.map(([name, about, height, kind]) => <li key={name}><div><i className={kind} style={{ height }}>{name}</i></div><p>{about}</p></li>)}</ul>;
};

const Colors = ({ lang }: { lang: Lang }) => {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const names: Record<string, string> = { steel: t('스틸', 'Steel'), roast: t('로스트', 'Roast'), matcha: t('말차', 'Matcha'), soda: t('소다', 'Soda') };
  return Object.entries(themes).map(([id, theme]) => (
    <div className="theme" key={id}>
      <h2>{names[id]} <code>{id}</code></h2>
      <div className="tok" style={{ background: theme.ground }}>
        {surfaces.map(({ name, on, text }) => <div key={on} style={{ background: theme[on], color: theme[text] }}>{say(name, lang)}<small>{theme[on]}<br />{contrast(theme[on], theme[text]).toFixed(1)}:1</small></div>)}
      </div>
    </div>
  ));
};

export function Widget({ name, lang }: { name: 'blend' | 'rules' | 'heights' | 'colors' | 'form'; lang: Lang }) {
  if (name === 'blend') return <div className="panel"><BlendPanel lang={lang} /></div>;
  if (name === 'rules') return <RuleSamples lang={lang} heading="h2" />;
  if (name === 'heights') return <Heights lang={lang} />;
  if (name === 'form') return <OrderForm lang={lang} />;
  return <Colors lang={lang} />;
}

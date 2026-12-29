// Screens that only misbehave in a real browser. test/browser.mjs opens each one as #name.
import { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Choice, Dialog, Input, Menu, Presso, Slider, Stack, Stepper, Switch, Table, Tooltip, toast, type DialogProps } from '@presso-ui/react';

const log: string[] = [];
Object.assign(window, { log });

const Late = lazy(() => new Promise<{ default: () => string }>((done) => setTimeout(() => done({ default: () => 'Late' }), 150)));

function Loading() {
  const [more, setMore] = useState(false);
  return <Dialog open onClose={() => log.push('close')} title="Filter" actions={<Button onClick={() => setMore(true)}>More</Button>}>{more && <Late />}</Dialog>;
}

function Refuse() {
  return <Dialog open onClose={() => log.push('ask')} title="Unsaved"><input aria-label="Note" defaultValue="hello" /></Dialog>;
}

function Nested() {
  const [open, setOpen] = useState(true);
  const yes = () => {
    setOpen(false);
    toast('Removed', { action: { label: 'Undo', onClick: () => log.push('undone') } });
  };
  return <Dialog open onClose={() => log.push('close')} title="Members"><Dialog open={open} onClose={() => {}} title="Remove Kim?" actions={<Button onClick={yes}>Yes</Button>} /></Dialog>;
}

function Vanishing() {
  const [open, setOpen] = useState(true);
  return <Dialog open={open} onClose={() => {}} title="Item"><Button onPointerDown={() => setTimeout(() => setOpen(false), 200)} onHold={() => log.push('hold')}>Hold to delete</Button></Dialog>;
}

/** A dialog over a page where everything can be pressed. */
function Over({ children, ...rest }: Pick<DialogProps, 'dismissible' | 'actions' | 'closeButton' | 'children'>) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button style={{ position: 'fixed', inset: 0 }} onClick={() => log.push('under')} onDoubleClick={() => log.push('twice')}>Under</button>
      <Dialog open={open} onClose={() => { log.push('close'); setOpen(false); }} title="Terms" {...rest}>{children}</Dialog>
    </>
  );
}
/** Keeps the page busy after the dialog went. */
function Slow() {
  const [open, setOpen] = useState(true);
  const Busy = () => {
    for (const end = performance.now() + 600; performance.now() < end;);
    return null;
  };
  return (
    <>
      <button style={{ position: 'fixed', inset: 0 }} onClick={() => log.push('under')}>Under</button>
      {!open && <Busy />}
      <Dialog open={open} onClose={() => setOpen(false)} title="Slow">One line</Dialog>
    </>
  );
}
/** Each step loads behind the dialog, which hides it for a moment. */
const steps = [0, 1, 2].map((n) => lazy(() => new Promise<{ default: () => string }>((done) => setTimeout(() => done({ default: () => `Step ${n}` }), 60))));
function Wizard() {
  const [n, setN] = useState(0);
  const Step = steps[n]!;
  return <Suspense fallback="Wait"><Dialog open onClose={() => {}} title="Steps" actions={<Button onClick={() => { log.push('next'); setN(n + 1); }}>Next</Button>}><Step /></Dialog></Suspense>;
}
function Changing({ sheet }: { sheet?: boolean }) {
  const [more, setMore] = useState(false);
  useEffect(() => { toast('Could not load the list', { duration: 0, action: { label: 'Undo', onClick: () => {} } }); setTimeout(() => setMore(true), 500); }, []);
  return <Dialog open sheet={sheet} onClose={() => {}} title="Late" actions={(sheet || more) && <Button>Add</Button>}>{more ? lines(18) : 'One line'}</Dialog>;
}
function Opener() {
  const [open, setOpen] = useState(false);
  return <><Button onClick={() => setOpen(true)}>Open</Button><Dialog open={open} onClose={() => setOpen(false)} title="Terms">One line</Dialog></>;
}
const heard = { onFocus: () => log.push('focus'), onBlur: () => log.push('blur') };
const add = () => { toast('Added to the list', { action: { label: 'Undo', onClick: () => log.push('undone') } }); };

const items = ['Rename', 'Duplicate', 'Archive', 'Export'].map((label) => ({ label, onSelect: () => log.push(label) }));
const rows = Array.from({ length: 12 }, (_, i) => i);
const plus = <svg className="ps-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>;

function Page({ height = 3000 }: { height?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header style={{ position: 'sticky', top: 0 }} id="header"><Button onClick={() => setOpen(true)}>Open</Button></header>
      <div style={{ height }} />
      <Dialog sheet open={open} onClose={() => setOpen(false)} title="Terms" actions={<Button tone="accent" onClick={() => setOpen(false)}>Agree</Button>}>
        {rows.concat(rows, rows).map((_, i) => <p key={i}>Clause {i}</p>)}
      </Dialog>
    </>
  );
}

function Rows() {
  return (
    <>
      <div id="scroller" style={{ height: 220, overflow: 'auto', marginTop: 80 }}>
        <Table><tbody>{rows.map((i) => <tr key={i}><td>Order {i}</td><td><Menu aria-label={`More ${i}`} icon={plus} items={items} /></td></tr>)}</tbody></Table>
      </div>
      <div style={{ height: 1500 }} />
    </>
  );
}

/** Rows and items that arrive while a menu is open. */
function Growing() {
  const [more, setMore] = useState(false);
  Object.assign(window, { grow: () => setMore(true) });
  return <>{more && <div style={{ height: 90 }} />}<Menu aria-label="More" icon={plus} items={more ? [...items, ...items] : items} /><div style={{ height: 2000 }} /></>;
}
const manyItems = Array.from({ length: 40 }, (_, i) => ({ label: `Item ${i}`, onSelect: () => log.push(`Item ${i}`) }));

const three = <><Button>Save as a draft</Button><Button>Discard the changes</Button><Button tone="accent">Publish it now</Button></>;
const lines = (n: number) => Array.from({ length: n }, (_, i) => <p key={i} style={{ margin: 0, height: 20 }}>Line {i}</p>);

/** The first values change while the form is open. Then a real reset button is pressed. */
function Resetting() {
  const [first, setFirst] = useState<string>();
  return (
    <form>
      <Choice label="Way" name="way" defaultValue={first} options={['a', 'b'].map((value) => ({ value, label: value.toUpperCase() }))} />
      <Button onClick={() => setFirst('b')}>Set</Button><Button type="reset">Reset</Button>
    </form>
  );
}
/** Leaving a field takes its error away and moves what is below. */
function Moving() {
  const [bad, setBad] = useState(true);
  return <form onSubmit={(e) => { e.preventDefault(); log.push('sent'); }}><Stack><Stepper label="Count" defaultValue={9} max={20} error={bad ? 'Too many' : undefined} onChange={(n) => setBad(n > 5)} /><Button type="submit">Send</Button></Stack></form>;
}

const screens = {
  resetting: <Resetting />, moving: <Moving />,
  bare: <Dialog open onClose={() => {}} title="Remove Kim?" actions={<Button>Remove</Button>} />,
  form: <Dialog open onClose={() => {}} title="Form" actions={three}>{rows.map((i) => <div key={i} style={{ paddingBottom: 14 }}><Input label={`Field ${i}`} /></div>)}</Dialog>,
  edge: <Dialog open onClose={() => {}} title="Edge" actions={<Button>Send</Button>}>{lines(20)}<Input aria-label="Low" />{lines(8)}</Dialog>,
  white: <Dialog open onClose={() => {}} title="White" style={{ background: 'rgb(255, 255, 255)', padding: '20px 4px 4px' }} actions={<Button>Close</Button>}>One line</Dialog>,
  both: <Dialog open onClose={() => {}} title="Outer"><Dialog open onClose={() => {}} title="Inner">{lines(60)}<a href="#x">End</a></Dialog></Dialog>,
  hoverrow: <><style>{'tr .act{visibility:hidden}tr:hover .act{visibility:visible}'}</style><div style={{ overflow: 'auto', height: 150 }}><Table><tbody>{rows.map((i) => <tr key={i}><td>Order {i}</td><td><span className="act"><Menu aria-label={`More ${i}`} icon={plus} items={items} /></span></td></tr>)}</tbody></Table></div></>,
  sticky: <><style>{'td:last-child{position:sticky;right:0;z-index:1;background:#eee}'}</style><Table><tbody>{rows.map((i) => <tr key={i}><td>Order {i}</td><td><Menu aria-label={`More ${i}`} icon={plus} items={items} /></td></tr>)}</tbody></Table></>,
  moved: <div style={{ transform: 'translate(60px, 40px)', width: 320, height: 90, overflow: 'hidden' }}><Menu aria-label="More" icon={plus} items={items} /></div>,
  growing: <Growing />,
  long: <><Menu aria-label="More" icon={plus} items={manyItems} /><div style={{ height: 2000 }} /></>,
  tipmenu: <div style={{ padding: '60px 4px' }}><Tooltip text="More actions"><Menu aria-label="More" icon={plus} items={items} /></Tooltip></div>,
  page: <Page />, short: <Page height={10} />, rows: <Rows />,
  dialogmenu: <Dialog open onClose={() => log.push('close')} title="Short"><Menu label="More" items={items} /></Dialog>,
  deep: <Dialog open onClose={() => {}} title="Notice" actions={<Button>Close</Button>}>{rows.concat(rows, rows).map((_, i) => <p key={i}>Line {i} {i > 20 && i % 5 === 4 && <a href="#x">Link {i}</a>}</p>)}</Dialog>,
  tips: <div style={{ padding: 4 }}><Tooltip text="A name for it"><Button aria-label="Top" icon={plus} /></Tooltip><div style={{ overflow: 'auto', height: 70, marginTop: 60 }}><Tooltip text="Another name"><Button aria-label="Inside" icon={plus} /></Tooltip></div></div>,
  holds: <div style={{ paddingBottom: 2000 }}>{rows.map((i) => <Button key={i} block onHold={() => log.push('hold')}>Hold to delete {i}</Button>)}</div>,
  terms: <Over>{lines(60)}</Over>,
  draft: <Over dismissible="escape" actions={<Button>Save</Button>}><Input label="Name" /></Over>,
  adding: <Over actions={<Button tone="accent" onClick={add}>Add</Button>}>{lines(60)}</Over>,
  switches: <Over actions={<Button onClick={() => log.push('save')}>Save</Button>} closeButton>{rows.concat(rows).map((_, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}><span>Row {i}</span><Switch aria-label={`Row ${i}`} onChange={() => log.push('switched')} /></div>)}</Over>,
  native: <Over><form method="dialog"><Button type="submit">OK</Button></form></Over>,
  slow: <Slow />, wizard: <Wizard />, grows: <Changing />, rises: <Changing sheet />, opener: <Opener />,
  asksfar: <Dialog open onClose={() => {}} title="Code" actions={<Button>Send</Button>}>{lines(50)}<Input label="Second" autoFocus /></Dialog>,
  asks: <Dialog open onClose={() => {}} title="Code"><Input label="First" /><Input label="Second" autoFocus /></Dialog>,
  hears: <Dialog open onClose={() => {}} title="Name"><Input label="First" {...heard} /></Dialog>,
  option: <Dialog open onClose={() => {}} title="Pick"><Choice aria-label="Pick" direction="stack" options={[{ value: 'a', label: 'A' }]} /></Dialog>,
  small: <Over actions={<Button tone="accent" onClick={add}>Add</Button>}>One line</Over>,
  loading: <Loading />, refuse: <Refuse />, nested: <Nested />, vanishing: <Vanishing />,
  slider: <div style={{ width: 300 }}><Slider aria-label="Time" defaultValue={50} format={(n) => `${n} minutes`} onChange={(n) => log.push(String(n))} /></div>,
};
createRoot(document.getElementById('root')!).render(<Presso><Suspense fallback="Loading">{screens[location.hash.slice(1) as keyof typeof screens]}</Suspense></Presso>);

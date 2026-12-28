// Screens that only misbehave in a real browser. test/browser.mjs opens each one as #name.
import { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Choice, Dialog, Input, Menu, Presso, Slider, Stack, Stepper, Table, Tooltip, toast } from '@presso-ui/react';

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
  loading: <Loading />, refuse: <Refuse />, nested: <Nested />, vanishing: <Vanishing />,
  slider: <div style={{ width: 300 }}><Slider aria-label="Time" defaultValue={50} format={(n) => `${n} minutes`} onChange={(n) => log.push(String(n))} /></div>,
};
createRoot(document.getElementById('root')!).render(<Presso><Suspense fallback="Loading">{screens[location.hash.slice(1) as keyof typeof screens]}</Suspense></Presso>);

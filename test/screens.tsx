// Screens that only misbehave in a real browser. test/browser.mjs opens each one as #name.
import { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Dialog, Menu, Presso, Slider, Table, Tooltip, toast } from '@presso-ui/react';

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

const screens = {
  page: <Page />, short: <Page height={10} />, rows: <Rows />,
  dialogmenu: <Dialog open onClose={() => log.push('close')} title="Short"><Menu label="More" items={items} /></Dialog>,
  deep: <Dialog open onClose={() => {}} title="Notice" actions={<Button>Close</Button>}>{rows.concat(rows, rows).map((_, i) => <p key={i}>Line {i}</p>)}<a href="#x">More</a></Dialog>,
  tips: <div style={{ padding: 4 }}><Tooltip text="A name for it"><Button aria-label="Top" icon={plus} /></Tooltip><div style={{ overflow: 'auto', height: 70, marginTop: 60 }}><Tooltip text="Another name"><Button aria-label="Inside" icon={plus} /></Tooltip></div></div>,
  holds: <div style={{ paddingBottom: 2000 }}>{rows.map((i) => <Button key={i} block onHold={() => log.push('hold')}>Hold to delete {i}</Button>)}</div>,
  loading: <Loading />, refuse: <Refuse />, nested: <Nested />, vanishing: <Vanishing />,
  slider: <div style={{ width: 300 }}><Slider aria-label="Time" defaultValue={50} format={(n) => `${n} minutes`} onChange={(n) => log.push(String(n))} /></div>,
};
createRoot(document.getElementById('root')!).render(<Presso><Suspense fallback="Loading">{screens[location.hash.slice(1) as keyof typeof screens]}</Suspense></Presso>);

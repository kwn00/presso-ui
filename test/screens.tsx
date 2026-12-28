// Screens that only misbehave in a real browser. test/browser.mjs opens each one as #name.
import { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Dialog, Presso, Slider, toast } from '@presso-ui/react';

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

const screens = {
  loading: <Loading />, refuse: <Refuse />, nested: <Nested />, vanishing: <Vanishing />,
  slider: <div style={{ width: 300 }}><Slider aria-label="Time" defaultValue={50} format={(n) => `${n} minutes`} onChange={(n) => log.push(String(n))} /></div>,
};
createRoot(document.getElementById('root')!).render(<Presso><Suspense fallback="Loading">{screens[location.hash.slice(1) as keyof typeof screens]}</Suspense></Presso>);

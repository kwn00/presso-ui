/** Fired on a `.ps-hold` button once it has been held long enough. */
export const HOLD_EVENT = 'ps-hold';
const PRESSABLE = '.ps-cap, .ps-btn, .ps-option, .ps-chip, .ps-day, .ps-switch, .ps-check, .cap';
const MIN_PRESS = 110;

export type PressSound = 'smooth' | 'bump' | 'click';

let audio: AudioContext | undefined;
let soundOn = false;

/** Turn press sounds on or off. They are off until you ask. */
export function setSound(on: boolean) {
  soundOn = on;
}

function burst(ctx: AudioContext, frequency: number, gain: number, ms: number, type: BiquadFilterType = 'bandpass') {
  const length = Math.floor((ctx.sampleRate * ms) / 1000);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  source.buffer = buffer;
  filter.type = type;
  filter.frequency.value = frequency * (0.95 + Math.random() * 0.1);
  filter.Q.value = 1.4;
  volume.gain.value = gain;
  source.connect(filter).connect(volume).connect(ctx.destination);
  source.start();
}

/** Play one press (or release) sound. Does nothing while sound is off. */
export function playPress(kind: PressSound = 'bump', release = false) {
  if (!soundOn || typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  void audio.resume();
  if (kind === 'smooth') burst(audio, release ? 900 : 420, release ? 0.3 : 1.4, release ? 22 : 60);
  else if (kind === 'bump') burst(audio, release ? 1300 : 700, release ? 0.35 : 1.2, release ? 22 : 46);
  else {
    burst(audio, 4200, release ? 0.4 : 0.8, 12, 'highpass');
    burst(audio, release ? 1600 : 950, 0.7, 34);
  }
}

const soundOf = (el: Element) => (el.closest('[data-ps-press]')?.getAttribute('data-ps-press') ?? 'bump') as PressSound;
const isActivation = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';
const isOff = (el: Element) => el.matches(':disabled, [aria-disabled="true"], [aria-busy="true"], :has(> input:disabled)');

let users = 0;
let stop: (() => void) | undefined;

/**
 * Start Presso's browser behaviour for the whole document. Safe to call many
 * times: it runs once, and stops when every caller has called its cleanup.
 */
export function startPresso(): () => void {
  if (typeof document === 'undefined') return () => {};
  if (users++ === 0) stop = listen(document);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--users === 0) {
      stop?.();
      stop = undefined;
    }
  };
}

/** The dialog on top, if a modal one is open. Everything outside it is inert. */
function openModal(): Element | undefined {
  try {
    return document.activeElement?.closest('dialog:modal') ?? [...document.querySelectorAll('dialog:modal')].at(-1);
  } catch {
    return undefined; // No support for :modal.
  }
}

const countModals = () => {
  try {
    return document.querySelectorAll('dialog:modal').length;
  } catch {
    return 0;
  }
};

/** The Presso root the reader is in. The outermost one, because an inner one may only restyle a part. */
function currentRoot(): Element {
  let own = document.activeElement?.closest('.ps');
  while (own?.parentElement?.closest('.ps')) own = own.parentElement.closest('.ps');
  const all = [...document.querySelectorAll('.ps')];
  return own ?? all.find((el) => el.getClientRects().length > 0) ?? all[0] ?? document.body;
}

/** How far a finger or a mouse may stray from a hold button before it counts as letting go. */
const STRAY = 10;

function listen(doc: Document) {
  const controller = new AbortController();
  const { signal } = controller;
  const view = doc.defaultView!;
  // In the capture phase, so that a wrapper that stops an event cannot leave a button stuck or a hold running.
  const on = <K extends keyof DocumentEventMap>(type: K, handler: (event: DocumentEventMap[K]) => void) =>
    doc.addEventListener(type, handler, { signal, capture: true, passive: type === 'touchstart' || type === 'pointermove' });

  // Press: keep a quick tap down long enough to be seen.
  const pressed = new Map<Element, number>();
  const down = (el: Element | null) => {
    if (!el || isOff(el) || pressed.has(el)) return;
    pressed.set(el, performance.now());
    el.setAttribute('data-ps-pressed', '');
    playPress(soundOf(el));
  };
  const release = () => {
    for (const [el, since] of pressed) {
      pressed.delete(el);
      setTimeout(() => {
        if (pressed.has(el)) return;
        el.removeAttribute('data-ps-pressed');
        playPress(soundOf(el), true);
      }, Math.max(0, MIN_PRESS - (performance.now() - since)));
    }
  };

  // Hold
  let held: { el: HTMLElement; frame: number; byKey: boolean } | undefined;
  let lastInput = -Infinity;
  let virtual = false;
  // After a hold by key, that key is still down. It must not go on to press whatever gets focus next.
  let keyStillDown = false;
  const letGo = () => {
    if (!held) return;
    cancelAnimationFrame(held.frame);
    held.el.style.removeProperty('--ps-held');
    held.el.removeAttribute('data-ps-hot');
    held = undefined;
  };
  const complete = (el: HTMLElement) => {
    keyStillDown = held?.byKey ?? false;
    letGo();
    el.dispatchEvent(new CustomEvent(HOLD_EVENT, { bubbles: true }));
  };
  const hold = (el: HTMLElement | null, byKey: boolean) => {
    if (!el || held || isOff(el)) return;
    const time = Number(el.dataset.psHoldTime) || 800;
    const start = performance.now();
    const modals = countModals();
    const step = () => {
      if (!held) return;
      // The button may have been turned off, hidden, taken away or covered since the hold began.
      if (!el.isConnected || isOff(el) || el.checkVisibility?.() === false || countModals() > modals) return letGo();
      const amount = Math.min(1, (performance.now() - start) / time);
      el.style.setProperty('--ps-held', String(amount));
      el.toggleAttribute('data-ps-hot', amount > 0.45);
      if (amount === 1) complete(el);
      else held.frame = requestAnimationFrame(step);
    };
    held = { el, byKey, frame: requestAnimationFrame(step) };
  };
  // Screen readers, voice control and switches click without holding. They confirm with a second click.
  let armed: { el: HTMLElement; timer: ReturnType<typeof setTimeout> } | undefined;
  let announcer: HTMLElement | undefined;
  const disarm = () => {
    if (!armed) return;
    clearTimeout(armed.timer);
    armed = undefined;
    announcer?.remove();
    announcer = undefined;
  };
  const virtualClick = (el: HTMLElement) => {
    if (armed?.el === el) {
      disarm();
      complete(el);
      return;
    }
    disarm();
    announcer = doc.createElement('div');
    announcer.className = 'ps-sr';
    announcer.setAttribute('role', 'status');
    (openModal() ?? doc.body).append(announcer);
    const text = el.dataset.psConfirm ?? (doc.documentElement.lang.startsWith('ko') ? '한 번 더 누르면 실행돼요' : 'Press again to confirm');
    const node = announcer;
    setTimeout(() => (node.textContent = text), 50);
    armed = { el, timer: setTimeout(disarm, 6000) };
  };

  const target = (event: Event) => (event.target instanceof Element ? event.target : null);
  // Tooltips: CSS shows and hides them. This moves them to the top layer, on the side that has room.
  let tip: { box: Element; el: HTMLElement } | undefined;
  const lowerTip = () => {
    if (!tip) return;
    // Back to where the stylesheet puts it.
    tip.el.removeAttribute('popover');
    tip.el.style.left = tip.el.style.top = '';
    tip = undefined;
  };
  const placeTip = () => {
    if (!tip) return;
    const { box, el } = tip;
    const around = box.getBoundingClientRect();
    const align = box.getAttribute('data-align');
    const left = align === 'start' ? around.left : align === 'end' ? around.right - el.offsetWidth : around.left + (around.width - el.offsetWidth) / 2;
    const top = around.top - el.offsetHeight - 8;
    el.style.left = `${Math.max(8, Math.min(left, doc.documentElement.clientWidth - el.offsetWidth - 8))}px`;
    el.style.top = `${top >= 8 ? top : around.bottom + 8}px`;
  };
  const raiseTip = (box: Element | null | undefined) => {
    const el = box?.querySelector<HTMLElement>(':scope > [role="tooltip"]');
    if (!box || !el || tip?.el === el || box.hasAttribute('data-dismissed') || typeof el.showPopover !== 'function') return;
    lowerTip();
    el.popover = 'manual';
    el.showPopover();
    tip = { box, el };
    placeTip();
  };
  on('pointerover', (event) => {
    if (event.pointerType === 'mouse') raiseTip(target(event)?.closest('.ps-tip'));
  });
  on('focusin', (event) => {
    if (target(event)?.matches(':focus-visible')) raiseTip(target(event)?.closest('.ps-tip'));
  });
  on('scroll', placeTip);
  on('pointerdown', (event) => {
    // Assistive technology sends a whole mouse press at once and with no pressure. A real mouse reports 0.5.
    virtual = event.pointerType === 'mouse' && event.pressure === 0;
    if (virtual) {
      lastInput = -Infinity;
      return;
    }
    lastInput = performance.now();
    if (event.button !== 0) return;
    down(target(event)?.closest(PRESSABLE) ?? null);
    hold(target(event)?.closest<HTMLElement>('.ps-hold') ?? null, false);
  });
  // By position, not by leaving: a cap moves down as it is pressed, and touch never leaves what it started on.
  on('pointermove', (event) => {
    if (!held || held.byKey) return;
    const box = held.el.getBoundingClientRect();
    if (event.clientX < box.left - STRAY || event.clientX > box.right + STRAY || event.clientY < box.top - STRAY || event.clientY > box.bottom + STRAY) letGo();
  });
  on('keydown', (event) => {
    virtual = false;
    if (keyStillDown && event.repeat && isActivation(event)) {
      event.preventDefault();
      return;
    }
    lastInput = performance.now();
    if (event.key === 'Escape') {
      tip?.box.setAttribute('data-dismissed', '');
      target(event)?.closest('.ps-tip')?.setAttribute('data-dismissed', '');
      lowerTip();
    }
    if (!isActivation(event) || event.repeat) return;
    down(target(event)?.closest(PRESSABLE) ?? null);
    hold(target(event)?.closest<HTMLElement>('.ps-hold') ?? null, true);
  });
  const end = () => {
    if (!virtual) lastInput = performance.now();
    release();
    letGo();
  };
  const keyUp = () => {
    keyStillDown = false;
    end();
  };
  on('pointerup', end);
  on('pointercancel', end);
  on('keyup', keyUp);
  view.addEventListener('blur', keyUp, { signal });
  on('touchstart', () => {});
  on('pointerout', (event) => {
    const box = target(event)?.closest('.ps-tip');
    if (!box || (event.relatedTarget instanceof Node && box.contains(event.relatedTarget))) return;
    box.removeAttribute('data-dismissed');
    if (tip?.box === box && !box.querySelector(':focus-visible')) lowerTip();
  });
  on('focusout', (event) => {
    if (held?.byKey && event.target === held.el) letGo();
    const box = target(event)?.closest('.ps-tip');
    box?.removeAttribute('data-dismissed');
    if (tip && tip.box === box && !box.matches(':hover')) lowerTip();
  });
  on('contextmenu', (event) => {
    if (target(event)?.closest('.ps-hold')) event.preventDefault();
  });
  on('click', (event) => {
    const el = target(event)?.closest<HTMLElement>('.ps-hold');
    if (el) {
      // A plain click never triggers a hold button, nor submits its form.
      event.preventDefault();
      if (!isOff(el) && performance.now() - lastInput > 700) virtualClick(el);
      return;
    }
    const step = target(event)?.closest<HTMLElement>('[data-ps-step]');
    const input = step?.closest('.ps-stepper')?.querySelector('input');
    if (!step || !input) return;
    event.preventDefault(); // A button without a type would submit the form.
    if (isOff(step) || input.disabled || input.readOnly) return;
    const before = input.value;
    try {
      if (Number(step.dataset.psStep) > 0) input.stepUp();
      else input.stepDown();
    } catch {
      return; // step="any" has no next value.
    }
    if (input.value === before) return;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // Sliders written in HTML. React draws its own.
  const syncAll = (within: ParentNode) => within.querySelectorAll<HTMLElement>('.ps-slider:not([data-ps-controlled]):has(> input)').forEach((slider) => syncSlider(slider));
  on('input', (event) => {
    const slider = target(event)?.closest<HTMLElement>('.ps-slider:not([data-ps-controlled])');
    if (slider && event.target instanceof HTMLInputElement) syncSlider(slider, event.target);
  });
  on('reset', (event) => {
    const form = target(event);
    if (form) setTimeout(() => syncAll(form));
  });
  view.addEventListener('pageshow', () => syncAll(doc), { signal });
  syncAll(doc);

  return () => {
    end();
    disarm();
    lowerTip();
    controller.abort();
  };
}

/** Put a slider's value on its thumb. Runs by itself on input; call it after setting `value` in code. */
export function syncSlider(slider: HTMLElement, input = slider.querySelector('input')!) {
  slider.style.setProperty('--ps-value', input.value);
  slider.style.setProperty('--ps-min', input.min || '0');
  slider.style.setProperty('--ps-max', input.max || '100');
  const output = slider.querySelector('output');
  if (!output) return;
  output.textContent = input.value;
  slider.style.setProperty('--ps-thumb', `${output.offsetWidth}px`);
}

/** How near a list may come to the edge of the window. */
const EDGE = 12;

/**
 * Show a list beside the element that opened it, in the top layer, so that no scrolling area can cut it off.
 * It follows as things scroll. `gone` runs once the element itself is out of sight. Returns a function that stops it.
 */
export function showBeside(list: HTMLElement, opener: Element, gone: () => void): () => void {
  if (typeof list.showPopover === 'function') {
    list.popover = 'manual';
    list.showPopover();
  }
  const place = () => {
    const around = opener.getBoundingClientRect();
    const [width, height] = [document.documentElement.clientWidth, window.innerHeight];
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    list.style.minWidth = `${Math.max(around.width, 180)}px`;
    list.style.maxHeight = '';
    const [below, above] = [height - around.bottom - gap - EDGE, around.top - gap - EDGE];
    const up = list.offsetHeight > below && above > below;
    const room = Math.max(up ? above : below, 96);
    // Only a list that is too long may clip, or it would cut off its own focus ring.
    const tooLong = list.offsetHeight > room;
    list.style.maxHeight = tooLong ? `${room}px` : '';
    list.style.overflow = tooLong ? 'auto' : 'visible';
    const left = around.left + list.offsetWidth + EDGE > width && around.right > list.offsetWidth ? around.right - list.offsetWidth : around.left;
    list.style.left = `${Math.max(EDGE, Math.min(left, width - list.offsetWidth - EDGE))}px`;
    list.style.top = `${up ? around.top - gap - list.offsetHeight : around.bottom + gap}px`;
  };
  place();
  const onScroll = (event: Event) => {
    if (!(event.target instanceof Node && list.contains(event.target))) place();
  };
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', place);
  const seen = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver((entries) => {
    if (!entries.at(-1)!.isIntersecting) gone();
  });
  seen?.observe(opener);
  return () => {
    document.removeEventListener('scroll', onScroll, { capture: true });
    window.removeEventListener('resize', place);
    seen?.disconnect();
    list.removeAttribute('popover'); // Hides it too.
  };
}

let still = 0;
let release: (() => void) | undefined;

/** Stop the page from scrolling, as behind a dialog. Counted, so that dialogs can overlap. Returns a function that ends it. */
export function holdPage(): () => void {
  if (still++ === 0) {
    const root = document.documentElement;
    // `overflow` on <body> scrolls the window unless <html> has its own. Stopping the wrong one would move sticky headers.
    const scroller = getComputedStyle(root).overflow === 'visible' ? document.body : root;
    // Without this, a scrollbar that takes room would leave, and the page would jump sideways.
    root.toggleAttribute('data-ps-gutter', window.innerWidth > root.clientWidth);
    scroller.setAttribute('data-ps-still', '');
    release = () => {
      root.removeAttribute('data-ps-gutter');
      scroller.removeAttribute('data-ps-still');
    };
  }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--still === 0) release?.();
  };
}

export interface ToastOptions {
  /** Milliseconds on screen. `0` keeps it until you close it. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

let clear: (() => void) | undefined;

/** Show one message at the bottom of the screen. A new toast replaces the last. */
export function toast(message: string, { duration = 4000, action }: ToastOptions = {}): () => void {
  clear?.();
  const el = document.createElement('div');
  el.className = 'ps-toast';
  el.setAttribute('role', 'status');
  el.append(Object.assign(document.createElement('span'), { textContent: message }));

  let timer: ReturnType<typeof setTimeout> | undefined;
  let back: Element | null = null;
  const close = () => {
    clearTimeout(timer);
    moved?.disconnect();
    if (el.contains(document.activeElement) && back instanceof HTMLElement) back.focus();
    el.remove();
    if (clear === close) clear = undefined;
  };
  // Time stands still while someone is reading or about to press the button.
  const busy = new Set<'pointer' | 'focus'>();
  const wait = () => {
    clearTimeout(timer);
    if (!busy.size && duration > 0 && Number.isFinite(duration)) timer = setTimeout(close, duration);
  };
  const mark = (by: 'pointer' | 'focus', on: boolean) => {
    if (on) busy.add(by);
    else busy.delete(by);
    wait();
  };
  el.addEventListener('pointerenter', () => mark('pointer', true));
  el.addEventListener('pointerleave', () => mark('pointer', false));
  el.addEventListener('focusin', (event) => {
    mark('focus', true);
    if (event.relatedTarget instanceof Element && !el.contains(event.relatedTarget)) back = event.relatedTarget;
  });
  el.addEventListener('focusout', () => mark('focus', false));

  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ps-btn ps-low';
    button.textContent = action.label;
    button.onclick = () => {
      action.onClick();
      close();
    };
    el.append(button);
  }

  // The top layer keeps it above everything. Inside a Presso root it takes that theme.
  const show = (host: Element) => {
    host.append(el);
    if (typeof el.showPopover !== 'function') return;
    el.popover = 'manual';
    el.showPopover();
  };
  // A modal dialog makes everything else inert, so the toast has to live inside it, and move out when it goes.
  let modal = openModal() as HTMLDialogElement | undefined;
  let moved: MutationObserver | undefined;
  if (modal) {
    moved = new MutationObserver(() => {
      if (modal?.isConnected && modal.open) return;
      // There may be another dialog underneath the one that went.
      modal = openModal() as HTMLDialogElement | undefined;
      if (!modal) moved?.disconnect();
      el.style.animation = 'none';
      show(modal ?? currentRoot());
    });
    moved.observe(document, { childList: true, subtree: true, attributeFilter: ['open'] });
  }
  show(modal ?? currentRoot());
  wait();
  clear = close;
  return close;
}

/** Where `blendScript`, `saveBlend` and `readBlend` keep the reader's choice. */
export const BLEND_KEY = 'presso-blend';

const BLEND_PARTS = ['theme', 'press', 'height', 'density'] as const;
type BlendParts = Partial<Record<(typeof BLEND_PARTS)[number], string>>;

/** Only the known parts, and only words. Storage can hold anything. */
function cleanBlend(value: unknown): BlendParts {
  const parts: BlendParts = {};
  for (const key of BLEND_PARTS) {
    const word = (value as BlendParts | null)?.[key];
    if (typeof word === 'string' && /^[a-z]+$/.test(word)) parts[key] = word;
  }
  return parts;
}

/** Put a blend on an element, usually `<html>`. Parts you leave out are not touched. */
export function applyBlend(blend: BlendParts, target: HTMLElement = document.documentElement) {
  for (const [key, value] of Object.entries(cleanBlend(blend))) target.setAttribute(`data-ps-${key}`, value);
}

/** Apply a blend to `<html>` and remember it for the next visit. Parts saved earlier are kept. */
export function saveBlend(blend: BlendParts) {
  applyBlend(blend);
  try {
    localStorage.setItem(BLEND_KEY, JSON.stringify({ ...readBlend(), ...cleanBlend(blend) }));
  } catch {
    // Private windows may refuse storage. The blend still applies to this page.
  }
}

/** The remembered blend, if there is one. */
export function readBlend(): BlendParts | undefined {
  try {
    const parts = cleanBlend(JSON.parse(localStorage.getItem(BLEND_KEY) ?? 'null'));
    return Object.keys(parts).length ? parts : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Code for an inline `<script>` in `<head>`. It applies the remembered blend before the first
 * paint, so a server-rendered page never flashes the wrong theme.
 */
export const blendScript = `try{let b=JSON.parse(localStorage.getItem('${BLEND_KEY}'));for(let k of['theme','press','height','density'])if(b&&typeof b[k]=='string'&&/^[a-z]+$/.test(b[k]))document.documentElement.setAttribute('data-ps-'+k,b[k])}catch(e){}`;

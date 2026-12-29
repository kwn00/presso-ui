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

/** The longest pause within a double press, and how far apart its two halves may land. A mouse stays where it is. */
const PAUSE = 500;
const near = (event: MouseEvent) => ((event as PointerEvent).pointerType === 'mouse' ? 10 : 40);
/** What lies over the page and may go when it is pressed. */
const LAYER = '.ps-dialog, .ps-menu-list, .ps-toast';
/** The last press on one of them. Kept here, because the page that comes next may bring a Presso root of its own. */
let last: { layer: Element; x: number; y: number; at: number } | undefined;
const isGone = (layer: Element) => !layer.isConnected || (layer.localName === 'dialog' && !(layer as HTMLDialogElement).open);

/** How far a finger or a mouse may stray from a hold button before it counts as letting go. */
const STRAY = 10;

function listen(doc: Document) {
  const controller = new AbortController();
  const { signal } = controller;
  const view = doc.defaultView!;
  // In the capture phase, so that a wrapper that stops an event cannot leave a button stuck or a hold running.
  const on = <K extends keyof DocumentEventMap>(type: K, handler: (event: DocumentEventMap[K]) => void) =>
    doc.addEventListener(type, handler, { signal, capture: true, passive: type === 'touchstart' || type === 'pointermove' });

  // People press twice. If the first press closed a dialog, the second would land on whatever was underneath.
  // Only one that follows at once in the same place is dropped, so nobody has to wait. By the clock of the
  // events, because a busy page hears of them late.
  let dropping = false;
  let from: Element | null | undefined;
  const guard = (event: MouseEvent) => {
    if (event.type === 'pointerdown') {
      dropping = last !== undefined && event.isTrusted && event.button === 0 && event.timeStamp - last.at <= PAUSE
        && Math.hypot(event.clientX - last.x, event.clientY - last.y) <= near(event) && isGone(last.layer);
      from = target(event)?.closest(LAYER);
    }
    // What belongs to a dropped press goes with it. So does the end of a press whose layer went while the finger was down.
    const orphan = event.type === 'click' && from && isGone(from) && !(event.target instanceof Node && from.contains(event.target));
    // A click without a count comes from a key or a screen reader.
    if (!(dropping || orphan) || !event.isTrusted || (event.type === 'click' && event.detail === 0)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  for (const type of ['pointerdown', 'mousedown', 'click', 'dblclick'] as const) view.addEventListener(type, guard, { signal, capture: true });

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
  let tip: { box: Element; el: HTMLElement; stop: () => void } | undefined;
  const lowerTip = () => {
    if (!tip) return;
    tip.stop();
    // Back to where the stylesheet puts it.
    tip.el.removeAttribute('popover');
    tip.el.style.left = tip.el.style.top = '';
    tip = undefined;
  };
  const raiseTip = (box: Element | null | undefined) => {
    const el = box?.querySelector<HTMLElement>(':scope > [role="tooltip"]');
    if (!box || !el || tip?.el === el || box.hasAttribute('data-dismissed') || typeof el.showPopover !== 'function') return;
    lowerTip();
    // An open menu says more than the name of its button, and needs the room.
    if (box.querySelector('[aria-expanded="true"]')) return;
    el.popover = 'manual';
    el.showPopover();
    tip = { box, el, stop: follow(el, box, () => {
      const [around, own, screen] = [box.getBoundingClientRect(), el.getBoundingClientRect(), windowSize()];
      const align = box.getAttribute('data-align');
      const left = align === 'start' ? around.left : align === 'end' ? around.right - own.width : around.left + (around.width - own.width) / 2;
      const top = around.top - own.height - 8;
      moveTo(el, Math.max(8, Math.min(left, screen.width - own.width - 8)), top >= 8 ? top : around.bottom + 8);
    }, lowerTip) };
  };
  on('pointerover', (event) => {
    if (event.pointerType === 'mouse') raiseTip(target(event)?.closest('.ps-tip'));
  });
  on('focusin', (event) => {
    if (target(event)?.matches(':focus-visible')) raiseTip(target(event)?.closest('.ps-tip'));
  });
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
  on('pointerup', (event) => {
    // Tests press everything at 0, 0 and without a pause. Those are no double presses.
    if (event.isTrusted && event.button === 0 && !dropping) {
      const layer = target(event)?.closest(LAYER);
      last = layer ? { layer, x: event.clientX, y: event.clientY, at: event.timeStamp } : undefined;
    }
    end();
  });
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

/** The part of the window that a scrollbar leaves free. */
const windowSize = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight });

/** Pixels on screen for each of the element's own. Not 1 under CSS `zoom`. */
const scaleOf = (el: HTMLElement) => el.getBoundingClientRect().width / el.offsetWidth || 1;

/** Put a fixed element at a point of the window, whatever zoom or transform it sits in. */
function moveTo(el: HTMLElement, x: number, y: number) {
  const scale = scaleOf(el);
  const put = (left: number, top: number) => {
    el.style.left = `${left / scale}px`;
    el.style.top = `${top / scale}px`;
  };
  put(x, y);
  // A transformed ancestor has an origin of its own. Make up for the difference.
  const real = el.getBoundingClientRect();
  if (Math.abs(real.left - x) > 0.5 || Math.abs(real.top - y) > 0.5) put(2 * x - real.left, 2 * y - real.top);
}

/** Runs `place` now and whenever the opener or the element moves or changes size, and `gone` once the opener is out of sight. */
function follow(el: HTMLElement, opener: Element, place: () => void, gone: () => void): () => void {
  const state = () => {
    const { left, top, width, height } = opener.getBoundingClientRect();
    return [left, top, width, height, el.offsetWidth, el.scrollHeight, window.innerWidth, window.innerHeight].join();
  };
  place();
  let last = state();
  // Scrolling, new rows, late images: there is no one event for all that can move a button.
  let frame = requestAnimationFrame(function check() {
    if (state() !== last) {
      place();
      last = state();
    }
    frame = requestAnimationFrame(check);
  });
  let met = false;
  const sight = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver((entries) => {
    if (entries.at(-1)!.isIntersecting) met = true;
    else if (met) gone();
  });
  sight?.observe(opener);
  return () => {
    cancelAnimationFrame(frame);
    sight?.disconnect();
  };
}

/** How near a list may come to the edge of the window. */
const EDGE = 12;

/** Whether something cuts the element off or lies over it. */
function isCovered(el: HTMLElement) {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  const [x, y] = [(left + right) / 2, (top + bottom) / 2];
  return [[x, top + 6], [x, bottom - 6], [left + 6, y], [right - 6, y], [left + 24, bottom - 10], [right - 24, bottom - 10]]
    .some(([px, py]) => !el.contains(document.elementFromPoint(px!, py!)));
}

/**
 * Show a list beside the element that opened it, and keep it there. `gone` runs once that element is out of sight.
 * A fixed list gets out of scrolling areas by itself. Only when something still hides it does it go to the top layer,
 * because from there browsers no longer count the pointer as being over the row it belongs to. Returns a function that ends it.
 */
export function showBeside(list: HTMLElement, opener: Element, gone: () => void): () => void {
  opener.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  const place = () => {
    const [around, screen, scale] = [opener.getBoundingClientRect(), windowSize(), scaleOf(list)];
    const gap = (parseFloat(getComputedStyle(list).rowGap) || 0) * scale;
    list.style.minWidth = `${Math.max(around.width / scale, 180)}px`;
    const height = (list.scrollHeight + list.offsetHeight - list.clientHeight) * scale;
    const [below, above] = [screen.height - around.bottom - gap - EDGE, around.top - gap - EDGE];
    const up = height > below && above > below;
    const room = Math.max(up ? above : below, 96);
    // Only a list that is too long may clip, or it would cut off its own focus ring.
    const tooLong = height > room;
    list.style.maxHeight = tooLong ? `${room / scale}px` : '';
    list.style.overflow = tooLong ? 'auto' : '';
    const width = list.offsetWidth * scale;
    const left = around.left + width + EDGE > screen.width && around.right > width ? around.right - width : around.left;
    moveTo(list, Math.max(EDGE, Math.min(left, screen.width - width - EDGE)), up ? around.top - gap - Math.min(height, room) : around.bottom + gap);
  };
  const stop = follow(list, opener, place, gone);
  if (typeof list.showPopover === 'function' && isCovered(list)) {
    list.popover = 'manual';
    list.showPopover();
    place();
  }
  return () => {
    stop();
    list.removeAttribute('popover'); // Hides it too.
  };
}

let still = 0;
let release: (() => void) | undefined;

/** Stop the page from scrolling, as behind a dialog. Counted, so that dialogs can overlap. Returns a function that ends it. */
export function holdPage(): () => void {
  if (still++ === 0) {
    const root = document.documentElement;
    // `overflow` on <body> scrolls the window, unless <html> has its own or either is contained.
    // Stopping the wrong one would move sticky headers.
    const own = [root, document.body].some((el) => {
      const style = getComputedStyle(el);
      return !['none', ''].includes(style.contain ?? '') || !['normal', ''].includes(style.containerType ?? '');
    });
    const scroller = own || getComputedStyle(root).overflow !== 'visible' ? root : document.body;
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
  // It goes in empty and gets its words a moment later. Some screen readers only read what changes inside a status.
  el.style.cssText = 'opacity:0;animation:none';
  const words: Node[] = [Object.assign(document.createElement('span'), { textContent: message })];

  const fill = setTimeout(() => {
    el.append(...words);
    el.style.cssText = '';
    wait();
  }, 50);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let back: Element | null = null;
  const close = () => {
    clearTimeout(fill);
    clearTimeout(timer);
    moved?.disconnect();
    cancelAnimationFrame(watching);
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
    words.push(button);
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
  // The buttons of a dialog often end where a toast shows. It goes above them, if it would cover them.
  let watching = 0;
  const barOf = () => modal?.querySelector(':scope > .ps-dialog-actions')?.getBoundingClientRect();
  const lift = () => {
    el.style.bottom = '';
    const bar = barOf();
    if (!bar) return;
    const [{ height }, { left, right }, scale] = [windowSize(), el.getBoundingClientRect(), scaleOf(el)];
    // Where it will rest. It may still be on its way in.
    const tall = el.offsetHeight * scale;
    const bottom = height - parseFloat(getComputedStyle(el).bottom) * scale;
    if (bottom - tall >= bar.bottom || bottom <= bar.top || left >= bar.right || right <= bar.left) return;
    // A very low window may have no room above them.
    const above = height - bar.top + 8;
    if (above + tall <= height) el.style.bottom = `${above / scale}px`;
  };
  if (modal) {
    // A sheet still rises, text comes late, buttons appear: there is no one event for all that can move them.
    let last = '';
    watching = requestAnimationFrame(function look() {
      const bar = barOf();
      const now = [bar?.left, bar?.top, bar?.width, bar?.height, el.offsetWidth, el.offsetHeight, window.innerWidth, window.innerHeight].join();
      if (now !== last) lift();
      last = now;
      watching = requestAnimationFrame(look);
    });
    moved = new MutationObserver(() => {
      if (modal?.isConnected && modal.open) return;
      // There may be another dialog underneath the one that went.
      modal = openModal() as HTMLDialogElement | undefined;
      if (!modal) {
        moved?.disconnect();
        cancelAnimationFrame(watching);
        el.style.bottom = '';
      }
      el.style.animation = 'none';
      show(modal ?? currentRoot());
    });
    moved.observe(document, { childList: true, subtree: true, attributeFilter: ['open'] });
  }
  show(modal ?? currentRoot());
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

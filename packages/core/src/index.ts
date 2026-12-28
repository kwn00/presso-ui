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

function listen(doc: Document) {
  const controller = new AbortController();
  const { signal } = controller;
  const view = doc.defaultView!;
  const on = <K extends keyof DocumentEventMap>(type: K, handler: (event: DocumentEventMap[K]) => void, capture = false) =>
    doc.addEventListener(type, handler, { signal, capture, passive: type === 'touchstart' });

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
  let held: { el: HTMLElement; frame: number } | undefined;
  let lastInput = -Infinity;
  const letGo = () => {
    if (!held) return;
    cancelAnimationFrame(held.frame);
    held.el.style.removeProperty('--ps-held');
    held.el.removeAttribute('data-ps-hot');
    held = undefined;
  };
  const complete = (el: HTMLElement) => {
    letGo();
    el.dispatchEvent(new CustomEvent(HOLD_EVENT, { bubbles: true }));
  };
  const hold = (el: HTMLElement | null) => {
    if (!el || held || isOff(el)) return;
    const time = Number(el.dataset.psHoldTime) || 800;
    const start = performance.now();
    const step = () => {
      if (!held) return;
      const amount = Math.min(1, (performance.now() - start) / time);
      el.style.setProperty('--ps-held', String(amount));
      el.toggleAttribute('data-ps-hot', amount > 0.45);
      if (amount === 1) complete(el);
      else held.frame = requestAnimationFrame(step);
    };
    held = { el, frame: requestAnimationFrame(step) };
  };
  // Screen readers and voice control click without holding. They confirm with a second click.
  let armed: { el: HTMLElement; timer: ReturnType<typeof setTimeout> } | undefined;
  const disarm = () => {
    if (!armed) return;
    clearTimeout(armed.timer);
    armed = undefined;
    announcer?.remove();
    announcer = undefined;
  };
  let announcer: HTMLElement | undefined;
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
    doc.body.append(announcer);
    const text = el.dataset.psConfirm ?? (doc.documentElement.lang.startsWith('ko') ? '한 번 더 누르면 실행돼요' : 'Press again to confirm');
    const node = announcer;
    setTimeout(() => (node.textContent = text), 50);
    armed = { el, timer: setTimeout(disarm, 6000) };
  };

  const target = (event: Event) => (event.target instanceof Element ? event.target : null);
  on('pointerdown', (event) => {
    lastInput = performance.now();
    if (event.button !== 0) return;
    down(target(event)?.closest(PRESSABLE) ?? null);
    hold(target(event)?.closest<HTMLElement>('.ps-hold') ?? null);
  });
  on('keydown', (event) => {
    lastInput = performance.now();
    if (event.key === 'Escape') target(event)?.closest('.ps-tip')?.setAttribute('data-dismissed', '');
    if (!isActivation(event) || event.repeat) return;
    down(target(event)?.closest(PRESSABLE) ?? null);
    hold(target(event)?.closest<HTMLElement>('.ps-hold') ?? null);
  });
  const end = () => {
    lastInput = performance.now();
    release();
    letGo();
  };
  on('pointerup', end);
  on('pointercancel', end);
  on('keyup', end);
  view.addEventListener('blur', end, { signal });
  on('touchstart', () => {});
  on('pointerout', (event) => {
    const el = target(event)?.closest('.ps-hold');
    if (held && el === held.el && !(event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) letGo();
    const tip = target(event)?.closest('.ps-tip');
    if (tip && !(event.relatedTarget instanceof Node && tip.contains(event.relatedTarget))) tip.removeAttribute('data-dismissed');
  });
  on('focusout', (event) => target(event)?.closest('.ps-tip')?.removeAttribute('data-dismissed'));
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
    if (step && input) {
      if (Number(step.dataset.psStep) > 0) input.stepUp();
      else input.stepDown();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, true);
  on('input', (event) => {
    const input = target(event);
    const slider = input?.closest<HTMLElement>('.ps-slider');
    if (slider && input instanceof HTMLInputElement && !slider.hasAttribute('data-ps-controlled')) syncSlider(slider, input);
  });

  return () => {
    end();
    disarm();
    controller.abort();
  };
}

/** Put a slider's value on its thumb. Runs by itself on input; call it after setting `value` in code. */
export function syncSlider(slider: HTMLElement, input = slider.querySelector('input')!) {
  slider.style.setProperty('--ps-value', input.value);
  slider.style.setProperty('--ps-min', input.min || '0');
  slider.style.setProperty('--ps-max', input.max || '100');
  const output = slider.querySelector('output');
  if (output) output.textContent = input.value;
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
  const close = () => {
    clearTimeout(timer);
    el.remove();
    if (clear === close) clear = undefined;
  };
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
  // Inside a Presso root, so that it takes that theme. The top layer keeps it above an open dialog.
  (document.querySelector('.ps') ?? document.body).append(el);
  if (typeof el.showPopover === 'function') {
    el.popover = 'manual';
    el.showPopover();
  }
  if (duration > 0) timer = setTimeout(close, duration);
  clear = close;
  return close;
}

/** Where `blendScript`, `saveBlend` and `readBlend` keep the reader's choice. */
export const BLEND_KEY = 'presso-blend';

type BlendParts = Partial<Record<'theme' | 'press' | 'height' | 'density', string>>;

/** Put a blend on an element, usually `<html>`. Parts you leave out are not touched. */
export function applyBlend(blend: BlendParts, target: HTMLElement = document.documentElement) {
  for (const [key, value] of Object.entries(blend)) if (value) target.setAttribute(`data-ps-${key}`, value);
}

/** Apply a blend to `<html>` and remember it for the next visit. */
export function saveBlend(blend: BlendParts) {
  applyBlend(blend);
  try {
    localStorage.setItem(BLEND_KEY, JSON.stringify(blend));
  } catch {
    // Private windows may refuse storage. The blend still applies to this page.
  }
}

/** The remembered blend, if there is one. */
export function readBlend(): BlendParts | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(BLEND_KEY) ?? 'null');
    return value && typeof value === 'object' ? (value as BlendParts) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Code for an inline `<script>` in `<head>`. It applies the remembered blend before the first
 * paint, so a server-rendered page never flashes the wrong theme.
 */
export const blendScript = `try{var b=JSON.parse(localStorage.getItem('${BLEND_KEY}'));for(var k of['theme','press','height','density'])if(b&&typeof b[k]=='string'&&/^[a-z]+$/.test(b[k]))document.documentElement.setAttribute('data-ps-'+k,b[k])}catch(e){}`;

import {
  cloneElement, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, version,
  type ButtonHTMLAttributes, type ComponentPropsWithoutRef, type CSSProperties, type ForwardedRef, type HTMLAttributes, type InputHTMLAttributes, type KeyboardEvent, type MutableRefObject,
  type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode, type Ref, type SelectHTMLAttributes, type SyntheticEvent, type TextareaHTMLAttributes,
} from 'react';
import { HOLD_EVENT, holdPage, setSound, showBeside, startPresso } from '@presso-ui/core';
import { themeToVars, type Blend, type ThemeColors } from '@presso-ui/tokens';
import { words, type Locale } from './words';
import { IconAlert, IconCheck, IconChevron, IconClose, IconDown, IconInfo, IconMinus, IconPlus, IconSpinner } from './icons';

export { applyBlend, blendScript, readBlend, saveBlend, toast, type ToastOptions } from '@presso-ui/core';
export { themes, checkTheme, contrast, blendToString, parseBlend, defaultBlend, type Blend, type ThemeColors, type ThemeName } from '@presso-ui/tokens';
export * from './icons';
export type { Locale };

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
const useAnyId = (id?: string) => {
  const auto = useId();
  return id ?? auto;
};
/** React 18 warns about layout effects on a server, where they do nothing. */
const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const never = () => () => {};
/** False on a server and while its HTML is being taken over, true from then on. */
const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

type AnyRef<T> = Ref<T> | ForwardedRef<T> | undefined;
/** One ref that fills ours and the caller's. It changes only when theirs does, as a ref on a plain element would. */
function useRefs<T>(own: MutableRefObject<T | null>, ref: AnyRef<T>, other?: AnyRef<T>) {
  return useCallback((el: T | null): void | (() => void) => {
    own.current = el;
    const refs = [ref, other];
    const done = refs.map((one) => {
      if (typeof one === 'function') return one(el) as unknown;
      if (one) (one as MutableRefObject<T | null>).current = el;
    });
    // React 19 lets a ref return its own cleanup. React 18 warns when one is returned, so only pass on theirs.
    if (!done.some((one) => typeof one === 'function')) return;
    return () => {
      own.current = null;
      refs.forEach((one, i) => {
        const clean = done[i];
        if (typeof clean === 'function') clean();
        else if (typeof one === 'function') one(null);
        else if (one) (one as MutableRefObject<T | null>).current = null;
      });
    };
  }, [own, ref, other]);
}

/** A value that the parent may hold. `null` means nothing is chosen, and so does taking the value away. */
function useChosen<T>(value: T | null | undefined, first: T | undefined) {
  const [inner, setInner] = useState(first);
  const [last, setLast] = useState(value);
  if (last !== value) {
    setLast(value);
    if (value === undefined) setInner(undefined);
  }
  return [value === undefined ? inner : value ?? undefined, setInner] as const;
}

/** Runs when the form around an element is reset, as native fields do by themselves. */
function useReset(el: { current: Element | null }, reset: () => void) {
  const [, redraw] = useState(0);
  const latest = useRef(reset);
  // Drawn again even if nothing changed here, because the browser has put its own first values into the fields.
  latest.current = () => { reset(); redraw((n) => n + 1); };
  useEffect(() => {
    const onReset = (event: Event) => {
      const mine = el.current instanceof HTMLInputElement ? el.current.form : el.current?.closest('form');
      if (!mine || event.target !== mine) return;
      // The event comes before the reset, and can still be cancelled.
      setTimeout(() => { if (!event.defaultPrevented) latest.current(); });
    };
    document.addEventListener('reset', onReset);
    return () => document.removeEventListener('reset', onReset);
  }, [el]);
}

/* ---------- Provider ---------- */

const LocaleContext = createContext<Locale | undefined>(undefined);
const useLocale = () => useContext(LocaleContext) ?? 'en';
const useWords = () => words[useLocale()];

let loud = 0;

export interface PressoProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** A built-in theme, `auto` to follow the system, or your own colours. */
  theme?: Blend['theme'] | ThemeColors;
  /** How a press moves and sounds. */
  press?: Blend['press'];
  /** How far caps are raised, and how round they are. */
  height?: Blend['height'];
  /** Size, gap and text. */
  density?: Blend['density'];
  /** Language of built-in words such as On and Off. English unless set here or further out. */
  locale?: Locale;
  /** Press sounds. Off unless you turn them on. */
  sound?: boolean;
}

/**
 * Sets the blend for everything inside. Put it once near the root. A part you leave out is
 * inherited, so a blend set on `<html>` reaches through.
 */
export const Presso = forwardRef<HTMLDivElement, PressoProps>(function Presso(
  { theme, press, height, density, locale, sound, className, style, children, ...rest }, ref,
) {
  const outer = useContext(LocaleContext);
  useEffect(() => startPresso(), []);
  useEffect(() => {
    // Only a root that asks for sound touches the switch, and it stays on while any of them do.
    if (!sound) return;
    if (loud++ === 0) setSound(true);
    return () => { if (--loud === 0) setSound(false); };
  }, [sound]);
  const custom = typeof theme === 'object' ? themeToVars(theme) : undefined;
  return (
    <LocaleContext.Provider value={locale ?? outer}>
      <div
        ref={ref} lang={locale} className={cx('ps', className)} style={{ ...cssVars(custom), ...style }}
        data-ps-theme={custom ? undefined : (theme as string | undefined)} data-ps-press={press} data-ps-height={height} data-ps-density={density} {...rest}
      >
        {children}
      </div>
    </LocaleContext.Provider>
  );
});

function cssVars(vars?: Record<string, string>): CSSProperties | undefined {
  if (!vars) return undefined;
  const { 'color-scheme': colorScheme, ...others } = vars;
  return { colorScheme, ...others } as CSSProperties;
}

/* ---------- Button ---------- */

export type Tone = 'plain' | 'accent' | 'solid' | 'low';
const toneClass: Record<Tone, string | false> = { plain: false, accent: 'ps-accent', solid: 'ps-solid', low: 'ps-low' };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `accent` for the one main action, `low` for dense screens. */
  tone?: Tone;
  icon?: ReactNode;
  /** Small text on the right, such as a shortcut. It does not bind the key. */
  hint?: ReactNode;
  /** Stays down until the work is done, and ignores presses meanwhile. */
  busy?: boolean;
  /** Stays down until pressed again. Makes this a toggle button. */
  pressed?: boolean;
  block?: boolean;
  /** Share more of a `Row`. */
  wide?: boolean;
  /** For actions that cannot be undone: runs only after the button is held down. */
  onHold?: () => void;
  /** Milliseconds to hold. */
  holdTime?: number;
  /** Draw the one child, such as a link, as this button. `pressed` has no meaning on a link. */
  asChild?: boolean;
}

type Handler = (event: SyntheticEvent) => void;
type ChildProps = { className?: string; style?: CSSProperties; children?: ReactNode; ref?: AnyRef<HTMLElement> } & Record<string, unknown>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { tone = 'plain', icon, hint, busy, pressed, block, wide, onHold, holdTime, asChild, className, children, onClick, type = 'button', disabled, ...rest }, ref,
) {
  const t = useWords();
  const own = useRef<HTMLButtonElement | null>(null);
  const latest = useRef(onHold);
  latest.current = onHold;
  const holds = Boolean(onHold);
  useEffect(() => {
    const el = own.current;
    if (!holds || !el) return;
    const stop = startPresso();
    const run = () => latest.current?.();
    el.addEventListener(HOLD_EVENT, run);
    return () => {
      el.removeEventListener(HOLD_EVENT, run);
      stop();
    };
  }, [holds]);
  // A server component may send the child as a lazy reference, which is not an element until it is resolved.
  const lazy = children as unknown as { $$typeof?: symbol; _init: (payload: unknown) => ReactNode; _payload: unknown } | null | undefined;
  const only = asChild && lazy?.$$typeof === Symbol.for('react.lazy') ? lazy._init(lazy._payload) : children;
  const child = asChild && isValidElement<ChildProps>(only) ? only : undefined;
  // A ref is an ordinary prop from React 19, and reading it the other way warns in both.
  const childRef = child && (parseInt(version) >= 19 ? child.props.ref : (child as unknown as { ref?: AnyRef<HTMLElement> }).ref);
  const merged = useRefs(own, ref, childRef as AnyRef<HTMLButtonElement>);
  const text = child ? child.props.children : children;
  const square = text === undefined || text === null;
  if (process.env.NODE_ENV !== 'production' && square && !rest['aria-label'] && !rest['aria-labelledby'] && !child?.props['aria-label'] && !child?.props['aria-labelledby']) {
    console.warn('Presso: a Button without text needs an aria-label.');
  }
  const shared = {
    ref: merged,
    className: cx('ps-btn', toneClass[tone], holds && 'ps-hold', square && 'ps-square', block && 'ps-block', wide && 'ps-wide', className, child?.props.className),
    'aria-busy': busy || (child?.props['aria-busy'] as boolean | undefined) || rest['aria-busy'] || undefined,
    'data-ps-hold-time': holdTime,
    'data-ps-confirm': holds ? t.confirm : undefined,
  };
  const inside = (
    <>
      {busy ? <IconSpinner /> : icon}
      {!square && <span>{text}</span>}
      {hint !== undefined && !busy && <>{' '}<small className="ps-hint">{hint}</small></>}
    </>
  );
  if (child) {
    const off = busy || disabled;
    const given: Record<string, unknown> = { ...rest };
    for (const [name, theirs] of Object.entries(child.props)) {
      const ours = given[name];
      if (/^on[A-Z]/.test(name) && typeof theirs === 'function' && typeof ours === 'function') {
        given[name] = (event: SyntheticEvent) => { (theirs as Handler)(event); (ours as Handler)(event); };
      } else if (name in given) delete given[name];
    }
    return cloneElement(child, {
      ...given, ...shared, style: { ...rest.style, ...child.props.style }, 'aria-disabled': disabled || child.props['aria-disabled'] || rest['aria-disabled'] || undefined,
      onClick: (event: SyntheticEvent) => {
        if (off) return event.preventDefault();
        (child.props.onClick as Handler | undefined)?.(event);
        if (!holds) (onClick as Handler | undefined)?.(event);
      },
    } as object, inside);
  }
  return (
    <button
      type={type} aria-pressed={pressed} disabled={disabled} {...shared}
      onClick={(event) => {
        if (busy) event.preventDefault();
        else if (!holds) onClick?.(event);
      }}
      {...rest}
    >
      {inside}
    </button>
  );
});

/** Buttons side by side, one gap apart. */
export const Row = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Row({ className, ...rest }, ref) {
  return <div ref={ref} className={cx('ps-row', className)} {...rest} />;
});
/** Buttons or fields stacked, one gap apart. */
export const Stack = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Stack({ className, ...rest }, ref) {
  return <div ref={ref} className={cx('ps-stack', className)} {...rest} />;
});

/* ---------- Fields ---------- */

interface NoteProps {
  help?: ReactNode;
  /** Message to show. Its presence marks the field as invalid. */
  error?: ReactNode;
}
interface FieldProps extends NoteProps {
  /** Shown above the field. Use `aria-label` instead when the screen already names it. */
  label?: ReactNode;
}
type FieldInput = FieldProps & { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: InputHTMLAttributes<HTMLInputElement>['aria-invalid'] };

/** `group` is for a set of controls, which a <label> element cannot name. */
function useField(props: FieldInput, group = false) {
  const { label, help, error } = props;
  const fieldId = useAnyId(props.id);
  const labelId = label ? `${fieldId}-label` : undefined;
  const note = error ? `${fieldId}-error` : help ? `${fieldId}-help` : undefined;
  // Decided by which props are there, not by their value. An error that appears later must not rebuild the field.
  const wraps = 'label' in props || 'help' in props || 'error' in props;
  return {
    labelId,
    control: { id: fieldId, 'aria-invalid': error ? true : props['aria-invalid'], 'aria-describedby': cx(props['aria-describedby'], note) || undefined } as const,
    wrap: (control: ReactElement) =>
      wraps ? (
        <div className="ps-field">
          {label && (group ? <div className="ps-label" id={labelId}>{label}</div> : <label className="ps-label" id={labelId} htmlFor={fieldId}>{label}</label>)}
          {control}
          {error ? <div className="ps-error" id={note}><IconAlert /><span>{error}</span></div> : help ? <div className="ps-help" id={note}>{help}</div> : null}
        </div>
      ) : control,
  };
}

function warnUnnamed(name: string, props: { label?: ReactNode; 'aria-label'?: string; 'aria-labelledby'?: string }) {
  if (process.env.NODE_ENV !== 'production' && !props.label && !props['aria-label'] && !props['aria-labelledby']) console.warn(`Presso: a ${name} needs a label, or an aria-label to keep it out of sight.`);
}

/** React only calls focus(), which does nothing in a dialog that is still closed. The attribute tells the dialog. */
function useAutoFocus<T extends HTMLElement>(autoFocus: boolean | undefined) {
  const own = useRef<T | null>(null);
  // Nowhere else, where the browser would take it up again whenever the field moves.
  useBrowserLayoutEffect(() => { if (own.current?.closest('dialog')) own.current.toggleAttribute('autofocus', Boolean(autoFocus)); }, [autoFocus]);
  return own;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { label, help, error, className, ...rest } = props;
  const field = useField(props);
  const own = useRefs(useAutoFocus<HTMLInputElement>(rest.autoFocus), ref);
  return field.wrap(<input ref={own} {...rest} {...field.control} className={cx('ps-input', className)} />);
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const { label, help, error, className, ...rest } = props;
  const field = useField(props);
  const own = useRefs(useAutoFocus<HTMLTextAreaElement>(rest.autoFocus), ref);
  return field.wrap(<textarea ref={own} {...rest} {...field.control} className={cx('ps-input', className)} />);
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const { label, help, error, className, children, ...rest } = props;
  const field = useField(props);
  return field.wrap(
    <span className="ps-select"><select ref={ref} {...rest} {...field.control} className={cx('ps-btn', className)}>{children}</select><IconDown /></span>,
  );
});

/* ---------- Choices ---------- */

type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export interface CheckboxProps extends NativeCheck, NoteProps { indeterminate?: boolean }
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  const { children, indeterminate = false, help, error, className, style, onChange, ...rest } = props;
  const field = useField(props);
  const own = useRef<HTMLInputElement | null>(null);
  const latest = useRef(indeterminate);
  latest.current = indeterminate;
  const show = () => { if (own.current) own.current.indeterminate = latest.current; };
  useEffect(show);
  return field.wrap(
    <label className={cx('ps-check', className)} style={style}>
      {/* A press clears the mark in the browser, whatever the parent decides. */}
      <input ref={useRefs(own, ref)} type="checkbox" onChange={(event) => { onChange?.(event); setTimeout(show); }} {...rest} {...field.control} />
      <i />{children !== undefined && <span>{children}</span>}
    </label>,
  );
});

export interface SwitchProps extends NativeCheck {
  /** Words on the two halves. */
  onLabel?: string;
  offLabel?: string;
}
/** A rocker: one half is always down. Name it with `aria-label` or a `<label>`. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ onLabel, offLabel, className, style, ...rest }, ref) {
  const t = useWords();
  return (
    <span className={cx('ps-switch', className)} style={style}>
      <input ref={ref} type="checkbox" role="switch" {...rest} />
      <span aria-hidden="true">{offLabel ?? t.off}</span><span aria-hidden="true">{onLabel ?? t.on}</span>
    </span>
  );
});

export interface Option<V extends string = string> { value: V; label: ReactNode; hint?: ReactNode; disabled?: boolean }
interface GroupProps<V extends string> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, FieldProps {
  options: readonly Option<V>[];
  /** Name used in a form. Without one, the form does not see the value and cannot require it. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
}
/** What focus should land on: the chosen option, or else the first that can be chosen. */
const landing = <V extends string>(options: readonly Option<V>[], chosen: (value: V) => boolean) =>
  options.find((option) => !option.disabled && chosen(option.value)) ?? options.find((option) => !option.disabled);

export interface ChoiceProps<V extends string> extends GroupProps<V> {
  /** `null` when nothing is chosen. */
  value?: V | null;
  defaultValue?: V;
  onChange?: (value: V) => void;
  direction?: 'row' | 'stack';
}
function ChoiceInner<V extends string>(props: ChoiceProps<V>, ref: ForwardedRef<HTMLInputElement>) {
  const { options, value, defaultValue, onChange, name, label, help, error, required, disabled, direction = 'row', className, ...rest } = props;
  warnUnnamed('Choice', props);
  const field = useField(props, true);
  const [current, setInner] = useChosen(value, defaultValue);
  const group = useAnyId(name);
  const root = useRef<HTMLDivElement>(null);
  useReset(root, () => setInner(defaultValue));
  const target = landing(options, (v) => v === current);
  return field.wrap(
    <div
      ref={root} role="radiogroup" aria-labelledby={field.labelId} aria-required={required || undefined} className={cx(direction === 'row' ? 'ps-row' : 'ps-stack', className)}
      {...rest} {...field.control}
    >
      {options.map((option) => (
        <label key={option.value} className="ps-option ps-btn">
          <input
            ref={option === target ? ref : undefined} type="radio" name={group} form={name ? undefined : ''} value={option.value} required={required}
            checked={current === option.value} disabled={disabled || option.disabled} onChange={() => { setInner(option.value); onChange?.(option.value); }}
          />
          <span>{option.label}</span>
          {option.hint !== undefined && <>{' '}<small className="ps-hint">{option.hint}</small></>}
        </label>
      ))}
    </div>,
  );
}
/** Pick exactly one. The chosen cap stays down. */
export const Choice = forwardRef(ChoiceInner) as <V extends string>(props: ChoiceProps<V> & { ref?: Ref<HTMLInputElement> }) => ReactElement;

export interface ChipsProps<V extends string> extends GroupProps<V> {
  value?: readonly V[];
  defaultValue?: readonly V[];
  onChange?: (value: V[]) => void;
}
function ChipsInner<V extends string>(props: ChipsProps<V>, ref: ForwardedRef<HTMLInputElement>) {
  const { options, value, defaultValue = [], onChange, name, label, help, error, required, disabled, className, ...rest } = props;
  warnUnnamed('Chips', props);
  const field = useField(props, true);
  const { 'aria-invalid': invalid, ...control } = field.control;
  const [inner, setInner] = useState<readonly V[]>(defaultValue);
  const current = value ?? inner;
  const root = useRef<HTMLDivElement>(null);
  useReset(root, () => setInner(defaultValue));
  const toggle = (picked: V) => {
    const shown = options.map((o) => o.value);
    // Chosen values that are filtered out of sight stay chosen.
    const next = [...current.filter((v) => !shown.includes(v)), ...shown.filter((v) => (v === picked ? !current.includes(v) : current.includes(v)))];
    setInner(next);
    onChange?.(next);
  };
  const target = landing(options, (v) => current.includes(v));
  return field.wrap(
    <div ref={root} role="group" aria-labelledby={field.labelId} className={cx('ps-chips', className)} {...rest} {...control} aria-invalid={undefined}>
      {options.map((option) => (
        <label key={option.value} className="ps-option ps-btn ps-chip">
          <input
            ref={option === target ? ref : undefined} type="checkbox" name={name} value={option.value} aria-invalid={invalid}
            // Browsers can only require a checkbox of its own. Any one of these will do.
            required={required && current.length === 0 && option === target}
            checked={current.includes(option.value)} disabled={disabled || option.disabled} onChange={() => toggle(option.value)}
          />
          <span>{option.label}</span>
          {option.hint !== undefined && <>{' '}<small className="ps-hint">{option.hint}</small></>}
        </label>
      ))}
    </div>,
  );
}
/** Pick any number. Chosen chips stay down. */
export const Chips = forwardRef(ChipsInner) as <V extends string>(props: ChipsProps<V> & { ref?: Ref<HTMLInputElement> }) => ReactElement;

export interface Tab { id: string; label: ReactNode; content: ReactNode; disabled?: boolean }
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  tabs: Tab[];
  /** Name of the tab list, read by screen readers. */
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
}
export function Tabs({ tabs, label, value, defaultValue, onChange, className, ...rest }: TabsProps) {
  const [inner, setInner] = useState(defaultValue);
  const wanted = value ?? inner;
  // Tabs may arrive late, and the open one may go away. Otherwise stay on the one that was last shown.
  const last = useRef<string | undefined>(undefined);
  const has = (id?: string) => tabs.some((tab) => tab.id === id);
  const current = has(wanted) ? wanted : has(last.current) ? last.current : tabs.find((tab) => !tab.disabled)?.id;
  useEffect(() => { last.current = current; });
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const pick = (id: string) => { setInner(id); if (id !== current) onChange?.(id); };
  const move = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const open = tabs.filter((tab) => !tab.disabled);
    const at = open.findIndex((tab) => tab.id === current);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: open.length - 1 }[event.key];
    if (next === undefined || !open.length) return;
    event.preventDefault();
    const tab = open[(next + open.length) % open.length]!;
    pick(tab.id);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[tabs.indexOf(tab)]?.focus();
  };
  return (
    <div className={cx('ps-tabs', className)} {...rest}>
      <div ref={list} role="tablist" aria-label={label} className="ps-row" onKeyDown={move}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id} type="button" role="tab" className="ps-btn" id={`${base}-${i}`} aria-controls={`${base}-${i}-panel`}
            aria-selected={tab.id === current} tabIndex={tab.id === current ? 0 : -1} disabled={tab.disabled} onClick={() => pick(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" className="ps-tabpanel" id={`${base}-${i}-panel`} aria-labelledby={`${base}-${i}`} hidden={tab.id !== current} tabIndex={0}>
          {tab.id === current && tab.content}
        </div>
      ))}
    </div>
  );
}

/* ---------- Disclosure ---------- */

export interface AccordionItem {
  title: ReactNode;
  content: ReactNode;
  open?: boolean;
  /** Keeps a section open when others are added or moved. */
  id?: string;
}
export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  /** Opening one closes the others. */
  single?: boolean;
}
/** Sections that open in place. An open one keeps its button down. */
export function Accordion({ items, single, className, ...rest }: AccordionProps) {
  const group = useId();
  return (
    <div className={cx('ps-accordion', className)} {...rest}>
      {items.map((item, i) => (
        <details key={item.id ?? i} name={single ? group : undefined} open={item.open}>
          <summary className="ps-btn ps-block"><span>{item.title}</span><IconDown /></summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export interface MenuItem {
  label: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  onSelect?: () => void;
  /** For what cannot be undone. Runs only after the item is held down. */
  onHold?: () => void;
  disabled?: boolean;
}
export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> {
  /** The button's text. */
  label?: ReactNode;
  items: MenuItem[];
  icon?: ReactNode;
  tone?: Tone;
  /** Needed when the button has no text. */
  'aria-label'?: string;
}
/** A button that opens a list of actions. It stays down while the list is open. */
export function Menu({ label, items, icon, tone, className, 'aria-label': ariaLabel, ...rest }: MenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const entry = useRef<'first' | 'last'>('first');
  const typed = useRef({ text: '', at: 0 });
  const enabled = () => [...(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled])') ?? [])];
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) root.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus({ preventScroll: true });
  };
  useBrowserLayoutEffect(() => {
    if (!open || !root.current || !list.current) return;
    // Beside the wrapper, which stays where it is, and not the button, which goes down.
    const stop = showBeside(list.current, root.current, () => close(list.current?.contains(document.activeElement)));
    const all = enabled();
    (all[entry.current === 'first' ? 0 : all.length - 1] ?? list.current).focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      stop();
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);
  const onKeyDown = (event: KeyboardEvent) => {
    const all = enabled();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    // The key that opened the menu may still be down.
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    else if (go !== undefined && all.length) {
      event.preventDefault();
      all[(go + all.length) % all.length]!.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'Tab') {
      setOpen(false);
    } else if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : '') + event.key.toLowerCase(), at: now };
      const from = typed.current.text.length > 1 ? at : at + 1;
      [...all.slice(from), ...all.slice(0, from)].find((el) => el.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus();
    }
  };
  return (
    <div ref={root} className={cx('ps-menu', className)} {...rest}>
      <Button
        tone={tone} icon={icon} aria-label={ariaLabel} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => { entry.current = 'first'; setOpen(!open); }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          entry.current = event.key === 'ArrowDown' ? 'first' : 'last';
          setOpen(true);
        }}
      >
        {label}
      </Button>
      {open && (
        <div ref={list} id={id} role="menu" tabIndex={-1} aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)} className="ps-menu-list" onKeyDown={onKeyDown}>
          {items.map((item, i) => (
            <Button
              key={i} role="menuitem" tabIndex={-1} icon={item.icon} hint={item.hint} block aria-disabled={item.disabled || undefined}
              onClick={() => { if (item.disabled) return; close(); item.onSelect?.(); }}
              onHold={item.onHold && (() => { close(); item.onHold?.(); })}
            >
              {item.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Numbers ---------- */

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value' | 'defaultValue'>, FieldProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** Text on the thumb, and what screen readers say. */
  format?: (value: number) => string;
}
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(props, ref) {
  const { label, help, error, value, defaultValue, onChange, min = 0, max = 100, format = String, className, style, ...rest } = props;
  const field = useField(props);
  const first = defaultValue ?? min;
  const [inner, setInner] = useState(first);
  // The browser keeps the thumb on the track, so the drawing has to as well.
  const current = Math.min(max, Math.max(min, value ?? inner));
  const own = useRef<HTMLInputElement | null>(null);
  useReset(own, () => setInner(first));
  // The browser's own thumb has to be as wide as the drawn one, which grows with its text.
  const thumb = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    const el = thumb.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => el.parentElement?.style.setProperty('--ps-thumb', `${el.offsetWidth}px`));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return field.wrap(
    <div className={cx('ps-slider', className)} data-ps-controlled="" style={{ '--ps-value': current, '--ps-min': min, '--ps-max': max, ...style } as CSSProperties}>
      <i />
      <input
        ref={useRefs(own, ref)} type="range" min={min} max={max} value={current} aria-valuetext={format(current)}
        onChange={(event) => { const next = event.target.valueAsNumber; setInner(next); onChange?.(next); }} {...rest} {...field.control}
      />
      <output ref={thumb} className="ps-cap" aria-hidden="true">{format(current)}</output>
    </div>,
  );
});

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, FieldProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** Name used in a form. */
  name?: string;
}
const decimals = (n: number) => {
  const [digits, exponent = '0'] = String(n).split('e');
  return Math.max(0, (digits!.split('.')[1]?.length ?? 0) - Number(exponent));
};
export const Stepper = forwardRef<HTMLInputElement, StepperProps>(function Stepper(props, ref) {
  const { label, help, error, id, value, defaultValue = 0, onChange, min = 0, max = 99, step = 1, disabled, name, className, 'aria-describedby': _by, 'aria-invalid': _bad, ...rest } = props;
  warnUnnamed('Stepper', props);
  const field = useField(props);
  const t = useWords();
  const first = Math.min(max, Math.max(min, defaultValue));
  const [inner, setInner] = useState(first);
  const [draft, setDraft] = useState<string>();
  const current = value ?? inner;
  const root = useRef<HTMLDivElement>(null);
  useReset(root, () => { setInner(first); setDraft(undefined); });
  const set = (next: number) => {
    const fixed = Math.min(max, Math.max(min, next));
    setInner(fixed);
    if (fixed !== current) onChange?.(fixed);
  };
  const read = (text = '') => (text.trim() !== '' && Number.isFinite(Number(text)) ? Number(text) : undefined);
  const typed = read(draft);
  const before = useRef(current);
  // A good number counts at once. If it only did on leaving, an error could go, and move what is about to be pressed.
  const type = (text: string) => {
    if (draft === undefined) before.current = current;
    setDraft(text);
    const next = read(text);
    if (next !== undefined && next >= min && next <= max) set(next);
  };
  const commit = () => {
    if (draft !== undefined) set(typed ?? before.current);
    setDraft(undefined);
  };
  /** One step up or down from what is in the box, without the dust of binary fractions. */
  const nudge = (by: 1 | -1) => {
    const from = typed ?? current;
    setDraft(undefined);
    set(Number((from + by * step).toFixed(Math.min(100, Math.max(decimals(step), decimals(from))))));
  };
  return field.wrap(
    <div ref={root} role="group" aria-labelledby={field.labelId} className={cx('ps-stepper', className)} {...rest}>
      <Button icon={<IconMinus />} aria-label={t.less} disabled={disabled || current <= min} onClick={() => nudge(-1)} />
      <input
        ref={ref} {...field.control} className="ps-input" role="spinbutton" name={name} inputMode={decimals(step) ? 'decimal' : 'numeric'}
        aria-label={label ? undefined : rest['aria-label']} aria-labelledby={label ? undefined : rest['aria-labelledby']} aria-valuenow={current} aria-valuemin={min} aria-valuemax={max}
        disabled={disabled} value={draft ?? current} onChange={(event) => type(event.target.value)} onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit();
          if (event.key === 'ArrowUp') { event.preventDefault(); nudge(1); }
          if (event.key === 'ArrowDown') { event.preventDefault(); nudge(-1); }
        }}
      />
      <Button icon={<IconPlus />} aria-label={t.more} disabled={disabled || current >= max} onClick={() => nudge(1)} />
    </div>,
  );
});

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is progressing, read by screen readers. */
  label: string;
  /** 0 to 100. */
  value: number;
  segments?: number;
}
export function Progress({ label, value, segments = 12, className, ...rest }: ProgressProps) {
  const amount = Math.min(100, Math.max(0, value));
  const lit = amount === 100 ? segments : Math.min(segments - 1, Math.round((amount / 100) * segments));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(amount)} className={cx('ps-progress', className)} {...rest}>
      {Array.from({ length: segments }, (_, i) => <i key={i} data-on={i < lit ? '' : undefined} />)}
    </div>
  );
}

/* ---------- Calendar ---------- */

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** `null` when no day is chosen. */
  value?: Date | null;
  defaultValue?: Date;
  onChange?: (date: Date) => void;
  min?: Date;
  max?: Date;
}
const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const monthOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
/** Five weeks, like most months. Holds the place on a server, whose clock is not the reader's. */
const PLACEHOLDER = new Date(2024, 8, 1);
/** An empty date field gives an invalid Date. That is nothing chosen. */
const real = (d?: Date | null) => (d && Number.isNaN(+d) ? null : d);
export function Calendar({ value: given, defaultValue, onChange, min, max, className, style, ...rest }: CalendarProps) {
  const locale = useLocale();
  const t = words[locale];
  const hydrated = useHydrated();
  const value = real(given);
  const [chosen, setInner] = useChosen(value, real(defaultValue) ?? undefined);
  // The clock is only read in the browser. Next.js will not build a page that reads it on the server.
  const opening = () => {
    if (!hydrated) return PLACEHOLDER;
    const today = new Date();
    return chosen ?? (min && dayKey(today) < dayKey(min) ? min : max && dayKey(today) > dayKey(max) ? max : today);
  };
  const [start] = useState(opening);
  const [page, setPage] = useState(() => monthOf(start));
  const [cursor, setCursor] = useState(start.getDate());
  const [live, setLive] = useState(hydrated);
  if (hydrated && !live) {
    const first = opening();
    setLive(true);
    setPage(monthOf(first));
    setCursor(first.getDate());
  }
  // Follow a value that is set from outside, such as by a shortcut or a slow request.
  const key = value ? dayKey(value) : undefined;
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    if (value) {
      setPage(monthOf(value));
      setCursor(value.getDate());
    }
  }
  const grid = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor, page]);
  const shown = hydrated ? page : PLACEHOLDER;
  const [year, month] = [shown.getFullYear(), shown.getMonth()];
  const count = new Date(year, month + 1, 0).getDate();
  const today = hydrated ? dayKey(new Date()) : undefined;
  const names = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => short.format(new Date(2024, 8, i + 1)));
  }, [locale]);
  const long = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long' }), [locale]);
  const title = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }).format(shown);
  const isOut = (d: Date) => hydrated && ((min !== undefined && dayKey(d) < dayKey(min)) || (max !== undefined && dayKey(d) > dayKey(max)));
  const active = hydrated ? Math.min(cursor, count) : 1;
  // No day to pick on the far side, so nowhere to page to. The last day before this month, and the first after it.
  const atStart = hydrated && min !== undefined && dayKey(new Date(year, month, 0)) < dayKey(min);
  const atEnd = hydrated && max !== undefined && dayKey(new Date(year, month + 1, 1)) > dayKey(max);
  const move = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const months = { PageUp: -1, PageDown: 1 }[event.key];
    if (by === undefined && months === undefined) return;
    event.preventDefault();
    const next = by !== undefined
      ? new Date(year, month, active + by)
      : new Date(year, month + months!, Math.min(active, new Date(year, month + months! + 1, 0).getDate()));
    if ((atStart && next < shown) || (atEnd && next >= new Date(year, month + 1, 1))) return;
    refocus.current = true;
    setCursor(next.getDate());
    setPage(monthOf(next));
  };
  return (
    <div className={cx('ps-calendar', className)} style={hydrated ? style : { ...style, visibility: 'hidden' }} {...rest}>
      <div className="ps-calendar-head">
        <strong aria-live="polite">{title}</strong>
        <Button tone="low" icon={<IconChevron style={{ transform: 'scaleX(-1)' }} />} aria-label={t.prevMonth} aria-disabled={atStart || undefined} onClick={() => { if (!atStart) setPage(new Date(year, month - 1, 1)); }} />
        <Button tone="low" icon={<IconChevron />} aria-label={t.nextMonth} aria-disabled={atEnd || undefined} onClick={() => { if (!atEnd) setPage(new Date(year, month + 1, 1)); }} />
      </div>
      <div ref={grid} className="ps-calendar-grid" role="group" aria-label={title} onKeyDown={move}>
        {names.map((name) => <span key={name} aria-hidden="true">{name}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(year, month, i + 1);
          const picked = hydrated && chosen !== undefined && dayKey(chosen) === dayKey(date);
          return (
            <button
              key={i} type="button" className="ps-day" aria-label={`${i + 1}, ${long.format(date)}, ${title}`} aria-pressed={picked}
              aria-disabled={isOut(date) || undefined} data-today={today === dayKey(date) ? '' : undefined} aria-current={today === dayKey(date) ? 'date' : undefined} tabIndex={i + 1 === active ? 0 : -1}
              style={i === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined}
              onClick={() => { setCursor(i + 1); if (isOut(date) || picked) return; setInner(date); onChange?.(date); }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Reading ---------- */

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** How full the mark is. `hot` asks for attention. */
  state?: 'empty' | 'half' | 'full' | 'hot';
}
export function Tag({ state = 'empty', className, ...rest }: TagProps) {
  return <span className={cx('ps-tag', className)} data-state={state} {...rest} />;
}

export function Table({ className, ...rest }: ComponentPropsWithoutRef<'table'>) {
  return <table className={cx('ps-table', className)} {...rest} />;
}

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** `hot` for something that needs attention, `done` for good news. */
  tone?: 'note' | 'done' | 'hot';
}
/** A message in the page. It is only read, so it stays flat. */
export function Callout({ title, tone = 'note', children, className, ...rest }: CalloutProps) {
  const Icon = { note: IconInfo, done: IconCheck, hot: IconAlert }[tone];
  return (
    <div className={cx('ps-callout', className)} data-tone={tone} {...rest}>
      <Icon /><strong>{title}</strong>{children && <div>{children}</div>}
    </div>
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> { width?: number | string; height?: number | string }
/** Holds the place of something still loading. Hidden from screen readers. */
export function Skeleton({ width, height, className, style, ...rest }: SkeletonProps) {
  return <span aria-hidden="true" className={cx('ps-skeleton', className)} style={{ width, height, ...style }} {...rest} />;
}

export interface TooltipProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  /** Which edge to line up with. */
  align?: 'start' | 'center' | 'end';
}
/** Names an icon button on hover and focus. Escape closes it. */
export function Tooltip({ text, align = 'center', children, className, ...rest }: TooltipProps) {
  return <span className={cx('ps-tip', className)} data-align={align === 'center' ? undefined : align} {...rest}>{children}<span role="tooltip">{text}</span></span>;
}

/* ---------- Dialog ---------- */

export interface DialogProps extends Omit<ComponentPropsWithoutRef<'dialog'>, 'title' | 'open' | 'onClose'> {
  open: boolean;
  /** Called on Escape, on a press outside, and by the close button. */
  onClose: () => void;
  title: ReactNode;
  /** The buttons. They fill the bottom edge. */
  actions?: ReactNode;
  /** `false` when the question must be answered. `escape` when a stray press outside must not lose what was typed. */
  dismissible?: boolean | 'escape';
  /** A close button beside the title. There is one by itself when there are no `actions`, unless `dismissible` is `false`. */
  closeButton?: boolean;
  /** Rise from the bottom edge on phones. */
  sheet?: boolean;
}
const actionsOf = (el: HTMLDialogElement) => el.querySelector<HTMLElement>(':scope > .ps-dialog-actions');
const headOf = (el: HTMLDialogElement) => el.querySelector<HTMLElement>(':scope > .ps-dialog-head');

/** Tells the styles how much room the two edges that stay in sight take, and lets them go when they would leave none to read in. */
function fitEdges(el: HTMLDialogElement) {
  const [head, actions] = [headOf(el), actionsOf(el)];
  const loose = (head?.offsetHeight ?? 0) + (actions?.offsetHeight ?? 0) > el.clientHeight / 2;
  const { paddingTop, paddingBottom, backgroundColor } = getComputedStyle(el);
  // Text that scrolls under a title without a ground of its own could not be read, and neither could the title.
  const clear = Number(/(?:^rgba\(.*,|\/)\s*([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? 1) < 1;
  if (head) {
    const height = loose || clear ? 0 : head.offsetHeight;
    el.style.setProperty('--ps-top', paddingTop);
    el.style.setProperty('--ps-head', `${height}px`);
    // Where something sticky inside can stand.
    el.style.setProperty('--ps-dialog-top', `${Math.max(0, height - parseFloat(paddingTop))}px`);
  } else for (const name of ['--ps-head', '--ps-dialog-top']) el.style.removeProperty(name);
  if (actions) {
    el.style.setProperty('--ps-bottom', paddingBottom);
    el.style.setProperty('--ps-actions', `${actions.offsetHeight}px`);
  }
  head?.toggleAttribute('data-ps-loose', loose || clear);
  actions?.toggleAttribute('data-ps-loose', loose);
}
/** Between the edges, in the window. */
function roomIn(el: HTMLDialogElement) {
  const { top, bottom } = el.getBoundingClientRect();
  const stuck = (edge: HTMLElement | null) => (edge && !edge.hasAttribute('data-ps-loose') ? edge.getBoundingClientRect() : undefined);
  return { top: stuck(headOf(el))?.bottom ?? top, bottom: stuck(actionsOf(el))?.top ?? bottom };
}

/**
 * Safari brings a focused field into the window, but not out from behind the actions or the edge of the dialog.
 * Browsers that do are left alone: Firefox is still scrolling at this point, and moving things as well would stop it halfway.
 */
function uncover(el: HTMLDialogElement, target: Element) {
  if ([headOf(el), actionsOf(el)].some((edge) => edge?.contains(target)) || target.closest('dialog') !== el || !target.matches(':focus-visible')) return;
  const { top, bottom } = target.getBoundingClientRect();
  const room = roomIn(el);
  if (bottom > room.bottom || top < room.top) target.scrollIntoView({ block: 'nearest' });
}

const titleOf = (el: HTMLDialogElement) => el.querySelector<HTMLElement>('.ps-dialog-title');
function startAtTitle(el: HTMLDialogElement) {
  const title = titleOf(el);
  if (!title) return;
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

/** The last one shown is on top. React runs the effects of a dialog inside this one first, so show that again. */
function showOnTop(el: HTMLDialogElement) {
  const title = titleOf(el);
  // A title that always takes focus would be the first thing to get it in every dialog.
  title?.removeAttribute('tabindex');
  // Focus on a text field brings up the keyboard of a phone, over what people came to see. This has to be settled
  // before: a field that has the focus for a moment and loses it would complain that it is empty.
  const asked = [...el.querySelectorAll('[autofocus]:not(:disabled)')].some((field) => field.closest('dialog') === el);
  const touch = !asked && Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  if (touch && title) {
    title.tabIndex = -1;
    title.setAttribute('autofocus', '');
  }
  // The way out comes first in the dialog, but nobody comes for it. A key that is still down would close it again.
  const exit = headOf(el)?.querySelector<HTMLElement>('.ps-dialog-close');
  if (exit) exit.inert = true;
  el.showModal();
  if (exit) exit.inert = false;
  title?.removeAttribute('autofocus');
  fitEdges(el);
  // Focus goes to the first thing that takes it, which may be far down. A dialog is read from its title.
  el.scrollTop = 0;
  const focused = document.activeElement;
  const inEdge = [headOf(el), actionsOf(el)].some((edge) => edge?.contains(focused) && !edge.hasAttribute('data-ps-loose'));
  const far = () => !inEdge && focused!.getBoundingClientRect().bottom > roomIn(el).bottom;
  // Safari may find nothing to focus in a dialog inside another, and leave the focus outside.
  const inside = el.contains(focused) && focused !== el;
  if (inside ? focused !== title && (touch || (!asked && far())) : exit || focused !== el) startAtTitle(el);
  else if (inside && asked && far()) focused!.scrollIntoView({ block: 'nearest' });
  el.querySelectorAll<HTMLDialogElement>('dialog.ps-dialog[open]').forEach((inner) => {
    if (inner.parentElement?.closest('dialog') !== el) return;
    inner.close();
    showOnTop(inner);
  });
}
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { open, onClose, title, actions, dismissible = true, closeButton = !actions && dismissible !== false, sheet, children, className, onCancel, onPointerDown, onClick, onKeyDown, onFocus, onScroll, ...rest }, ref,
) {
  const t = useWords();
  const own = useRef<HTMLDialogElement | null>(null);
  const id = useId();
  const wanted = useRef(open);
  wanted.current = open;
  const away = useRef(false);
  // Closing it, rather than only taking it away, gives focus back to where it was.
  useBrowserLayoutEffect(() => {
    const el = own.current;
    // React also takes effects down while Suspense hides the page, and puts them back after. That is not closing.
    if (away.current && wanted.current && el && !el.open) showOnTop(el);
    away.current = false;
    return () => {
      away.current = true;
      if (el?.open) el.close();
    };
  }, []);
  useEffect(() => {
    const el = own.current;
    if (!el) return;
    if (open && !el.open) showOnTop(el);
    if (!open && el.open) el.close();
  }, [open]);
  useBrowserLayoutEffect(() => (open ? holdPage() : undefined), [open]);
  const hasActions = Boolean(actions);
  useEffect(() => {
    const el = own.current;
    if (!open || !el || typeof ResizeObserver === 'undefined') return;
    const edges = [headOf(el), actionsOf(el)].filter((edge) => edge !== null);
    if (!edges.length) return fitEdges(el);
    const watch = new ResizeObserver(() => fitEdges(el));
    for (const each of [el, ...edges]) watch.observe(each);
    return () => watch.disconnect();
  }, [open, hasActions, closeButton]);
  useBrowserLayoutEffect(() => {
    // The way out may have had the focus, and gone.
    const el = own.current;
    if (!closeButton && el?.open && document.activeElement === document.body) startAtTitle(el);
  }, [closeButton]);
  const forced = useRef(false);
  const outside = useRef(false);
  const isOutside = (event: ReactPointerEvent | ReactMouseEvent) => {
    if (event.target !== event.currentTarget) return false;
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };
  return (
    <dialog
      ref={useRefs(own, ref)} className={cx('ps-dialog', sheet && 'ps-sheet', className)} aria-labelledby={`${id}-title`} aria-describedby={typeof children === 'string' ? `${id}-body` : undefined}
      {...rest}
      {...(dismissible ? {} : { closedby: 'none' })}
      onFocus={(event) => {
        onFocus?.(event);
        uncover(event.currentTarget, event.target);
      }}
      onScroll={(event) => {
        onScroll?.(event);
        event.currentTarget.toggleAttribute('data-ps-scrolled', event.currentTarget.scrollTop > 0);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Browsers let a page refuse Escape only a few times.
        if (!dismissible && event.key === 'Escape' && (event.target as Element).closest('dialog') === event.currentTarget) event.preventDefault();
      }}
      onCancel={(event) => {
        onCancel?.(event);
        // Also sent by a file picker, or a dialog, inside this one.
        if (event.target !== event.currentTarget) return;
        forced.current = !event.cancelable;
        event.preventDefault();
        if (dismissible && event.cancelable) onClose();
      }}
      onClose={(event) => {
        const el = event.currentTarget;
        if (event.target !== el) return;
        const byBrowser = forced.current;
        forced.current = false;
        if (!open || el.open || away.current) return;
        // The browser closed it without asking. Put it back first, so that whatever onClose opens comes on top.
        if (byBrowser) showOnTop(el);
        if (dismissible || !byBrowser) onClose();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        outside.current = isOutside(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        // Not on the way down: the rest of that press would land on whatever is underneath.
        if (outside.current && isOutside(event) && dismissible === true) onClose();
        outside.current = false;
      }}
    >
      {/* Always wrapped, so that the title stays the same element when the button comes or goes. */}
      <div className={closeButton ? 'ps-dialog-head' : undefined}>
        <h2 className="ps-dialog-title" id={`${id}-title`}>{title}</h2>
        {closeButton && <Button className="ps-dialog-close" tone="low" icon={<IconClose />} aria-label={t.close} onClick={() => onClose()} />}
      </div>
      {children && <div className="ps-dialog-body" id={`${id}-body`}>{children}</div>}
      {actions && <div className="ps-row ps-dialog-actions">{actions}</div>}
    </dialog>
  );
});

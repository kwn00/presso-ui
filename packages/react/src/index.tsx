import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type ComponentPropsWithoutRef, type CSSProperties, type HTMLAttributes,
  type InputHTMLAttributes, type KeyboardEvent, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { HOLD_EVENT, setSound, startPresso } from '@presso-ui/core';
import { defaultBlend, themeToVars, type Blend, type ThemeColors } from '@presso-ui/tokens';
import { words, type Locale } from './words';
import { IconAlert, IconChevron, IconDown, IconMinus, IconPlus, IconSpinner } from './icons';

export { toast, type ToastOptions } from '@presso-ui/core';
export { themes, checkTheme, contrast, blendToString, parseBlend, defaultBlend, type Blend, type ThemeColors, type ThemeName } from '@presso-ui/tokens';
export * from './icons';
export type { Locale };

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
const useIsomorphicId = (id?: string) => {
  const auto = useId();
  return id ?? auto;
};

/* ---------- Provider ---------- */

const LocaleContext = createContext<Locale>('en');
const useWords = () => words[useContext(LocaleContext)];

export interface PressoProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'>, Partial<Omit<Blend, 'theme'>> {
  /** A built-in theme, `auto` to follow the system, or your own colours. */
  theme?: Blend['theme'] | ThemeColors;
  /** Language of built-in words such as On and Off. */
  locale?: Locale;
  /** Press sounds. Off by default. */
  sound?: boolean;
}

/** Sets the blend for everything inside. Put it once near the root. */
export const Presso = forwardRef<HTMLDivElement, PressoProps>(function Presso(
  { theme = defaultBlend.theme, press = defaultBlend.press, height = defaultBlend.height, density = defaultBlend.density, locale = 'en', sound = false, className, style, children, ...rest }, ref,
) {
  useEffect(() => startPresso(), []);
  useEffect(() => {
    setSound(sound);
    return () => setSound(false);
  }, [sound]);
  const custom = typeof theme === 'object' ? themeToVars(theme) : undefined;
  return (
    <LocaleContext.Provider value={locale}>
      <div
        ref={ref} lang={locale} className={cx('ps', className)} style={{ ...cssVars(custom), ...style }}
        data-ps-theme={custom ? undefined : (theme as string)} data-ps-press={press} data-ps-height={height} data-ps-density={density} {...rest}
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
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { tone = 'plain', icon, hint, busy, pressed, block, wide, onHold, holdTime, className, children, onClick, type = 'button', ...rest }, ref,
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
  const square = children === undefined || children === null;
  return (
    <button
      ref={(el) => {
        own.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      type={type} aria-pressed={pressed} aria-busy={busy || undefined}
      className={cx('ps-btn', toneClass[tone], holds && 'ps-hold', square && 'ps-square', block && 'ps-block', wide && 'ps-wide', className)}
      data-ps-hold-time={holdTime} data-ps-confirm={holds ? t.confirm : undefined}
      onClick={(event) => {
        if (busy) event.preventDefault();
        else if (!holds) onClick?.(event);
      }}
      {...rest}
    >
      {busy ? <IconSpinner /> : icon}
      {!square && <span>{children}</span>}
      {hint !== undefined && !busy && <small className="ps-hint">{hint}</small>}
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

interface FieldProps {
  label?: ReactNode;
  help?: ReactNode;
  /** Message to show. Its presence marks the field as invalid. */
  error?: ReactNode;
}

function useField(id: string | undefined, { label, help, error }: FieldProps, described?: string) {
  const fieldId = useIsomorphicId(id);
  const note = error ? `${fieldId}-error` : help ? `${fieldId}-help` : undefined;
  return {
    control: { id: fieldId, 'aria-invalid': error ? true : undefined, 'aria-describedby': cx(described, note) || undefined } as const,
    wrap: (control: ReactElement) =>
      label || help || error ? (
        <div className="ps-field">
          {label && <label className="ps-label" htmlFor={fieldId}>{label}</label>}
          {control}
          {error ? <div className="ps-error" id={note}><IconAlert />{<span>{error}</span>}</div> : help ? <div className="ps-help" id={note}>{help}</div> : null}
        </div>
      ) : control,
  };
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, help, error, id, className, ...rest }, ref) {
  const field = useField(id, { label, help, error }, rest['aria-describedby']);
  return field.wrap(<input ref={ref} {...rest} {...field.control} className={cx('ps-input', className)} />);
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, help, error, id, className, ...rest }, ref) {
  const field = useField(id, { label, help, error }, rest['aria-describedby']);
  return field.wrap(<textarea ref={ref} {...rest} {...field.control} className={cx('ps-input', className)} />);
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, help, error, id, className, children, ...rest }, ref) {
  const field = useField(id, { label, help, error }, rest['aria-describedby']);
  return field.wrap(
    <span className="ps-select"><select ref={ref} {...rest} {...field.control} className={cx('ps-btn', className)}>{children}</select><IconDown /></span>,
  );
});

/* ---------- Choices ---------- */

type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export interface CheckboxProps extends NativeCheck { indeterminate?: boolean }
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ children, indeterminate = false, className, style, ...rest }, ref) {
  const own = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (own.current) own.current.indeterminate = indeterminate;
  }, [indeterminate, rest.checked]);
  return (
    <label className={cx('ps-check', className)} style={style}>
      <input
        ref={(el) => {
          own.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        type="checkbox" {...rest}
      />
      <i />{children !== undefined && <span>{children}</span>}
    </label>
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
export interface ChoiceProps<V extends string> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: Option<V>[];
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  name?: string;
  /** Name of the group, read by screen readers. */
  label: string;
  direction?: 'row' | 'stack';
}
/** Pick exactly one. The chosen cap stays down. */
export function Choice<V extends string>({ options, value, defaultValue, onChange, name, label, direction = 'row', className, ...rest }: ChoiceProps<V>) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const group = useIsomorphicId(name);
  return (
    <div role="radiogroup" aria-label={label} className={cx(direction === 'row' ? 'ps-row' : 'ps-stack', className)} {...rest}>
      {options.map((option) => (
        <label key={option.value} className="ps-option ps-btn">
          <input
            type="radio" name={group} value={option.value} checked={current === option.value} disabled={option.disabled}
            onChange={() => { setInner(option.value); onChange?.(option.value); }}
          />
          <span>{option.label}</span>
          {option.hint !== undefined && <small className="ps-hint">{option.hint}</small>}
        </label>
      ))}
    </div>
  );
}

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
  const [inner, setInner] = useState(defaultValue ?? tabs.find((tab) => !tab.disabled)?.id);
  const current = value ?? inner;
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const pick = (id: string) => { setInner(id); onChange?.(id); };
  const move = (event: KeyboardEvent) => {
    const open = tabs.filter((tab) => !tab.disabled);
    const at = open.findIndex((tab) => tab.id === current);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: open.length - 1 }[event.key];
    if (next === undefined || !open.length) return;
    event.preventDefault();
    const tab = open[(next + open.length) % open.length]!;
    pick(tab.id);
    list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(tab.id)}"]`)?.focus();
  };
  return (
    <div className={cx('ps-tabs', className)} {...rest}>
      <div ref={list} role="tablist" aria-label={label} className="ps-row" onKeyDown={move}>
        {tabs.map((tab) => (
          <button
            key={tab.id} type="button" role="tab" className="ps-btn" data-tab={tab.id} id={`${base}-${tab.id}`} aria-controls={`${base}-${tab.id}-panel`}
            aria-selected={tab.id === current} tabIndex={tab.id === current ? 0 : -1} disabled={tab.disabled} onClick={() => pick(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} role="tabpanel" className="ps-tabpanel" id={`${base}-${tab.id}-panel`} aria-labelledby={`${base}-${tab.id}`} hidden={tab.id !== current} tabIndex={0}>
          {tab.id === current && tab.content}
        </div>
      ))}
    </div>
  );
}

/* ---------- Numbers ---------- */

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value' | 'defaultValue'> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** Text on the thumb, and what screen readers say. */
  format?: (value: number) => string;
}
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider({ value, defaultValue, onChange, min = 0, max = 100, format = String, className, style, ...rest }, ref) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  return (
    <div className={cx('ps-slider', className)} data-ps-controlled="" style={{ '--ps-value': current, '--ps-min': min, '--ps-max': max, ...style } as CSSProperties}>
      <i />
      <input
        ref={ref} type="range" min={min} max={max} value={current} aria-valuetext={format(current)}
        onChange={(event) => { const next = event.target.valueAsNumber; setInner(next); onChange?.(next); }} {...rest}
      />
      <output className="ps-cap" aria-hidden="true">{format(current)}</output>
    </div>
  );
});

export interface StepperProps {
  /** Name of the number, read by screen readers. */
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}
export function Stepper({ label, value, defaultValue = 0, onChange, min = 0, max = 99, step = 1, disabled, className }: StepperProps) {
  const t = useWords();
  const [inner, setInner] = useState(defaultValue);
  const [draft, setDraft] = useState<string>();
  const current = value ?? inner;
  const set = (next: number) => {
    const fixed = Math.min(max, Math.max(min, next));
    setInner(fixed);
    if (fixed !== current) onChange?.(fixed);
  };
  const commit = () => {
    if (draft !== undefined && draft.trim() !== '' && Number.isFinite(Number(draft))) set(Number(draft));
    setDraft(undefined);
  };
  return (
    <div role="group" aria-label={label} className={cx('ps-stepper', className)}>
      <Button icon={<IconMinus />} aria-label={t.less} disabled={disabled || current <= min} onClick={() => set(current - step)} />
      <input
        className="ps-input" role="spinbutton" inputMode="numeric" aria-label={label} aria-valuenow={current} aria-valuemin={min} aria-valuemax={max}
        disabled={disabled} value={draft ?? current} onChange={(event) => setDraft(event.target.value)} onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit();
          if (event.key === 'ArrowUp') { event.preventDefault(); set(current + step); }
          if (event.key === 'ArrowDown') { event.preventDefault(); set(current - step); }
        }}
      />
      <Button icon={<IconPlus />} aria-label={t.more} disabled={disabled || current >= max} onClick={() => set(current + step)} />
    </div>
  );
}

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

export interface CalendarProps {
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date) => void;
  min?: Date;
  max?: Date;
  className?: string;
}
const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
export function Calendar({ value, defaultValue, onChange, min, max, className }: CalendarProps) {
  const locale = useContext(LocaleContext);
  const t = words[locale];
  const [inner, setInner] = useState(defaultValue);
  const chosen = value ?? inner;
  const [today, setToday] = useState<Date>();
  useEffect(() => setToday(new Date()), []);
  const [shown, setShown] = useState(() => { const d = chosen ?? new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [cursor, setCursor] = useState(() => chosen?.getDate() ?? 1);
  const grid = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor, shown]);
  const [year, month] = [shown.getFullYear(), shown.getMonth()];
  const count = new Date(year, month + 1, 0).getDate();
  const names = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => short.format(new Date(2024, 8, i + 1)));
  }, [locale]);
  const long = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long' }), [locale]);
  const title = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }).format(shown);
  const isOut = (d: Date) => (min !== undefined && dayKey(d) < dayKey(min)) || (max !== undefined && dayKey(d) > dayKey(max));
  const active = Math.min(cursor, count);
  const move = (event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const months = { PageUp: -1, PageDown: 1 }[event.key];
    if (by === undefined && months === undefined) return;
    event.preventDefault();
    refocus.current = true;
    const next = by !== undefined
      ? new Date(year, month, active + by)
      : new Date(year, month + months!, Math.min(active, new Date(year, month + months! + 1, 0).getDate()));
    setCursor(next.getDate());
    setShown(new Date(next.getFullYear(), next.getMonth(), 1));
  };
  return (
    <div className={cx('ps-calendar', className)}>
      <div className="ps-calendar-head">
        <strong aria-live="polite">{title}</strong>
        <Button tone="low" icon={<IconChevron style={{ transform: 'scaleX(-1)' }} />} aria-label={t.prevMonth} onClick={() => setShown(new Date(year, month - 1, 1))} />
        <Button tone="low" icon={<IconChevron />} aria-label={t.nextMonth} onClick={() => setShown(new Date(year, month + 1, 1))} />
      </div>
      <div ref={grid} className="ps-calendar-grid" role="group" aria-label={title} onKeyDown={move}>
        {names.map((name) => <span key={name} aria-hidden="true">{name}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(year, month, i + 1);
          return (
            <button
              key={i} type="button" className="ps-day" aria-label={`${i + 1}, ${long.format(date)}, ${title}`} aria-pressed={chosen !== undefined && dayKey(chosen) === dayKey(date)}
              aria-disabled={isOut(date) || undefined} data-today={today && dayKey(today) === dayKey(date) ? '' : undefined} tabIndex={i + 1 === active ? 0 : -1}
              style={i === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined}
              onClick={() => { setCursor(i + 1); if (isOut(date)) return; setInner(date); onChange?.(date); }}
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

/** Names an icon button on hover and focus. Escape closes it. */
export function Tooltip({ text, children, className }: { text: string; children: ReactNode; className?: string }) {
  return <span className={cx('ps-tip', className)}>{children}<span role="tooltip">{text}</span></span>;
}

/* ---------- Dialog ---------- */

export interface DialogProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'title'> {
  open: boolean;
  /** Called on Escape, and on a press outside. */
  onClose: () => void;
  title: ReactNode;
  /** The buttons. They fill the bottom edge. */
  actions?: ReactNode;
  /** Set to `false` when the question must be answered. */
  dismissible?: boolean;
}
export function Dialog({ open, onClose, title, actions, dismissible = true, children, className, ...rest }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  const close = useCallback(() => { if (dismissible) onClose(); }, [dismissible, onClose]);
  return (
    <dialog
      ref={ref} className={cx('ps-dialog', className)} aria-labelledby={`${id}-title`} aria-describedby={children ? `${id}-body` : undefined}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onPointerDown={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
      }}
      {...rest}
    >
      <h2 className="ps-dialog-title" id={`${id}-title`}>{title}</h2>
      {children && <div className="ps-dialog-body" id={`${id}-body`}>{children}</div>}
      {actions && <div className="ps-row">{actions}</div>}
    </dialog>
  );
}

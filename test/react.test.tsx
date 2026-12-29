import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion, Button, Calendar, Checkbox, Chips, Choice, Dialog, Input, Menu, Presso, Progress, Slider, Stepper, Switch, Tabs, blendScript, readBlend, saveBlend, toast, type InputProps,
} from '@presso-ui/react';

const user = userEvent.setup();
const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));

describe('Presso', () => {
  it('puts the blend on the root', () => {
    render(<Presso theme="roast" press="click" height="low" density="compact" data-testid="root" />);
    const root = screen.getByTestId('root');
    expect(root).toHaveAttribute('data-ps-theme', 'roast');
    expect(root).toHaveAttribute('data-ps-density', 'compact');
  });
  it('leaves out what you leave out, so a blend on <html> reaches through', () => {
    render(<Presso press="click" data-testid="root" />);
    expect(screen.getByTestId('root')).toHaveAttribute('data-ps-press', 'click');
    expect(screen.getByTestId('root')).not.toHaveAttribute('data-ps-theme');
  });
  it('remembers a blend and restores it before paint', () => {
    saveBlend({ theme: 'matcha', density: 'compact' });
    expect(readBlend()).toEqual({ theme: 'matcha', density: 'compact' });
    const html = document.documentElement;
    html.removeAttribute('data-ps-theme');
    new Function(blendScript)();
    expect(html).toHaveAttribute('data-ps-theme', 'matcha');
    expect(html, 'a part that was not saved is left alone').not.toHaveAttribute('data-ps-press');
    localStorage.setItem('presso-blend', '{"theme":"x\\" onload=1"}');
    html.removeAttribute('data-ps-theme');
    new Function(blendScript)();
    expect(html).not.toHaveAttribute('data-ps-theme');
    localStorage.clear();
    html.removeAttribute('data-ps-density');
  });
  it('keeps the parts saved earlier, and ignores junk in storage', () => {
    saveBlend({ theme: 'roast' });
    saveBlend({ density: 'compact', theme: undefined });
    expect(readBlend()).toEqual({ theme: 'roast', density: 'compact' });
    localStorage.setItem('presso-blend', '{"theme":5,"on load":"x","press":"click"}');
    expect(readBlend()).toEqual({ press: 'click' });
    localStorage.clear();
    for (const part of ['theme', 'density']) document.documentElement.removeAttribute(`data-ps-${part}`);
  });
  it('leaves no globals behind', () => {
    localStorage.setItem('presso-blend', '{"press":"click"}');
    const script = document.createElement('script');
    script.textContent = blendScript;
    document.head.append(script);
    expect(window).not.toHaveProperty('b');
    expect(window).not.toHaveProperty('k');
    localStorage.clear();
    script.remove();
  });
  it('passes the language on to a nested root', () => {
    render(<Presso locale="ko"><Presso density="compact" data-testid="inner"><Switch aria-label="알림" /></Presso></Presso>);
    expect(screen.getByText('켬')).toBeInTheDocument();
    expect(screen.getByTestId('inner')).not.toHaveAttribute('lang');
  });
  it('renders on a server', () => {
    expect(renderToString(<Presso locale="ko"><Switch aria-label="알림" /><Button onHold={() => {}}>삭제</Button></Presso>)).toContain('켬');
  });
});

describe('Button', () => {
  it('ignores presses while busy, and stays focusable', async () => {
    const onClick = vi.fn();
    render(<Button busy onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button')).toBeEnabled();
  });
  it('draws a link as a button', () => {
    render(<Button asChild tone="accent" hint="→" className="mine"><a href="/docs" className="yours">Docs</a></Button>);
    const link = screen.getByRole('link', { name: 'Docs →' });
    expect(link).toHaveClass('ps-btn', 'ps-accent', 'mine', 'yours');
    expect(link).toHaveAttribute('href', '/docs');
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('merges with the link it draws', async () => {
    const log: string[] = [];
    const [mine, theirs] = [createRef<HTMLButtonElement>(), createRef<HTMLAnchorElement>()];
    const { rerender } = render(<Button ref={mine} asChild style={{ color: 'red', margin: 1 }} onClick={() => log.push('button')}><a ref={theirs} href="#x" style={{ margin: 2 }} onClick={() => log.push('link')}>Go</a></Button>);
    const link = screen.getByRole('link');
    expect(mine.current).toBe(link);
    expect(theirs.current).toBe(link);
    expect(link).toHaveStyle({ color: 'rgb(255, 0, 0)', margin: '2px' });
    await user.click(link);
    expect(log).toEqual(['link', 'button']);
    for (const off of [{ busy: true }, { disabled: true }]) {
      rerender(<Button asChild {...off} onClick={() => log.push('button')}><a href="#x" onClick={() => log.push('link')}>Go</a></Button>);
      expect(fireEvent.click(screen.getByRole('link')), 'does not navigate').toBe(false);
    }
    expect(log).toHaveLength(2);
    expect(screen.getByRole('link')).toHaveAttribute('aria-disabled', 'true');
  });
  it('finds the link in the lazy reference a server component may send', () => {
    const lazy = { $$typeof: Symbol.for('react.lazy'), _payload: <a href="/x">Go</a>, _init: (payload: unknown) => payload };
    render(<Button asChild>{lazy as never}</Button>);
    expect(screen.getByRole('link', { name: 'Go' })).toHaveClass('ps-btn');
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('keeps an aria-disabled of your own on a link', () => {
    render(<><Button asChild aria-disabled><a href="#a">One</a></Button><Button asChild><a href="#b" aria-disabled="true">Two</a></Button></>);
    for (const link of screen.getAllByRole('link')) expect(link).toHaveAttribute('aria-disabled', 'true');
  });
  it('holds on a link too', async () => {
    const onHold = vi.fn();
    render(<Button asChild onHold={onHold} holdTime={60}><a href="#x">Go</a></Button>);
    fireEvent.pointerDown(screen.getByRole('link'), { button: 0 });
    await wait(200);
    expect(onHold).toHaveBeenCalledTimes(1);
  });
  it('treats a ref as a plain button does', () => {
    const log: string[] = [];
    const ref = (el: HTMLButtonElement | null) => { log.push(el ? 'in' : 'null'); return () => { log.push('clean'); }; };
    const { rerender, unmount } = render(<Button ref={ref}>a</Button>);
    rerender(<Button ref={ref}>b</Button>);
    expect(log).toEqual(['in']);
    unmount();
    expect(log).toEqual(['in', 'clean']);
  });
  it('warns about an icon button without a name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button icon={<svg />} />);
    render(<Button icon={<svg />} aria-label="Search" />);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
  it('does not submit a form unless asked', () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});

describe('Hold', () => {
  it.each([['pointer', false], ['pointer in StrictMode', true]])('runs once after holding: %s', async (_, strict) => {
    const onHold = vi.fn();
    const ui = <Button onHold={onHold} holdTime={60}>Delete</Button>;
    render(strict ? <StrictMode>{ui}</StrictMode> : ui);
    fireEvent.pointerDown(screen.getByRole('button'), { button: 0 });
    await wait(200);
    fireEvent.pointerUp(screen.getByRole('button'));
    expect(onHold).toHaveBeenCalledTimes(1);
  });
  it('does nothing on a short press or a click', async () => {
    const onHold = vi.fn();
    render(<Button onHold={onHold} holdTime={400}>Delete</Button>);
    await user.click(screen.getByRole('button'));
    await wait(500);
    expect(onHold).not.toHaveBeenCalled();
  });
  it('works by holding Enter', async () => {
    const onHold = vi.fn();
    render(<Button onHold={onHold} holdTime={60}>Delete</Button>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    await wait(200);
    expect(onHold).toHaveBeenCalledTimes(1);
  });
  it.each([
    ['is turned off', (el: HTMLElement) => el.setAttribute('aria-disabled', 'true')],
    ['is taken away', (el: HTMLElement) => el.remove()],
    ['is left by the pointer', () => fireEvent.pointerMove(document.body, { clientX: 500, clientY: 500 })],
  ])('stops when the button %s', async (_, change) => {
    const onHold = vi.fn();
    render(<div><Button onHold={onHold} holdTime={150}>Delete</Button></div>);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { button: 0 });
    await wait(40);
    change(button);
    await wait(250);
    expect(onHold).not.toHaveBeenCalled();
    fireEvent.pointerUp(document.body);
  });
  it('is not fooled by a wrapper that stops events', async () => {
    const onHold = vi.fn();
    render(<div onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}><Button onHold={onHold} holdTime={150}>Delete</Button></div>);
    fireEvent.pointerDown(screen.getByRole('button'), { button: 0 });
    fireEvent.pointerUp(screen.getByRole('button'));
    await wait(250);
    expect(onHold).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByRole('button'), { button: 0 });
    await wait(300);
    expect(onHold).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(screen.getByRole('button'));
  });
  it('does not let the same key press go on to the next button', async () => {
    render(<><Button onHold={() => screen.getByText('Next').focus()} holdTime={60}>Delete</Button><Button>Next</Button></>);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Delete' }), { key: 'Enter' });
    await wait(200);
    expect(fireEvent.keyDown(screen.getByRole('button', { name: 'Next' }), { key: 'Enter', repeat: true }), 'prevented').toBe(false);
    fireEvent.keyUp(document.body, { key: 'Enter' });
    expect(fireEvent.keyDown(screen.getByRole('button', { name: 'Next' }), { key: 'Enter' })).toBe(true);
    fireEvent.keyUp(document.body, { key: 'Enter' });
  });
  it('hears assistive technology, which sends a whole press at once', async () => {
    const onHold = vi.fn();
    render(<Button onHold={onHold}>Delete</Button>);
    const act2 = () => {
      const button = screen.getByRole('button');
      fireEvent.pointerDown(button, { button: 0, pointerType: 'mouse', pressure: 0 });
      fireEvent.pointerUp(button, { button: 0, pointerType: 'mouse', pressure: 0 });
      fireEvent.click(button);
    };
    act2();
    await wait(80);
    expect(screen.getByRole('status')).toHaveTextContent('Press again to confirm');
    act2();
    expect(onHold).toHaveBeenCalledTimes(1);
  });
  it('asks a screen reader to click twice', async () => {
    const onHold = vi.fn();
    render(<Presso locale="ko"><Button onHold={onHold}>삭제</Button></Presso>);
    await wait(750);
    fireEvent.click(screen.getByRole('button'));
    await wait(80);
    expect(onHold).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('한 번 더 누르면 실행돼요');
    fireEvent.click(screen.getByRole('button'));
    expect(onHold).toHaveBeenCalledTimes(1);
  });
});

describe('fields', () => {
  it('ties the label and error to the input', () => {
    render(<Input label="Code" error="Use a zero" />);
    const input = screen.getByLabelText('Code');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Use a zero');
  });
  it('keeps what was typed when the first error appears', async () => {
    const show = (props: InputProps) => <Input aria-label="Email" {...props} />;
    const { rerender } = render(show({ error: undefined }));
    await user.type(screen.getByRole('textbox'), 'hello');
    rerender(show({ error: 'Wrong' }));
    expect(screen.getByRole('textbox')).toHaveValue('hello');
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
  it('respects an aria-invalid of your own', () => {
    render(<Input aria-label="a" aria-invalid="true" />);
    expect(screen.getByRole('textbox')).toBeInvalid();
  });
  it('checks and unchecks', async () => {
    render(<Checkbox>I agree</Checkbox>);
    await user.click(screen.getByText('I agree'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });
  it('has a switch role and Korean words', () => {
    render(<Presso locale="ko"><Switch aria-label="댓글 알림" defaultChecked /></Presso>);
    expect(screen.getByRole('switch', { name: '댓글 알림' })).toBeChecked();
    expect(screen.getByText('켬')).toBeInTheDocument();
  });
  it('picks one', async () => {
    const onChange = vi.fn();
    render(<Choice label="Speed" options={[{ value: 'a', label: 'Fast' }, { value: 'b', label: 'Free' }]} defaultValue="a" onChange={onChange} />);
    await user.click(screen.getByText('Free'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
  });
});

describe('Chips', () => {
  it('picks any number, and reports them in the order shown', async () => {
    const onChange = vi.fn();
    render(<Chips label="Milk" options={[{ value: 'oat', label: 'Oat' }, { value: 'soy', label: 'Soy' }]} defaultValue={['soy']} onChange={onChange} />);
    await user.click(screen.getByText('Oat'));
    expect(onChange).toHaveBeenLastCalledWith(['oat', 'soy']);
    await user.click(screen.getByText('Soy'));
    expect(onChange).toHaveBeenLastCalledWith(['oat']);
  });
});

describe('forms', () => {
  it('reset together', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <Choice label="Milk" name="m" defaultValue="a" options={[{ value: 'a', label: 'Cow' }, { value: 'b', label: 'Oat' }]} onChange={onChange} />
        <Chips label="Tastes" name="t" defaultValue={['x']} options={[{ value: 'x', label: 'Nutty' }, { value: 'y', label: 'Fruity' }]} />
        <Slider aria-label="Heat" name="h" defaultValue={20} />
        <Stepper label="Cups" name="c" defaultValue={2} />
      </form>,
    );
    const form = container.querySelector('form')!;
    const read = () => new URLSearchParams(new FormData(form) as never).toString();
    const first = read();
    expect(first).toBe('m=a&t=x&h=20&c=2');
    await user.click(screen.getByText('Oat'));
    await user.click(screen.getByText('Fruity'));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '70' } });
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(read()).toBe('m=b&t=x&t=y&h=70&c=3');
    act(() => form.reset());
    await wait(10);
    expect(read()).toBe(first);
    await user.click(screen.getByText('Oat'));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it('keep a new first value when they reset', async () => {
    const draw = (first?: 'a' | 'b') => <form><Choice label="Milk" name="m" defaultValue={first} options={[{ value: 'a', label: 'Cow' }, { value: 'b', label: 'Oat' }]} /></form>;
    const { container, rerender } = render(draw());
    for (const reset of ['by script', 'by a server action, again']) {
      await user.click(screen.getByText('Oat'));
      rerender(draw('b'));
      await act(async () => container.querySelector('form')!.reset());
      await wait(10);
      expect(screen.getByRole('radio', { name: 'Oat' }), reset).toBeChecked();
    }
  });
  it('are not given names nobody asked for', () => {
    const { container } = render(<form><Choice label="Milk" defaultValue="a" options={[{ value: 'a', label: 'Cow' }]} /></form>);
    expect([...new FormData(container.querySelector('form')!)]).toEqual([]);
  });
});

describe('every field', () => {
  const options = [{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }];
  it('shows its label, help and error, and tells screen readers', () => {
    const draw = (error?: string) => (
      <>
        <Choice label="Delivery" help="Pick one" error={error} options={options} />
        <Chips label="Tastes" help="Any number" error={error} options={options} />
        <Stepper label="Cups" help="Up to five" error={error} />
        <Slider label="Volume" help="By feel" error={error} />
        <Checkbox help="Needed" error={error}>Terms</Checkbox>
      </>
    );
    const { rerender } = render(draw());
    const controls = () => [
      screen.getByRole('radiogroup', { name: 'Delivery' }), within(screen.getByRole('group', { name: 'Tastes' })).getAllByRole('checkbox')[1]!,
      screen.getByRole('spinbutton', { name: 'Cups' }), screen.getByRole('slider', { name: 'Volume' }), screen.getByRole('checkbox', { name: 'Terms' }),
    ];
    for (const text of ['Delivery', 'Tastes', 'Cups', 'Volume']) expect(screen.getByText(text)).toHaveClass('ps-label');
    expect(controls()[0]).toHaveAccessibleDescription('Pick one');
    expect(screen.getByRole('group', { name: 'Tastes' })).toHaveAccessibleDescription('Any number');
    for (const control of controls()) expect(control).not.toHaveAttribute('aria-invalid');
    const before = controls();
    rerender(draw('Fix this'));
    expect(controls(), 'nothing is built anew').toEqual(before);
    for (const control of controls()) expect(control).toHaveAttribute('aria-invalid', 'true');
    for (const i of [0, 2, 3, 4]) expect(controls()[i]).toHaveAccessibleDescription('Fix this');
    expect(screen.queryByText('Pick one')).toBeNull();
  });
  it('keeps a name out of sight with aria-label, and asks for one', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<><Choice aria-label="Delivery" options={options} /><Stepper aria-label="Cups" /></>);
    expect(screen.getByRole('radiogroup', { name: 'Delivery' })).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Cups' })).toBeInTheDocument();
    expect(document.querySelector('.ps-label')).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    render(<Chips options={options} />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Chips needs a label'));
    warn.mockRestore();
  });
  it('can be required', async () => {
    const { container } = render(<form><Choice label="Delivery" name="ship" required options={options} /><Chips label="Tastes" name="taste" required options={options} /></form>);
    const form = container.querySelector('form')!;
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
    expect(form.checkValidity()).toBe(false);
    await user.click(screen.getByRole('radio', { name: 'C' }));
    expect(form.checkValidity(), 'chips are still empty').toBe(false);
    await user.click(screen.getByRole('checkbox', { name: 'C' }));
    expect(form.checkValidity()).toBe(true);
  });
  it('can be turned off as a whole', () => {
    render(<><Choice label="Delivery" disabled options={options} /><Chips label="Tastes" disabled options={options} /></>);
    for (const control of [...screen.getAllByRole('radio'), ...screen.getAllByRole('checkbox')]) expect(control).toBeDisabled();
  });
  it('gives a ref to what focus should land on', async () => {
    const [choice, chips, stepper] = [createRef<HTMLInputElement>(), createRef<HTMLInputElement>(), createRef<HTMLInputElement>()];
    render(<><Choice ref={choice} label="Delivery" options={options} /><Chips ref={chips} label="Tastes" options={options} /><Stepper ref={stepper} label="Cups" /></>);
    expect(choice.current, 'the first that can be chosen').toBe(screen.getByRole('radio', { name: 'B' }));
    expect(chips.current).toBe(screen.getByRole('checkbox', { name: 'B' }));
    expect(stepper.current).toBe(screen.getByRole('spinbutton'));
    await user.click(screen.getByRole('radio', { name: 'C' }));
    expect(choice.current, 'then the chosen one').toBe(screen.getByRole('radio', { name: 'C' }));
  });
});

describe('a value held by the parent', () => {
  it('can be cleared', () => {
    const options = [{ value: 'a', label: 'A' }] as const;
    const { rerender } = render(<Choice label="x" options={options} value="a" />);
    expect(screen.getByRole('radio')).toBeChecked();
    rerender(<Choice label="x" options={options} value={undefined} />);
    expect(screen.getByRole('radio')).not.toBeChecked();
    rerender(<Choice label="x" options={options} value={null} />);
    expect(screen.getByRole('radio')).not.toBeChecked();
  });
  it('keeps chips that are filtered out of sight', async () => {
    const onChange = vi.fn();
    render(<Chips label="x" options={[{ value: 'b', label: 'B' }]} value={['a']} onChange={onChange} />);
    await user.click(screen.getByText('B'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['a', 'b']);
  });
});

describe('Accordion', () => {
  it('shares a name when only one may be open', () => {
    const { container } = render(<Accordion single items={[{ title: 'A', content: '1' }, { title: 'B', content: '2' }]} />);
    const names = [...container.querySelectorAll('details')].map((el) => el.getAttribute('name'));
    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });
});

describe('Menu', () => {
  it('runs what cannot be undone only after a hold, and stays open until then', async () => {
    const remove = vi.fn();
    render(<Presso><Menu label="More" items={[{ label: 'Hold to delete', onHold: remove }]} /></Presso>);
    const button = screen.getByRole('button', { name: 'More' });
    await user.click(button);
    const item = screen.getByRole('menuitem');
    await user.click(item);
    expect(remove).not.toHaveBeenCalled();
    expect(item).toBeInTheDocument();
    fireEvent.keyDown(item, { key: 'Enter' });
    await wait(1000);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveFocus();
    expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true }), 'the same press does not open it again').toBe(false);
    fireEvent.keyUp(button, { key: 'Enter' });
  });
  const setup = () => {
    const pick = vi.fn();
    render(<><Menu label="More" items={[{ label: 'Edit', onSelect: () => pick('edit') }, { label: 'Lock', onSelect: () => pick('lock'), disabled: true }, { label: 'Share', onSelect: () => pick('share') }]} /><p>outside</p></>);
    return { pick, button: screen.getByRole('button', { name: 'More' }) };
  };
  it('opens on its first item, skips disabled ones, and gives focus back', async () => {
    const { pick, button } = setup();
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(pick).toHaveBeenCalledExactlyOnceWith('share');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveFocus();
  });
  it('closes on Escape and on a press outside', async () => {
    const { button } = setup();
    await user.click(button);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(button);
    await user.click(screen.getByText('outside'));
    expect(screen.queryByRole('menu')).toBeNull();
  });
  it('finds an item by its first letter, and opens upwards from the last', async () => {
    const { button } = setup();
    button.focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.keyboard('e');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
  });
  it('does nothing for a disabled item', async () => {
    const { pick, button } = setup();
    await user.click(button);
    await user.click(screen.getByRole('menuitem', { name: 'Lock' }));
    expect(pick).not.toHaveBeenCalled();
  });
});

describe('Tabs', () => {
  it('moves with arrow keys and skips disabled tabs', async () => {
    render(<Tabs label="Orders" tabs={[{ id: 'a', label: 'All', content: 'one' }, { id: 'b', label: 'Off', content: 'two', disabled: true }, { id: 'c', label: 'Done', content: 'three' }]} />);
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Done' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('three');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('one');
  });
});

describe('Tabs that come and go', () => {
  it('stays on the open one when another is added in front', () => {
    const [a, b] = [{ id: 'a', label: 'A', content: <input aria-label="Note" /> }, { id: 'b', label: 'B', content: 'two' }];
    const { rerender } = render(<Tabs label="x" tabs={[a, b]} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'typed' } });
    rerender(<Tabs label="x" tabs={[{ id: 'pinned', label: 'Pinned', content: 'new' }, a, b]} />);
    expect(screen.getByRole('textbox')).toHaveValue('typed');
    rerender(<Tabs label="x" tabs={[{ ...a, disabled: true }, b]} />);
    expect(screen.getByRole('textbox')).toHaveValue('typed');
  });
  it('always shows one', () => {
    const { rerender } = render(<Tabs label="x" tabs={[]} />);
    rerender(<Tabs label="x" tabs={[{ id: 'a', label: 'A', content: 'one' }, { id: 'b', label: 'B', content: 'two' }]} />);
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
    rerender(<Tabs label="x" tabs={[{ id: 'b', label: 'B', content: 'two' }]} />);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('two');
    expect(screen.getByRole('tab')).toHaveAttribute('tabindex', '0');
  });
});

describe('numbers', () => {
  it('steps in clean decimals, from what is in the box', async () => {
    const onChange = vi.fn();
    render(<Stepper label="Weight" defaultValue={0.1} step={0.1} min={0.1} max={9} onChange={onChange} />);
    const box = screen.getByRole('spinbutton');
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onChange).toHaveBeenLastCalledWith(0.3);
    await user.clear(box);
    await user.type(box, '5');
    expect(onChange, 'a good number counts at once').toHaveBeenLastCalledWith(5);
    await user.keyboard('{ArrowUp}');
    expect(box).toHaveValue('5.1');
    await user.clear(box);
    await user.type(box, '99');
    expect(onChange, 'one that is out of range waits').toHaveBeenLastCalledWith(9);
    await user.clear(box);
    await user.tab();
    expect(box, 'and an empty box goes back to what it was').toHaveValue('5.1');
  });
  it('starts inside its own limits', () => {
    render(<Stepper label="Cups" min={1} />);
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
  });
  it('stops at the ends', async () => {
    const onChange = vi.fn();
    render(<Stepper label="Cups" defaultValue={2} max={3} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    expect(screen.getByRole('spinbutton')).toHaveValue('3');
    await user.clear(screen.getByRole('spinbutton'));
    await user.type(screen.getByRole('spinbutton'), '99{Enter}');
    expect(screen.getByRole('spinbutton')).toHaveValue('3');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it('speaks the formatted value', () => {
    render(<Slider aria-label="Volume" defaultValue={40} format={(v) => `${v}%`} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '40%');
  });
  it('never looks finished before it is', () => {
    const { container } = render(<Progress label="Upload" value={99} />);
    expect(container.querySelectorAll('[data-on]')).toHaveLength(11);
  });
});

describe('Calendar', () => {
  it('moves by week across months, and picks', async () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue={new Date(2026, 0, 28)} onChange={onChange} />);
    screen.getByRole('button', { name: /^28, .*January 2026$/ }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /^4, .*February 2026$/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onChange.mock.calls[0]![0]).toEqual(new Date(2026, 1, 4));
  });
  it('keeps PageDown inside a shorter month', async () => {
    render(<Calendar defaultValue={new Date(2026, 0, 31)} />);
    screen.getByRole('button', { name: /^31, .*January 2026$/ }).focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: /^28, .*February 2026$/ })).toHaveFocus();
  });
  it('follows a value from outside, and can be cleared', () => {
    const { rerender } = render(<Calendar value={new Date(2026, 0, 5)} />);
    rerender(<Calendar value={new Date(2026, 4, 20)} />);
    expect(screen.getByRole('button', { name: /^20, .*May 2026$/, pressed: true })).toBeInTheDocument();
    rerender(<Calendar value={undefined} />);
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
  });
  it('opens where a day can be picked', () => {
    render(<Calendar min={new Date(2099, 2, 3)} />);
    expect(screen.getByRole('group')).toHaveAccessibleName('March 2099');
  });
  it('takes an invalid date as nothing chosen', () => {
    const { rerender } = render(<Calendar value={new Date(2026, 0, 5)} />);
    rerender(<Calendar value={new Date('')} />);
    expect(screen.getByRole('group')).toHaveAccessibleName('January 2026');
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
    render(<Calendar defaultValue={new Date('')} />);
  });
  it('does not read the clock on a server', () => {
    const now = vi.fn();
    const Real = Date;
    vi.stubGlobal('Date', class extends Real { constructor(...args: []) { super(...args); if (!args.length) now(); } });
    renderToString(<Calendar />);
    vi.unstubAllGlobals();
    expect(now).not.toHaveBeenCalled();
  });
  it('takes over server HTML drawn on another day', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 31, 23) });
    const box = document.createElement('div');
    box.innerHTML = renderToString(<Calendar min={new Date()} />);
    document.body.append(box);
    vi.setSystemTime(new Date(2027, 0, 1, 9));
    const problems: unknown[] = [];
    const root = hydrateRoot(box, <Calendar min={new Date()} />, { onRecoverableError: (e) => problems.push(e) });
    await wait(50);
    expect(problems).toEqual([]);
    expect(error.mock.calls.map((c) => c.join(' ').slice(0, 600))).toEqual([]);
    expect(box).toHaveTextContent('January 2027');
    act(() => root.unmount());
    box.remove();
    vi.useRealTimers();
    error.mockRestore();
  });
  it('blocks days outside the range', async () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue={new Date(2026, 0, 15)} min={new Date(2026, 0, 10, 18)} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /^9, .*January 2026$/ }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /^10, .*January 2026$/ }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Dialog', () => {
  function Demo({ onClose = () => {}, dismissible = true }) {
    const [open, setOpen] = useState(true);
    return <Dialog open={open} dismissible={dismissible} onClose={() => { setOpen(false); onClose(); }} title="Leave?" actions={<Button>Stay</Button>}>Your draft is not saved.</Dialog>;
  }
  it('is named and described', () => {
    render(<Demo />);
    const dialog = screen.getByRole('dialog', { name: 'Leave?' });
    expect(dialog).toHaveAccessibleDescription('Your draft is not saved.');
    expect(within(dialog).getByRole('button')).toBeInTheDocument();
  });
  it.each([[true, 1], [false, 0]])('Escape with dismissible=%s closes it %i times', (dismissible, times) => {
    const onClose = vi.fn();
    render(<Demo onClose={onClose} dismissible={dismissible} />);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(times);
  });
});

describe('pressing at once after something closed', () => {
  it('works in tests, which press everything in one place without a pause', async () => {
    const save = vi.fn();
    render(<Presso><Menu label="More" items={[{ label: 'Edit' }]} /><button onClick={save}>Save</button></Presso>);
    await userEvent.click(screen.getByRole('button', { name: 'More' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(save).toHaveBeenCalledOnce();
  });
});

describe('Dialog, a way out', () => {
  it('has a close button when there is nothing to decide, and keeps it out of its name', async () => {
    const onClose = vi.fn();
    render(<Presso locale="ko"><Dialog open onClose={onClose} title="원두 이야기">볶은 지 2주</Dialog></Presso>);
    const dialog = screen.getByRole('dialog', { name: '원두 이야기' });
    await userEvent.click(within(dialog).getByRole('button', { name: '닫기' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
  it.each([
    ['actions are there', { actions: <button>Save</button> }],
    ['an answer is needed', { dismissible: false }],
    ['it is turned off', { closeButton: false }],
  ])('has none when %s', (_, props) => {
    render(<Dialog open onClose={() => {}} title="Hi" {...props} />);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });
  it('marks a field with autoFocus for the dialog, and only there', () => {
    render(<><Input aria-label="In a page" autoFocus /><Dialog open onClose={() => {}} title="Hi"><Input aria-label="In a dialog" autoFocus /></Dialog></>);
    expect(screen.getByRole('textbox', { name: 'In a dialog' })).toHaveAttribute('autofocus');
    expect(screen.getByRole('textbox', { name: 'In a page', hidden: true })).not.toHaveAttribute('autofocus');
  });
  it('can have one beside actions', () => {
    render(<Dialog open closeButton onClose={() => {}} title="Hi" actions={<button>Save</button>} />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });
  it('closes on Escape but not on a press outside with dismissible="escape"', () => {
    const onClose = vi.fn();
    render(<Dialog open dismissible="escape" onClose={onClose} title="Draft" />);
    const dialog = screen.getByRole('dialog');
    fireEvent.pointerDown(dialog, { clientX: -50, clientY: -50 });
    fireEvent.click(dialog, { clientX: -50, clientY: -50 });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Dialog, closed by something else', () => {
  it('does not mistake a file picker for itself', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Upload"><input type="file" aria-label="File" /></Dialog>);
    fireEvent(screen.getByLabelText('File'), new Event('cancel', { bubbles: true, cancelable: true }));
    expect(onClose).not.toHaveBeenCalled();
  });
  it('tells the parent when the browser closes it', () => {
    const onClose = vi.fn();
    render(<Dialog open dismissible={false} onClose={onClose} title="Answer" />);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    dialog.open = false;
    fireEvent(dialog, new Event('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('comes back when it was forced shut without an answer', () => {
    const onClose = vi.fn();
    render(<Dialog open dismissible={false} onClose={onClose} title="Answer" />);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    fireEvent(dialog, new Event('cancel', { cancelable: false }));
    dialog.open = false;
    fireEvent(dialog, new Event('close'));
    expect(onClose).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
  });
  it('takes a ref and still opens', () => {
    const ref = createRef<HTMLDialogElement>();
    render(<Dialog ref={ref} open onClose={() => {}} title="Hi" />);
    expect(ref.current?.open).toBe(true);
  });
});

describe('toast', () => {
  it('stays while its button has focus, then gives focus back', async () => {
    const undo = vi.fn();
    render(<button>Before</button>);
    screen.getByText('Before').focus();
    toast('Deleted', { duration: 60, action: { label: 'Undo', onClick: undo } });
    await wait(70);
    act(() => screen.getByText('Undo').focus());
    await wait(150);
    expect(screen.getByText('Undo')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Before')).toHaveFocus();
  });
  it('can stay for good', async () => {
    toast('Offline', { duration: Infinity });
    expect(screen.getByRole('status'), 'a status goes in empty, so that screen readers hear it change').toBeEmptyDOMElement();
    await wait(120);
    expect(screen.getByRole('status')).toHaveTextContent('Offline');
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
  afterEach(() => document.querySelectorAll('.ps-toast').forEach((el) => el.remove()));
  it('takes the theme it is called from', () => {
    render(<Presso theme="roast" data-testid="root" />);
    toast('hi');
    expect(screen.getByTestId('root')).toContainElement(document.querySelector('.ps-toast'));
  });
  it('replaces the last one and shows text as text', async () => {
    toast('one');
    const close = toast('<b>two</b>');
    expect(document.querySelectorAll('.ps-toast')).toHaveLength(1);
    await wait(70);
    expect(screen.getByRole('status')).toHaveTextContent('<b>two</b>');
    close();
    expect(document.querySelector('.ps-toast')).toBeNull();
  });
});

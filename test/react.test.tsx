import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion, Button, Calendar, Checkbox, Chips, Choice, Dialog, Input, Menu, Presso, Progress, Slider, Stepper, Switch, Tabs, blendScript, readBlend, saveBlend, toast,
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

describe('Accordion', () => {
  it('shares a name when only one may be open', () => {
    const { container } = render(<Accordion single items={[{ title: 'A', content: '1' }, { title: 'B', content: '2' }]} />);
    const names = [...container.querySelectorAll('details')].map((el) => el.getAttribute('name'));
    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });
});

describe('Menu', () => {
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

describe('numbers', () => {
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

describe('toast', () => {
  afterEach(() => document.querySelectorAll('.ps-toast').forEach((el) => el.remove()));
  it('takes the theme it is called from', () => {
    render(<Presso theme="roast" data-testid="root" />);
    toast('hi');
    expect(screen.getByTestId('root')).toContainElement(document.querySelector('.ps-toast'));
  });
  it('replaces the last one and shows text as text', () => {
    toast('one');
    const close = toast('<b>two</b>');
    expect(document.querySelectorAll('.ps-toast')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('<b>two</b>');
    close();
    expect(document.querySelector('.ps-toast')).toBeNull();
  });
});

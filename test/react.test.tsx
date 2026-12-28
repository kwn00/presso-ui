import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, Calendar, Checkbox, Choice, Dialog, Input, Presso, Progress, Slider, Stepper, Switch, Tabs, toast } from '@presso-ui/react';

const user = userEvent.setup();
const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));

describe('Presso', () => {
  it('puts the blend on the root', () => {
    render(<Presso theme="roast" press="click" height="low" density="compact" data-testid="root" />);
    const root = screen.getByTestId('root');
    expect(root).toHaveAttribute('data-ps-theme', 'roast');
    expect(root).toHaveAttribute('data-ps-density', 'compact');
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
  it('replaces the last one and shows text as text', () => {
    toast('one');
    const close = toast('<b>two</b>');
    expect(document.querySelectorAll('.ps-toast')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('<b>two</b>');
    close();
    expect(document.querySelector('.ps-toast')).toBeNull();
  });
});

import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const handlers = { onReply: jest.fn(), onReact: jest.fn(), onEdit: jest.fn(), onDelete: jest.fn() };
const props: MessageProps = { message, own: true, timeZone: 'UTC', ...handlers };
const root = (container: HTMLElement) => container.querySelector('.mantine-Message-root')!;
const bar = (container: HTMLElement) => container.querySelector('.mantine-Message-actions')!;
const items = () => screen.getAllByRole('menuitem').map((item) => item.textContent);
const noMenu = () => expect(screen.queryByRole('menu')).not.toBeInTheDocument();
const matchMedia = window.matchMedia;

function longPress(element: Element) {
  jest.useFakeTimers();
  fireEvent.mouseDown(element);
  act(() => jest.advanceTimersByTime(500));
  fireEvent.mouseUp(element);
  jest.useRealTimers();
}

function setTouchScreen() {
  window.matchMedia = ((query: string) => ({
    ...matchMedia(query),
    matches: query === '(hover: none)',
  })) as typeof window.matchMedia;
}

describe('Message actions on touch', () => {
  afterEach(() => {
    window.matchMedia = matchMedia;
    jest.useRealTimers();
  });

  it('folds the bar into one menu with actionsDisplay="menu": every action is an item', async () => {
    const { container } = render(<Message {...props} actionsDisplay="menu" />);
    expect(root(container)).toHaveAttribute('data-actions-display', 'menu');
    expect(bar(container)).toHaveAttribute('data-display', 'menu');
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))
    ).toEqual(['More actions']);

    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await screen.findByRole('menu');
    expect(items()).toEqual([
      'Reply',
      '👍',
      '❤️',
      '😂',
      '😮',
      '😢',
      '🙏',
      'Copy',
      'Edit',
      'Delete',
    ]);

    await userEvent.click(screen.getByRole('menuitem', { name: 'Reply' }));
    expect(handlers.onReply).toHaveBeenCalledWith(message);
    noMenu();
  });

  it('opens the menu on a long press of the message, and on its context menu', async () => {
    const { container } = render(<Message {...props} actionsDisplay="menu" />);
    longPress(screen.getByText('Launch is on'));
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'More actions' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    await userEvent.keyboard('{Escape}');
    noMenu();
    expect(fireEvent.contextMenu(root(container))).toBe(false);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('opens the menu on a long touch, and keeps the mouse events that follow a touch away', async () => {
    render(<Message {...props} actionsDisplay="menu" />);
    const text = screen.getByText('Launch is on');
    expect(fireEvent.touchEnd(text)).toBe(true);

    jest.useFakeTimers();
    fireEvent.touchStart(text, { touches: [{ clientX: 10, clientY: 10 }] });
    act(() => jest.advanceTimersByTime(500));
    expect(fireEvent.touchEnd(text)).toBe(false);
    jest.useRealTimers();
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('keeps the bar, and the long press and the context menu to the app, with actionsDisplay="bar" and a pointer that hovers', () => {
    const { container } = render(<Message {...props} actionsDisplay="bar" />);
    expect(root(container)).toHaveAttribute('data-actions-display', 'bar');
    expect(root(container)).not.toHaveAttribute('data-long-press');
    expect(bar(container)).toHaveAttribute('data-display', 'bar');
    longPress(screen.getByText('Launch is on'));
    expect(fireEvent.contextMenu(root(container))).toBe(true);
    noMenu();
    expect(bar(container)).not.toHaveAttribute('data-opened');
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
  });

  it('shows the bar of actionsDisplay="bar" on a long press where nothing hovers, and hides it on a press outside', async () => {
    setTouchScreen();
    const { container } = render(
      <>
        <Message {...props} actionsDisplay="bar" />
        <button type="button">Outside</button>
      </>
    );
    expect(root(container)).toHaveAttribute('data-long-press', 'true');
    expect(bar(container)).not.toHaveAttribute('data-opened');

    longPress(screen.getByText('Launch is on'));
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
    noMenu();

    await userEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(bar(container)).toHaveAttribute('data-opened', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(bar(container)).not.toHaveAttribute('data-opened');

    expect(fireEvent.contextMenu(root(container))).toBe(false);
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
  });

  it('leaves the row under an assistant answer as it is where nothing hovers: no long press', () => {
    setTouchScreen();
    const { container } = render(
      <Message {...props} own={false} message={{ ...message, role: 'assistant' }} />
    );
    expect(root(container)).not.toHaveAttribute('data-long-press');
    longPress(screen.getByText('Launch is on'));
    expect(bar(container)).not.toHaveAttribute('data-opened');
  });

  it('keeps a bar that defaultActionsOpened opened where a pointer hovers open on a press outside', async () => {
    const onChange = jest.fn();
    const { container } = render(
      <Message
        {...props}
        actionsDisplay="bar"
        defaultActionsOpened
        onActionsOpenedChange={onChange}
      />
    );
    await userEvent.click(document.body);
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('calls onLongPress with the message instead of opening the actions, with either display', async () => {
    const onLongPress = jest.fn();
    const { container, rerender } = render(
      <Message {...props} actionsDisplay="menu" onLongPress={onLongPress} />
    );
    expect(root(container)).toHaveAttribute('data-long-press', 'true');
    expect(root(container)).not.toHaveAttribute('onlongpress');
    longPress(screen.getByText('Launch is on'));
    expect(onLongPress).toHaveBeenCalledWith(message);
    noMenu();

    rerender(<Message {...props} actionsDisplay="bar" onLongPress={onLongPress} />);
    longPress(screen.getByText('Launch is on'));
    expect(onLongPress).toHaveBeenCalledTimes(2);
    expect(bar(container)).not.toHaveAttribute('data-opened');
    expect(fireEvent.contextMenu(root(container))).toBe(true);
  });

  it('keeps the context menu that a long touch brings away with onLongPress, and still opens the menu with a mouse', async () => {
    const onLongPress = jest.fn();
    setTouchScreen();
    const { container, rerender } = render(<Message {...props} onLongPress={onLongPress} />);
    expect(fireEvent.contextMenu(root(container))).toBe(false);
    noMenu();
    expect(onLongPress).not.toHaveBeenCalled();

    window.matchMedia = matchMedia;
    rerender(<Message {...props} key="mouse" actionsDisplay="menu" onLongPress={onLongPress} />);
    expect(fireEvent.contextMenu(root(container))).toBe(false);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('does not call onLongPress on a message that is edited or was deleted', () => {
    const onLongPress = jest.fn();
    const { container } = render(
      <Message {...props} message={{ ...message, deleted: true }} onLongPress={onLongPress} />
    );
    expect(root(container)).not.toHaveAttribute('data-long-press');
    longPress(screen.getByText('Message deleted'));
    expect(onLongPress).not.toHaveBeenCalled();
  });

  it('is a menu by default where nothing hovers, but not under an assistant answer', async () => {
    const { container, rerender } = render(<Message {...props} />);
    expect(root(container)).toHaveAttribute('data-actions-display', 'auto');
    expect(bar(container)).toHaveAttribute('data-display', 'bar');

    setTouchScreen();
    rerender(<Message {...props} key="touch" />);
    expect(bar(container)).toHaveAttribute('data-display', 'menu');
    longPress(screen.getByText('Launch is on'));
    expect(await screen.findByRole('menu')).toBeInTheDocument();

    rerender(<Message {...props} key="answer" message={{ ...message, role: 'assistant' }} />);
    expect(bar(container)).toHaveAttribute('data-display', 'bar');
  });

  it('opens nothing on a long press of a message that is edited or was deleted', async () => {
    const { rerender } = render(<Message {...props} actionsDisplay="menu" />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    longPress(screen.getByRole('textbox'));
    await userEvent.keyboard('{Escape}');
    noMenu();
    expect(screen.getByRole('button', { name: 'More actions' })).toHaveFocus();

    rerender(<Message {...props} actionsDisplay="menu" message={{ ...message, deleted: true }} />);
    longPress(screen.getByText('Message deleted'));
    rerender(<Message {...props} actionsDisplay="menu" />);
    noMenu();
  });

  it('opens and closes the actions from code with actionsOpened, and asks to close through onActionsOpenedChange', async () => {
    const onChange = jest.fn();
    const controlled = { ...props, onActionsOpenedChange: onChange };
    const { container, rerender } = render(
      <Message {...controlled} actionsDisplay="menu" actionsOpened={false} />
    );
    noMenu();

    rerender(<Message {...controlled} actionsDisplay="menu" actionsOpened />);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    rerender(<Message {...controlled} actionsDisplay="menu" actionsOpened={false} />);
    noMenu();
    longPress(screen.getByText('Launch is on'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    noMenu();

    rerender(<Message {...controlled} actionsDisplay="bar" actionsOpened={false} />);
    expect(bar(container)).not.toHaveAttribute('data-opened');
    rerender(<Message {...controlled} actionsDisplay="bar" actionsOpened />);
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
  });

  it('listens for a press outside only while the bar of a touch screen is open', async () => {
    setTouchScreen();
    const add = jest.spyOn(document, 'addEventListener');
    const outside = () => add.mock.calls.filter(([type]) => type === 'mousedown').length;
    const { container } = render(<Message {...props} actionsDisplay="bar" />);
    const before = outside();
    await userEvent.click(document.body);
    expect(outside()).toBe(before);

    longPress(screen.getByText('Launch is on'));
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
    expect(outside()).toBe(before + 1);
    add.mockRestore();
  });

  it('renders custom children of Message.Actions as the items of the menu', async () => {
    render(
      <Message {...props} actionsDisplay="menu">
        <Message.Body />
        <Message.Actions>
          <Message.Action label="Forward" />
          <Message.DeleteAction />
        </Message.Actions>
      </Message>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await screen.findByRole('menu');
    expect(items()).toEqual(['Forward', 'Delete']);
  });
});

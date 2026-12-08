import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const handlers = { onReply: jest.fn(), onReact: jest.fn(), onEdit: jest.fn(), onDelete: jest.fn() };
const props: TestMessageProps = { message, own: true, timeZone: 'UTC', ...handlers };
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

  it('folds the bar into one menu with display="menu": every action is an item', async () => {
    const { container } = render(<TestMessage {...props} actions={{ display: 'menu' }} />);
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
    const { container } = render(<TestMessage {...props} actions={{ display: 'menu' }} />);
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
    render(<TestMessage {...props} actions={{ display: 'menu' }} />);
    const text = screen.getByText('Launch is on');
    expect(fireEvent.touchEnd(text)).toBe(true);

    jest.useFakeTimers();
    fireEvent.touchStart(text, { touches: [{ clientX: 10, clientY: 10 }] });
    act(() => jest.advanceTimersByTime(500));
    expect(fireEvent.touchEnd(text)).toBe(false);
    jest.useRealTimers();
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('keeps the bar, and the long press and the context menu to the app, with display="bar" and a pointer that hovers', () => {
    const { container } = render(<TestMessage {...props} actions={{ display: 'bar' }} />);
    expect(root(container)).toHaveAttribute('data-actions-display', 'bar');
    expect(root(container)).not.toHaveAttribute('data-long-press');
    expect(bar(container)).toHaveAttribute('data-display', 'bar');
    longPress(screen.getByText('Launch is on'));
    expect(fireEvent.contextMenu(root(container))).toBe(true);
    noMenu();
    expect(bar(container)).not.toHaveAttribute('data-opened');
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
  });

  it('shows the bar of display="bar" on a long press where nothing hovers, and hides it on a press outside', async () => {
    setTouchScreen();
    const { container } = render(
      <>
        <TestMessage {...props} actions={{ display: 'bar' }} />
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
      <TestMessage {...props} own={false} message={{ ...message, role: 'assistant' }} />
    );
    expect(root(container)).not.toHaveAttribute('data-long-press');
    longPress(screen.getByText('Launch is on'));
    expect(bar(container)).not.toHaveAttribute('data-opened');
  });

  it('keeps a bar that defaultOpened opened where a pointer hovers open on a press outside', async () => {
    const onChange = jest.fn();
    const { container } = render(
      <TestMessage
        {...props}
        actions={{ display: 'bar', defaultOpened: true, onOpenedChange: onChange }}
      />
    );
    await userEvent.click(document.body);
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('picks the message on a long press and the context menu with withSelection, instead of opening the actions', async () => {
    const onSelectionChange = jest.fn();
    const selection = { withSelection: true, onSelectionChange };
    const { container, rerender } = render(
      <TestMessage {...props} {...selection} actions={{ display: 'menu' }} />
    );
    expect(root(container)).toHaveAttribute('data-long-press', 'true');
    longPress(screen.getByText('Launch is on'));
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);
    noMenu();

    rerender(<TestMessage {...props} {...selection} actions={{ display: 'bar' }} />);
    expect(fireEvent.contextMenu(root(container))).toBe(false);
    expect(bar(container)).not.toHaveAttribute('data-opened');
    noMenu();
  });

  it('keeps the context menu that a long touch brings away with withSelection', () => {
    const onSelectionChange = jest.fn();
    setTouchScreen();
    const { container } = render(
      <TestMessage {...props} withSelection onSelectionChange={onSelectionChange} />
    );
    expect(fireEvent.contextMenu(root(container))).toBe(false);
    noMenu();
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('picks nothing on a long press of a message that was deleted', () => {
    const onSelectionChange = jest.fn();
    const { container } = render(
      <TestMessage
        {...props}
        message={{ ...message, deleted: true }}
        withSelection
        onSelectionChange={onSelectionChange}
      />
    );
    expect(root(container)).not.toHaveAttribute('data-long-press');
    longPress(screen.getByText('Message deleted'));
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it('gives a system message no long press and no context menu, also with withSelection', () => {
    const { container } = render(
      <TestMessage
        {...props}
        own={false}
        message={{ ...message, role: 'system' }}
        withSelection
        actions={{ display: 'menu' }}
      />
    );
    expect(root(container)).not.toHaveAttribute('data-long-press');
    expect(fireEvent.contextMenu(root(container))).toBe(true);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a menu by default where nothing hovers, but not under an assistant answer', async () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    expect(root(container)).toHaveAttribute('data-actions-display', 'auto');
    expect(bar(container)).toHaveAttribute('data-display', 'bar');

    setTouchScreen();
    rerender(<TestMessage {...props} key="touch" />);
    expect(bar(container)).toHaveAttribute('data-display', 'menu');
    longPress(screen.getByText('Launch is on'));
    expect(await screen.findByRole('menu')).toBeInTheDocument();

    rerender(<TestMessage {...props} key="answer" message={{ ...message, role: 'assistant' }} />);
    expect(bar(container)).toHaveAttribute('data-display', 'bar');
  });

  it('opens nothing on a long press of a message that is edited or was deleted', async () => {
    const { rerender } = render(<TestMessage {...props} actions={{ display: 'menu' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    longPress(screen.getByRole('textbox'));
    await userEvent.keyboard('{Escape}');
    noMenu();
    expect(screen.getByRole('button', { name: 'More actions' })).toHaveFocus();

    rerender(
      <TestMessage
        {...props}
        actions={{ display: 'menu' }}
        message={{ ...message, deleted: true }}
      />
    );
    longPress(screen.getByText('Message deleted'));
    rerender(<TestMessage {...props} actions={{ display: 'menu' }} />);
    noMenu();
  });

  it('opens and closes the actions from code with opened, and asks to close through onOpenedChange', async () => {
    const onChange = jest.fn();
    const actions = (display: 'menu' | 'bar', opened: boolean) => ({
      display,
      opened,
      onOpenedChange: onChange,
    });
    const { container, rerender } = render(
      <TestMessage {...props} actions={actions('menu', false)} />
    );
    noMenu();

    rerender(<TestMessage {...props} actions={actions('menu', true)} />);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    rerender(<TestMessage {...props} actions={actions('menu', false)} />);
    noMenu();
    longPress(screen.getByText('Launch is on'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    noMenu();

    rerender(<TestMessage {...props} actions={actions('bar', false)} />);
    expect(bar(container)).not.toHaveAttribute('data-opened');
    rerender(<TestMessage {...props} actions={actions('bar', true)} />);
    expect(bar(container)).toHaveAttribute('data-opened', 'true');
  });

  it('listens for a press outside only while the bar of a touch screen is open', async () => {
    setTouchScreen();
    const add = jest.spyOn(document, 'addEventListener');
    const outside = () => add.mock.calls.filter(([type]) => type === 'mousedown').length;
    const { container } = render(<TestMessage {...props} actions={{ display: 'bar' }} />);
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
      <TestMessage {...props} actions={{ display: 'menu' }}>
        <Message.Body />
        <Message.Actions>
          <Message.Action label="Forward" />
          <Message.DeleteAction />
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await screen.findByRole('menu');
    expect(items()).toEqual(['Forward', 'Delete']);
  });
});

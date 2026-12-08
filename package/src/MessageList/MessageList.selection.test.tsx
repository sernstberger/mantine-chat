import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useEffect } from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import { MessageList, type MessageListItem } from './MessageList';
import type { MessageListStore } from './use-message-list';
import { useMessageListItem } from './MessageList.context';

const note = (id: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
  ...extra,
});

const messages = [note('a'), note('b'), note('c')];
const setup = (props: Partial<TestListProps> = {}) =>
  render(<TestList messages={messages} timeZone="UTC" {...props} />, {
    wrapper: MantineProvider,
  });
const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const message = (id: string) => item(id).querySelector<HTMLElement>('.mantine-Message-root')!;
const press = (keys: string) => userEvent.keyboard(keys);
const selected = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-selected]')).map(
    (element) => element.closest<HTMLElement>('[data-message-id]')!.dataset.messageId
  );

function longPress(element: Element) {
  jest.useFakeTimers();
  fireEvent.mouseDown(element);
  act(() => jest.advanceTimersByTime(500));
  fireEvent.mouseUp(element);
  jest.useRealTimers();
}

describe('MessageList selection', () => {
  it('marks the messages in selectedIds as selected, and the root while any is', () => {
    const { container, rerender } = setup({ withSelection: true, selectedIds: ['b'] });
    const root = container.querySelector('.mantine-MessageList-root');
    expect(message('a')).not.toHaveAttribute('data-selected');
    expect(message('b')).toHaveAttribute('data-selected', 'true');
    expect(root).toHaveAttribute('data-selecting', 'true');

    rerender(<TestList messages={messages} timeZone="UTC" withSelection selectedIds={[]} />);
    expect(message('b')).not.toHaveAttribute('data-selected');
    expect(root).not.toHaveAttribute('data-selecting');
  });

  it('says to renderMessage whether the message is selected', () => {
    const renderMessage = jest.fn(({ message: entry }: MessageListItem) => <span>{entry.id}</span>);
    setup({ withSelection: true, defaultSelectedIds: ['c'], renderMessage });
    expect(renderMessage).toHaveBeenCalledWith(
      expect.objectContaining({ message: messages[0], selected: false })
    );
    expect(renderMessage).toHaveBeenCalledWith(
      expect.objectContaining({ message: messages[2], selected: true })
    );
  });

  it('picks and drops the message that has focus with Space, with withSelection', async () => {
    const onSelectionChange = jest.fn();
    const { rerender } = setup({ withSelection: true, onSelectionChange });
    await userEvent.tab();
    await press(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['c']);

    rerender(
      <TestList
        messages={messages}
        timeZone="UTC"
        withSelection
        selectedIds={['a', 'c']}
        onSelectionChange={onSelectionChange}
      />
    );
    await press(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a']);
    await press('{ArrowUp} ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a', 'c', 'b']);
  });

  it('picks with a long press and the context menu, then a press picks or drops, and Escape ends it', async () => {
    const onReply = jest.fn();
    setup({ withSelection: true, onReply });
    longPress(screen.getByText('note b'));
    expect(selected()).toEqual(['b']);
    expect(screen.queryByRole('menu')).toBeNull();

    longPress(screen.getByText('note b'));
    fireEvent.contextMenu(screen.getByText('note c'));
    expect(selected()).toEqual(['b', 'c']);

    await userEvent.click(screen.getByText('note a'));
    expect(selected()).toEqual(['a', 'b', 'c']);
    await userEvent.click(screen.getByText('note b'));
    expect(selected()).toEqual(['a', 'c']);

    await press('{Escape}');
    expect(selected()).toEqual([]);
    await userEvent.click(screen.getByText('note a'));
    expect(selected()).toEqual([]);
    await press('{Escape}');
    expect(onReply).not.toHaveBeenCalled();
  });

  it('leaves Space, the long press and a press alone without withSelection, and Space on a control', async () => {
    const onSelectionChange = jest.fn();
    const onClick = jest.fn();
    const renderMessage = ({ message: entry }: MessageListItem) => (
      <button type="button" onClick={onClick}>{`Open ${entry.id}`}</button>
    );
    const { rerender } = setup({ selectedIds: ['a'], onSelectionChange });
    await userEvent.tab();
    await press(' ');
    longPress(screen.getByText('note b'));
    await userEvent.click(screen.getByText('note b'));
    expect(onSelectionChange).not.toHaveBeenCalled();

    rerender(
      <TestList
        messages={messages}
        renderMessage={renderMessage}
        withSelection
        onSelectionChange={onSelectionChange}
      />
    );
    await press('{Enter}');
    expect(screen.getByRole('button', { name: 'Open b' })).toHaveFocus();
    await press(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it('keeps the selection in the store, which the app can set', () => {
    const storeRef = React.createRef<MessageListStore>();
    setup({ withSelection: true, storeRef });
    act(() => storeRef.current!.setSelectedIds(['a', 'b']));
    expect(storeRef.current!.selectedIds).toEqual(['a', 'b']);
    expect(selected()).toEqual(['a', 'b']);
  });
});

describe('MessageList keys of a message', () => {
  function Keyed({ id, onKeyDown }: { id: string; onKeyDown?: React.KeyboardEventHandler }) {
    const listItem = useMessageListItem()!;
    useEffect(() => {
      listItem.setKeyDown(onKeyDown);
      return () => listItem.setKeyDown(undefined);
    }, [listItem, onKeyDown]);
    return <button type="button">{`Open ${id}`}</button>;
  }

  it('gives the keys pressed on the message that has focus to the handler the message set', async () => {
    const onKeyDown = jest.fn();
    setup({ renderMessage: ({ message: entry }) => <Keyed id={entry.id} onKeyDown={onKeyDown} /> });
    await userEvent.tab();
    await press('x');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown.mock.calls[0][0].key).toBe('x');
    expect(onKeyDown.mock.calls[0][0].target).toBe(item('c'));

    await press('{ArrowUp}');
    expect(item('b')).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  it('does not get the keys of the controls inside the message, and none without a handler', async () => {
    const onKeyDown = jest.fn();
    const { rerender } = setup({
      renderMessage: ({ message: entry }) => <Keyed id={entry.id} onKeyDown={onKeyDown} />,
    });
    await userEvent.tab();
    await press('{Enter}');
    onKeyDown.mockClear();
    expect(screen.getByRole('button', { name: 'Open c' })).toHaveFocus();
    await press('x');
    expect(onKeyDown).not.toHaveBeenCalled();

    rerender(
      <TestList
        messages={messages}
        renderMessage={({ message: entry }) => <Keyed id={entry.id} />}
      />
    );
    await press('{Escape}x{ArrowUp}');
    expect(item('b')).toHaveFocus();
  });

  it('keeps a key from the list when the handler stops it', async () => {
    const onSelectionChange = jest.fn();
    const onKeyDown = (event: React.KeyboardEvent) => event.stopPropagation();
    setup({
      withSelection: true,
      onSelectionChange,
      renderMessage: ({ message: entry }) => <Keyed id={entry.id} onKeyDown={onKeyDown} />,
    });
    await userEvent.tab();
    await press('{ArrowUp} ');
    expect(item('c')).toHaveFocus();
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});

describe('MessageList groups', () => {
  it('starts a new group with a reply: it is not continued, and the one before ends its run', () => {
    const renderMessage = jest.fn(({ message: entry }: MessageListItem) => <span>{entry.id}</span>);
    setup({
      renderMessage,
      messages: [note('a'), note('b', { replyTo: { id: 'a', text: 'note a' } }), note('c')],
    });
    const context = (index: number) => renderMessage.mock.calls[index][0];
    expect(context(0)).toMatchObject({ continued: false, lastInGroup: true });
    expect(context(1)).toMatchObject({ continued: false, lastInGroup: false });
    expect(context(2)).toMatchObject({ continued: true, lastInGroup: true });
  });
});

describe('MessageList.Typing', () => {
  const people = [
    { id: 'maya', name: 'Maya Chen' },
    { id: 'omar', name: 'Omar Haddad' },
  ];

  it('says who is typing in a status of its own, anywhere in the app', () => {
    const { rerender } = render(<MessageList.Typing typing={[]} />, { wrapper: MantineProvider });
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    expect(status).toHaveClass('mantine-MessageListTyping-root');
    expect(status).not.toHaveAttribute('data-active');

    rerender(<MessageList.Typing typing={people.slice(0, 1)} />);
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveAttribute('data-active', 'true');
    expect(status.querySelector('.mantine-MessageListTyping-label')).toHaveTextContent(
      /^Maya is typing…$/
    );
    expect(status.querySelector('.mantine-MessageListTyping-dots')).toHaveAttribute(
      'aria-hidden',
      'true'
    );

    rerender(<MessageList.Typing typing={people} />);
    expect(status).toHaveTextContent('Maya and Omar are typing…');
    rerender(
      <MessageList.Typing
        typing={people}
        labels={{ typing: (users) => `${users.length} schreiben` }}
      />
    );
    expect(status).toHaveTextContent('2 schreiben');
  });

  it('supports the Styles API, a ref and its own props', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <MessageList.Typing
        ref={ref}
        typing={people}
        className="mine"
        classNames={{ label: 'words' }}
        data-testid="typing"
        unstyled
      />,
      { wrapper: MantineProvider }
    );
    expect(ref.current).toBe(screen.getByTestId('typing'));
    expect(ref.current).toHaveClass('mine');
    expect(ref.current!.querySelector('.words')).toHaveTextContent('Maya and Omar are typing…');
    expect(MessageList.Typing.displayName).toBe('mantine-chat/MessageListTyping');
  });
});

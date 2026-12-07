import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useEffect } from 'react';
import type { ChatMessage } from '../types';
import { MessageList, MessageListItemContext, MessageListProps } from './MessageList';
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
const setup = (props: Partial<MessageListProps> = {}) =>
  render(<MessageList messages={messages} timeZone="UTC" {...props} />, {
    wrapper: MantineProvider,
  });
const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const message = (id: string) => item(id).querySelector<HTMLElement>('.mantine-Message-root')!;
const press = (keys: string) => userEvent.keyboard(keys);

describe('MessageList selection', () => {
  it('marks the messages in selectedIds as selected, and the root while any is', () => {
    const { container, rerender } = setup({ selectedIds: ['b'] });
    const root = container.querySelector('.mantine-MessageList-root');
    expect(message('a')).not.toHaveAttribute('data-selected');
    expect(message('b')).toHaveAttribute('data-selected', 'true');
    expect(root).toHaveAttribute('data-selecting', 'true');

    rerender(<MessageList messages={messages} timeZone="UTC" selectedIds={[]} />);
    expect(message('b')).not.toHaveAttribute('data-selected');
    expect(root).not.toHaveAttribute('data-selecting');
  });

  it('says in the context of renderMessage whether the message is selected', () => {
    const renderMessage = jest.fn((entry: ChatMessage, _context: MessageListItemContext) => (
      <span>{entry.id}</span>
    ));
    setup({ selectedIds: ['c'], renderMessage });
    expect(renderMessage).toHaveBeenCalledWith(
      messages[0],
      expect.objectContaining({ selected: false })
    );
    expect(renderMessage).toHaveBeenCalledWith(
      messages[2],
      expect.objectContaining({ selected: true })
    );
  });

  it('picks and drops the message that has focus with Space, when onSelectionChange is set', async () => {
    const onSelectionChange = jest.fn();
    const { rerender } = setup({ onSelectionChange });
    await userEvent.tab();
    await press(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['c']);

    rerender(
      <MessageList
        messages={messages}
        timeZone="UTC"
        selectedIds={['a', 'c']}
        onSelectionChange={onSelectionChange}
      />
    );
    await press(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a']);
    await press('{ArrowUp} ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a', 'c', 'b']);
  });

  it('leaves Space alone without onSelectionChange, and on a control inside a message', async () => {
    const onSelectionChange = jest.fn();
    const onClick = jest.fn();
    const renderMessage = (entry: ChatMessage) => (
      <button type="button" onClick={onClick}>{`Open ${entry.id}`}</button>
    );
    const { rerender } = setup({ selectedIds: ['a'] });
    await userEvent.tab();
    await press(' ');
    expect(message('c')).not.toHaveAttribute('data-selected');

    rerender(
      <MessageList
        messages={messages}
        renderMessage={renderMessage}
        onSelectionChange={onSelectionChange}
      />
    );
    await press('{Enter}');
    expect(screen.getByRole('button', { name: 'Open c' })).toHaveFocus();
    await press(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelectionChange).not.toHaveBeenCalled();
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
    setup({ renderMessage: (entry) => <Keyed id={entry.id} onKeyDown={onKeyDown} /> });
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
      renderMessage: (entry) => <Keyed id={entry.id} onKeyDown={onKeyDown} />,
    });
    await userEvent.tab();
    await press('{Enter}');
    onKeyDown.mockClear();
    expect(screen.getByRole('button', { name: 'Open c' })).toHaveFocus();
    await press('x');
    expect(onKeyDown).not.toHaveBeenCalled();

    rerender(
      <MessageList messages={messages} renderMessage={(entry) => <Keyed id={entry.id} />} />
    );
    await press('{Escape}x{ArrowUp}');
    expect(item('b')).toHaveFocus();
  });

  it('keeps a key from the list when the handler stops it', async () => {
    const onSelectionChange = jest.fn();
    const onKeyDown = (event: React.KeyboardEvent) => event.stopPropagation();
    setup({
      onSelectionChange,
      renderMessage: (entry) => <Keyed id={entry.id} onKeyDown={onKeyDown} />,
    });
    await userEvent.tab();
    await press('{ArrowUp} ');
    expect(item('c')).toHaveFocus();
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});

describe('MessageList groups', () => {
  it('starts a new group with a reply: it is not continued, and the one before ends its run', () => {
    const renderMessage = jest.fn((entry: ChatMessage, _context: MessageListItemContext) => (
      <span>{entry.id}</span>
    ));
    setup({
      renderMessage,
      messages: [note('a'), note('b', { replyTo: { id: 'a', text: 'note a' } }), note('c')],
    });
    const context = (index: number) => renderMessage.mock.calls[index][1];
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

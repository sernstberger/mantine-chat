import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, renderHook } from '@testing-library/react';
import React from 'react';
import {
  MessageListItemProvider,
  type MessageListItemValue,
} from '../MessageList/MessageList.context';
import { useMessageList } from '../MessageList/use-message-list';
import { MessageList } from '../MessageList/MessageList';
import type { ChatMessage } from '../types';
import { TestMessage } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};

/** The item of a `MessageList`, which takes focus: it hands the keys pressed on it to the message */
function item() {
  const setKeyDown = jest.fn();
  const value: MessageListItemValue = {
    setLabelledBy: () => {},
    focus: () => {},
    announce: () => {},
    setKeyDown,
    behavior: renderHook(() => useMessageList({ messages: [message] })).result.current.behavior,
    continued: false,
    lastInGroup: true,
    selected: false,
    last: true,
  };
  return { setKeyDown, value };
}

describe('Message keys', () => {
  it('hands onKeyDown to the item of the list, which has the focus, and takes it back when it unmounts', () => {
    const { setKeyDown, value } = item();
    const onKeyDown = jest.fn();
    const { unmount } = render(
      <MessageListItemProvider value={value}>
        <TestMessage message={message} onKeyDown={onKeyDown} />
      </MessageListItemProvider>
    );
    expect(setKeyDown).toHaveBeenLastCalledWith(onKeyDown);

    unmount();
    expect(setKeyDown).toHaveBeenLastCalledWith(undefined);
  });

  it('follows a new onKeyDown, and hands nothing over without one', () => {
    const { setKeyDown, value } = item();
    const [first, second] = [jest.fn(), jest.fn()];
    const { rerender } = render(
      <MessageListItemProvider value={value}>
        <TestMessage message={message} onKeyDown={first} />
      </MessageListItemProvider>
    );
    rerender(
      <MessageListItemProvider value={value}>
        <TestMessage message={message} onKeyDown={second} />
      </MessageListItemProvider>
    );
    expect(setKeyDown).toHaveBeenLastCalledWith(second);

    rerender(
      <MessageListItemProvider value={value}>
        <TestMessage message={message} />
      </MessageListItemProvider>
    );
    expect(setKeyDown).toHaveBeenLastCalledWith(undefined);
  });

  it('still gets the keys of its own controls on its root', () => {
    const onKeyDown = jest.fn();
    render(<TestMessage message={message} onReply={() => {}} onKeyDown={onKeyDown} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Reply' }), { key: 'x' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('gets the keys pressed on its item in a MessageList, and stopPropagation keeps them from the list', async () => {
    const onKeyDown = jest.fn((event: React.KeyboardEvent) => {
      if (event.key === 'ArrowUp') {
        event.stopPropagation();
      }
    });
    const messages = [message, { ...message, id: '2' }];
    render(
      <MessageList
        messages={messages}
        renderMessage={({ message: item }) => <TestMessage message={item} onKeyDown={onKeyDown} />}
      />
    );
    const [first, second] = screen.getAllByRole('article');
    act(() => second.focus());

    await userEvent.keyboard('{ArrowUp}');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown.mock.calls[0][0].key).toBe('ArrowUp');
    expect(second).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(first).toHaveFocus();
  });
});

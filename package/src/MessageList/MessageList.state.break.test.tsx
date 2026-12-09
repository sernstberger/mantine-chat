import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import { MessageList } from './MessageList';
import { useMessageList } from './use-message-list';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});

const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const list = (props: Partial<TestListProps>) => (
  <TestList messages={[note('a'), note('b')]} withSelection {...props} />
);

describe('MessageList state break-it', () => {
  it('drops a picked message that leaves the list, so a press no longer picks while none is picked', async () => {
    const view = render(list({ defaultSelectedIds: ['b'] }), { wrapper: MantineProvider });
    expect(screen.getByRole('article', { name: /^Selected/ })).toBe(item('b'));

    view.rerender(list({ messages: [note('a')], defaultSelectedIds: ['b'] }));
    await userEvent.click(item('a'));
    expect(screen.queryByRole('article', { name: /^Selected/ })).not.toBeInTheDocument();

    view.rerender(list({ defaultSelectedIds: ['b'] }));
    expect(screen.queryByRole('article', { name: /^Selected/ })).not.toBeInTheDocument();
  });

  it('calls onSelectionChange without the picked messages that leave the list', () => {
    const onSelectionChange = jest.fn();
    const view = render(list({ selectedIds: ['a', 'b'], onSelectionChange }), {
      wrapper: MantineProvider,
    });
    expect(onSelectionChange).not.toHaveBeenCalled();

    view.rerender(list({ messages: [note('a')], selectedIds: ['a', 'b'], onSelectionChange }));
    expect(onSelectionChange).toHaveBeenCalledWith(['a']);
  });

  it('makes a quote a button once the message it quotes loads, and plain again once that message goes', () => {
    const reply: ChatMessage = {
      ...note('b'),
      replyTo: { id: 'x', author: { id: 'omar', name: 'Omar' }, text: 'Lunch?' },
    };
    const quoted: ChatMessage = { ...note('x'), author: { id: 'omar', name: 'Omar' } };
    let setMessages: (messages: ChatMessage[]) => void;
    function App() {
      const [messages, set] = useState([note('a'), reply]);
      setMessages = set;
      return <MessageList store={useMessageList({ messages })} />;
    }
    render(<App />, { wrapper: MantineProvider });
    const quoteButton = () => screen.queryByRole('button', { name: /^In reply to/ });
    expect(quoteButton()).not.toBeInTheDocument();

    act(() => setMessages([quoted, note('a'), reply]));
    expect(quoteButton()).toBeInTheDocument();

    act(() => setMessages([note('a'), reply]));
    expect(quoteButton()).not.toBeInTheDocument();
  });
});

import { MantineProvider } from '@mantine/core';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage } from '../types';
import { MessageList, type MessageListItem } from './MessageList';
import {
  type MessageListStore,
  useMessageList,
  type UseMessageListOptions,
} from './use-message-list';

const note = (id: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
  ...extra,
});

const messages = [note('a'), note('b', { author: { id: 'omar', name: 'Omar Haddad' } })];
const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

afterAll(() => {
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

describe('useMessageList', () => {
  it('finds no message to scroll to before a list is mounted, or for an id it does not hold', () => {
    const stores: MessageListStore[] = [];
    function Lists({ mounted }: { mounted: number }) {
      const store = useMessageList({ messages });
      stores.push(store);
      return (
        <>
          {mounted > 0 && <MessageList store={store} aria-label="First" />}
          {mounted > 1 && <MessageList store={store} aria-label="Second" />}
        </>
      );
    }

    const { rerender } = render(<Lists mounted={0} />, { wrapper: MantineProvider });
    expect(stores.at(-1)!.scrollToMessage('a')).toBe(false);

    rerender(<Lists mounted={2} />);
    expect(stores.at(-1)!.scrollToMessage('missing')).toBe(false);
    act(() => {
      expect(stores.at(-1)!.scrollToMessage('a')).toBe(true);
    });
    const second = screen.getByRole('feed', { name: 'Second' });
    expect(within(second).getByText('note a').closest('[data-message-id]')).toHaveFocus();

    rerender(<Lists mounted={1} />);
    expect(stores.at(-1)!.scrollToMessage('a')).toBe(false);
    act(() => stores.at(-1)!.scrollToBottom());
    act(() => stores.at(-1)!.announce('Nobody hears this'));
    expect(screen.queryByText('Nobody hears this')).toBeNull();
  });

  it('gives its actions to the messages of the list, and to a message in topSection only when passed', () => {
    const parent = note('parent', { parts: [{ type: 'text', text: 'Launch?' }] });
    function Thread({ withStore }: { withStore: boolean }) {
      const store = useMessageList({ messages, onReply: jest.fn() });
      return (
        <MessageList
          store={store}
          topSection={<Message message={parent} store={withStore ? store : undefined} />}
        />
      );
    }

    const { container, rerender } = render(<Thread withStore={false} />, {
      wrapper: MantineProvider,
    });
    const top = () => container.querySelector<HTMLElement>('.mantine-MessageList-topSection')!;
    expect(within(top()).queryByRole('button', { name: 'Reply', hidden: true })).toBeNull();
    expect(within(item('a')).getByRole('button', { name: 'Reply', hidden: true })).toBeTruthy();

    rerender(<Thread withStore />);
    expect(within(top()).getByRole('button', { name: 'Reply', hidden: true })).toBeTruthy();
  });

  it('keeps messages as they are when only inline handlers change, and shows a changed canDelete', () => {
    const rendered: string[] = [];
    const renderMessage = ({ message }: MessageListItem) => {
      rendered.push(message.id);
      return <Message message={message} />;
    };
    const canDelete = () => false;
    function Chat({ deletes }: { deletes: UseMessageListOptions['canDelete'] }) {
      const store = useMessageList({
        messages,
        onReply: () => {},
        onDelete: () => {},
        canDelete: deletes,
      });
      return <MessageList store={store} renderMessage={renderMessage} />;
    }

    const { rerender } = render(<Chat deletes={canDelete} />, { wrapper: MantineProvider });
    const more = () => screen.queryAllByRole('button', { name: 'More actions', hidden: true });
    expect(more()).toHaveLength(0);
    rendered.length = 0;

    rerender(<Chat deletes={canDelete} />);
    expect(rendered).toEqual([]);

    rerender(<Chat deletes={() => true} />);
    expect(more()).toHaveLength(2);
  });

  it('does not render the message before a streaming answer again on each token', () => {
    const renders: Record<string, number> = {};
    const renderMessage = ({ message }: MessageListItem) => {
      renders[message.id] = (renders[message.id] ?? 0) + 1;
      return <Message message={message} />;
    };
    const answer = (text: string) =>
      note('answer', { role: 'assistant', status: 'streaming', parts: [{ type: 'text', text }] });
    function Chat({ text }: { text: string }) {
      const store = useMessageList({ messages: [messages[0], answer(text)] });
      return <MessageList store={store} renderMessage={renderMessage} />;
    }

    const { rerender } = render(<Chat text="Hel" />, { wrapper: MantineProvider });
    rerender(<Chat text="Hello" />);
    rerender(<Chat text="Hello there" />);
    expect(renders).toEqual({ a: 1, answer: 3 });
  });

  it('scrolls to the quoted message when a quote is pressed, unless onQuoteClick takes it', async () => {
    const reply = note('reply', { replyTo: { id: 'a', text: 'note a' } });
    const onQuoteClick = jest.fn();
    function Chat({ custom }: { custom: boolean }) {
      const [all] = useState([
        ...messages,
        reply,
        note('gone-quote', { replyTo: { id: 'x', text: 'x' } }),
      ]);
      const store = useMessageList({
        messages: all,
        onQuoteClick: custom ? onQuoteClick : undefined,
      });
      return <MessageList store={store} />;
    }

    const { rerender } = render(<Chat custom={false} />, { wrapper: MantineProvider });
    const quote = (id: string) => item(id).querySelector<HTMLElement>('.mantine-Message-quote')!;
    expect(quote('gone-quote').tagName).toBe('DIV');
    await userEvent.click(quote('reply'));
    expect(item('a')).toHaveFocus();
    expect(item('a')).toHaveAttribute('data-highlighted', 'true');

    rerender(<Chat custom />);
    await userEvent.click(quote('reply'));
    expect(onQuoteClick).toHaveBeenCalledWith(reply, 'a');
  });
});

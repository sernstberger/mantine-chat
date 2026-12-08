import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import React from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage } from '../types';
import { MessageList, MessageListProps } from './MessageList';

const note = (id: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
  ...extra,
});

const start = [note('a'), note('b')];
const renderMessage = (message: ChatMessage) => <Message message={message} timeZone="UTC" />;
const list = (messages: ChatMessage[], props: Partial<MessageListProps> = {}) => (
  <MessageList messages={messages} renderMessage={renderMessage} timeZone="UTC" {...props} />
);
const setup = (props: Partial<MessageListProps> = {}) =>
  render(list(start, props), { wrapper: MantineProvider });
const said = () => document.querySelector('[data-announcer]')!;

describe('MessageList announcements', () => {
  it('says a message of someone else when it arrives, in one polite live region', () => {
    const { rerender } = setup();
    expect(said()).toHaveAttribute('role', 'status');
    expect(said().textContent).toBe('');
    expect(document.querySelectorAll('[data-announcer]')).toHaveLength(1);

    rerender(list([...start, note('c')]));
    expect(said()).toHaveTextContent('Maya Chen: note c');

    rerender(list([...start, note('c'), note('d', { author: undefined })]));
    expect(said()).toHaveTextContent(/^note d$/);
  });

  it('does not say own messages, by role or by currentUserId', () => {
    const { rerender } = setup();
    rerender(list([...start, note('c', { role: 'user' })]));
    expect(said().textContent).toBe('');

    rerender(list([...start, note('c', { role: 'user' }), note('d')], { currentUserId: 'maya' }));
    expect(said().textContent).toBe('');
  });

  it('says how many arrived when several do, or when the message has no text', () => {
    const { rerender } = setup();
    rerender(list([...start, note('c'), note('d')]));
    expect(said()).toHaveTextContent('2 new messages');

    const file = { type: 'file' as const, name: 'plan.pdf', url: '/plan.pdf' };
    rerender(list([...start, note('c'), note('d'), note('e', { parts: [file] })]));
    expect(said()).toHaveTextContent('1 new message');
  });

  it('does not say the messages of another conversation, older messages or a streaming answer', () => {
    const { rerender } = setup();
    rerender(list([note('x'), note('y')]));
    expect(said().textContent).toBe('');

    rerender(list([note('w'), note('x'), note('y')]));
    expect(said().textContent).toBe('');

    rerender(list([note('w'), note('x'), note('y'), note('z', { status: 'streaming' })]));
    expect(said().textContent).toBe('');
  });

  it('does not say a message while the reader is on the messages at the newest one', () => {
    const { rerender } = setup();
    act(() => screen.getAllByRole('article')[1].focus());
    rerender(list([...start, note('c')]));
    expect(said().textContent).toBe('');
  });

  it('says a message while the reader is on an older message, or elsewhere in the list', () => {
    const topSection = <button type="button">Intro</button>;
    const { rerender } = setup({ topSection });
    act(() => screen.getAllByRole('article')[0].focus());
    rerender(list([...start, note('c')], { topSection }));
    expect(said()).toHaveTextContent('Maya Chen: note c');

    act(() => screen.getByRole('button', { name: 'Intro' }).focus());
    rerender(list([...start, note('c'), note('d')], { topSection }));
    expect(said()).toHaveTextContent('Maya Chen: note d');
  });

  it('says only the messages that shouldAnnounce lets through', () => {
    const shouldAnnounce = (message: ChatMessage) => !message.id.startsWith('c');
    const { rerender } = setup({ shouldAnnounce });
    rerender(list([...start, note('c')], { shouldAnnounce }));
    expect(said().textContent).toBe('');

    rerender(list([...start, note('c'), note('d')], { shouldAnnounce }));
    expect(said()).toHaveTextContent('Maya Chen: note d');

    rerender(
      list([...start, note('c'), note('d'), note('c2'), note('e'), note('f')], { shouldAnnounce })
    );
    expect(said()).toHaveTextContent('2 new messages');
  });

  it('says what the app passes to the function of announceRef, in the same live region', () => {
    const announceRef = React.createRef<(text: string) => void>();
    setup({ announceRef });
    act(() => announceRef.current!('Message unsent'));
    expect(said()).toHaveTextContent('Message unsent');
    expect(document.querySelectorAll('[data-announcer]')).toHaveLength(1);
  });

  it('takes the words from labels', () => {
    const labels = { newMessage: (author?: string, text?: string) => `${text} von ${author}` };
    const { rerender } = setup({ labels });
    rerender(list([...start, note('c')], { labels }));
    expect(said()).toHaveTextContent('note c von Maya Chen');
  });

  it('names each article with the dividers above it and the parts of the message', () => {
    setup({ unreadFrom: 'a' });
    expect(
      screen.getByRole('article', {
        name: 'November 15, 2025 New messages Maya Chen 9:00 AM note a',
      })
    ).toHaveAttribute('data-message-id', 'a');
    expect(screen.getByRole('article', { name: 'Maya Chen 9:00 AM note b' })).toBeVisible();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
});

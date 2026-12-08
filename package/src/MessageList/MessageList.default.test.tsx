import { createTheme, MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage, ChatUser } from '../types';
import { MessageList, MessageListItemContext, MessageListProps } from './MessageList';
import { useMessageListItem } from './MessageList.context';

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const hour = (h: number) => new Date(Date.UTC(2025, 10, 15, h));
const note = (id: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'user',
  author: maya,
  createdAt: hour(9),
  parts: [{ type: 'text', text: `note ${id}` }],
  ...extra,
});

const messages = [
  note('a'),
  note('b'),
  note('c', { author: omar }),
  note('d', { author: omar, createdAt: hour(12) }),
];
const renderList = (props: Partial<MessageListProps> = {}) =>
  render(<MessageList messages={messages} timeZone="UTC" {...props} />, {
    wrapper: MantineProvider,
  });
const message = (id: string) =>
  document.querySelector<HTMLElement>(`[data-message-id="${id}"] .mantine-Message-root`)!;

describe('MessageList without renderMessage', () => {
  it('renders a Message for each message', () => {
    renderList();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(message('a')).toHaveTextContent('note a');
  });

  it('marks the article of a streaming message aria-busy, and only it', () => {
    renderList({ messages: [note('a'), note('b', { role: 'assistant', status: 'streaming' })] });
    const [first, second] = screen.getAllByRole('article');
    expect(first).not.toHaveAttribute('aria-busy');
    expect(second).toHaveAttribute('aria-busy', 'true');
    expect(second.querySelector('[aria-busy]')).toBeNull();
  });

  it('marks the messages of the current user as own: by currentUserId, or by role without it', () => {
    const { rerender } = renderList({ currentUserId: 'omar' });
    expect(message('a')).not.toHaveAttribute('data-own');
    expect(message('c')).toHaveAttribute('data-own', 'true');

    rerender(
      <MessageList messages={[note('a'), note('b', { role: 'assistant' })]} timeZone="UTC" />
    );
    expect(message('a')).toHaveAttribute('data-own', 'true');
    expect(message('b')).not.toHaveAttribute('data-own');
  });

  it('continues a message that follows one of the same author and role with no divider between', () => {
    renderList({
      currentUserId: 'nobody',
      withTimeDividers: true,
      messages: [...messages, note('e', { author: omar, role: 'assistant', createdAt: hour(12) })],
    });
    expect(message('a')).not.toHaveAttribute('data-continued');
    expect(message('b')).toHaveAttribute('data-continued', 'true');
    expect(message('c')).not.toHaveAttribute('data-continued');
    expect(message('d')).not.toHaveAttribute('data-continued');
    expect(message('e')).not.toHaveAttribute('data-continued');
  });

  it('marks the last message of each run: the next one is not continued', () => {
    renderList({ currentUserId: 'nobody' });
    expect(message('a')).not.toHaveAttribute('data-last-in-group');
    expect(message('b')).toHaveAttribute('data-last-in-group', 'true');
    expect(message('c')).not.toHaveAttribute('data-last-in-group');
    expect(message('d')).toHaveAttribute('data-last-in-group', 'true');
  });

  it('gives each Message the locale and time zone of the list, and its time unless the dividers say it', () => {
    const { rerender } = renderList({ locale: 'de', timeZone: 'Asia/Tokyo', currentUserId: 'x' });
    expect(message('a').querySelector('time')).toHaveTextContent('18:00');
    expect(message('a').querySelector('.mantine-Message-meta')).not.toHaveAttribute('data-hidden');

    rerender(<MessageList messages={messages} timeZone="UTC" withTimeDividers />);
    expect(message('a').querySelector('.mantine-Message-meta')).toHaveAttribute('data-hidden');
  });

  it('leaves the locale of each Message to its theme default when the list has none', () => {
    const theme = createTheme({
      components: { Message: Message.extend({ defaultProps: { locale: 'de' } }) },
    });
    render(<MessageList messages={messages} timeZone="UTC" />, {
      wrapper: ({ children }) => <MantineProvider theme={theme}>{children}</MantineProvider>,
    });
    expect(message('a').querySelector('time')).toHaveTextContent(/^9:00$/);
    expect(screen.getByText('November 15, 2025')).toBeInTheDocument();
  });

  it('passes messageProps to each Message, over its own defaults', () => {
    const onReply = jest.fn();
    renderList({ messageProps: { variant: 'row', own: false, onReply, timeDisplay: 'never' } });
    expect(message('a')).toHaveAttribute('data-variant', 'row');
    expect(message('a')).not.toHaveAttribute('data-own');
    expect(message('a').querySelector('.mantine-Message-meta')).toHaveAttribute('data-hidden');
    expect(screen.getAllByRole('button', { name: 'Reply', hidden: true })).toHaveLength(4);
  });

  it('counts reactions of currentUserId as the reader’s own', () => {
    renderList({
      currentUserId: 'omar',
      messageProps: { onReact: () => {} },
      messages: [note('a', { reactions: [{ emoji: '👍', users: [omar] }] })],
    });
    expect(screen.getByRole('button', { name: /👍/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('MessageList renderMessage context', () => {
  it('says whether the message is own and continued', () => {
    const renderMessage = jest.fn((item: ChatMessage, _context: MessageListItemContext) => item.id);
    renderList({ renderMessage, currentUserId: 'maya' });
    expect(renderMessage).toHaveBeenCalledWith(
      messages[1],
      expect.objectContaining({ own: true, continued: true })
    );
    expect(renderMessage).toHaveBeenCalledWith(
      messages[2],
      expect.objectContaining({ own: false, continued: false })
    );
  });

  it('says whether the message ends its run, also before a divider or the unread line', () => {
    const renderMessage = jest.fn((item: ChatMessage, _context: MessageListItemContext) => item.id);
    const last = () =>
      renderMessage.mock.calls.map(([item, context]) => [item.id, context.lastInGroup]);
    const { rerender } = renderList({ renderMessage, currentUserId: 'x' });
    expect(last()).toEqual([
      ['a', false],
      ['b', true],
      ['c', false],
      ['d', true],
    ]);

    renderMessage.mockClear();
    rerender(
      <MessageList
        messages={messages}
        timeZone="UTC"
        renderMessage={renderMessage}
        currentUserId="x"
        unreadFrom="b"
        withTimeDividers
      />
    );
    expect(last()).toEqual([
      ['a', true],
      ['b', true],
      ['c', true],
      ['d', true],
    ]);
  });

  it('says which message is the newest one of the current user', () => {
    const renderMessage = jest.fn((item: ChatMessage, _context: MessageListItemContext) => item.id);
    const lastOwn = () =>
      renderMessage.mock.calls.filter(([, context]) => context.lastOwn).map(([item]) => item.id);
    const { rerender } = renderList({ renderMessage, currentUserId: 'maya' });
    expect(lastOwn()).toEqual(['b']);

    renderMessage.mockClear();
    rerender(
      <MessageList
        messages={messages}
        timeZone="UTC"
        renderMessage={renderMessage}
        currentUserId="nobody"
      />
    );
    expect(lastOwn()).toEqual([]);
  });

  it('gives the item of a custom message currentUserId and own', () => {
    const seen: unknown[] = [];
    function Probe() {
      const item = useMessageListItem()!;
      seen.push([item.currentUserId, item.own]);
      return null;
    }

    renderList({ renderMessage: () => <Probe />, currentUserId: 'omar', messages: [messages[2]] });
    expect(seen[0]).toEqual(['omar', true]);
  });

  it('reads (hover: none) once for all its messages, which fold their actions into a menu on a touch screen', () => {
    const matchMedia = window.matchMedia;
    const queries: string[] = [];
    window.matchMedia = ((query: string) => {
      queries.push(query);
      return { ...matchMedia(query), matches: query === '(hover: none)' };
    }) as typeof window.matchMedia;

    renderList({ messageProps: { onReply: jest.fn() } });
    window.matchMedia = matchMedia;
    expect(queries.filter((query) => query === '(hover: none)')).toHaveLength(1);
    expect(message('a').querySelector('.mantine-Message-actions')).toHaveAttribute(
      'data-display',
      'menu'
    );
  });
});

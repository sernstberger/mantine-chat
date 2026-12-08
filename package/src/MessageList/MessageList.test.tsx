import { Center, Divider, Loader, MantineProvider, ScrollArea } from '@mantine/core';
import { tests } from '@mantine-tests/core';
import { render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { MessageList, MessageListProps, MessageListStylesNames } from './MessageList';
import { itHasStaticVarsResolver } from '../../../test-utils/it-has-static-vars-resolver';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';

interface Note extends ChatMessage {
  text: string;
}

const note = (id: string, day: number, extra: Partial<Note> = {}): Note => ({
  id,
  role: 'user',
  createdAt: new Date(Date.UTC(2025, 10, day, 9)),
  parts: [],
  text: `note ${id}`,
  ...extra,
});

const messages = [note('a', 14), note('b', 15), note('c', 15)];
const renderText = (message: Note) => message.text;

const renderList = (props: Partial<MessageListProps<Note>> = {}) =>
  render(<MessageList<Note> messages={messages} renderMessage={renderText} {...props} />, {
    wrapper: MantineProvider,
  });

describe('MessageList', () => {
  afterEach(() => jest.useRealTimers());

  itHasStaticVarsResolver({ component: MessageList });

  it('sets its CSS variables from vars', () => {
    const { container } = renderList({
      vars: () => ({ root: { '--message-list-typing-height': '40px' } }),
    });
    expect(container.querySelector('.mantine-MessageList-root')).toHaveStyle({
      '--message-list-typing-height': '40px',
    });
  });

  tests.axe([
    <MessageList<Note> messages={messages} renderMessage={renderText} hasOlder loadingOlder />,
  ]);

  tests.itSupportsSystemProps<MessageListProps, MessageListStylesNames>({
    component: MessageList,
    props: { messages, renderMessage: (message: ChatMessage) => message.id },
    styleProps: true,
    mod: true,
    withProps: true,
    id: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'mantine-chat/MessageList',
    stylesApiSelectors: ['root', 'scrollArea', 'list', 'divider', 'item', 'typing'],
  });

  itSupportsAttributes({
    component: MessageList,
    props: { messages, renderMessage: (message: ChatMessage) => message.id },
    name: 'MessageList',
    selector: 'item',
  });

  it('types renderMessage with the message type', () => {
    render(
      <MessageList<Note>
        messages={messages}
        // @ts-expect-error: Note has no `title`, so the generic reached renderMessage
        renderMessage={(message) => message.title}
      />,
      { wrapper: MantineProvider }
    );
    expect(screen.getByRole('feed')).toBeInTheDocument();
  });

  it('renders every message in a feed, wrapped with its id, and passes its neighbors', () => {
    const renderMessage = jest.fn((message: Note) => message.text);
    renderList({ renderMessage });
    expect(screen.getByText('note c').closest('[data-message-id]')).toHaveAttribute(
      'data-message-id',
      'c'
    );
    expect(screen.getByRole('feed')).toHaveTextContent('note bnote c');
    expect(renderMessage).toHaveBeenCalledWith(messages[1], {
      index: 1,
      previous: messages[0],
      next: messages[2],
      afterDivider: true,
      own: true,
      continued: false,
      lastInGroup: false,
      lastOwn: false,
      selected: false,
    });
    expect(renderMessage).toHaveBeenCalledWith(
      messages[2],
      expect.objectContaining({ afterDivider: false })
    );
  });

  it('shows a "New messages" line above the first unread message, after its date divider', () => {
    const renderMessage = jest.fn(renderText);
    const { container, rerender } = renderList({ unreadFrom: 'c', renderMessage });
    const line = screen.getByText('New messages').parentElement!;
    expect(line).toHaveClass('mantine-MessageList-unread');
    expect(line.nextElementSibling).toHaveAttribute('data-message-id', 'c');
    expect(line.nextElementSibling!.getAttribute('aria-labelledby')).toContain(line.id);
    expect(renderMessage).toHaveBeenCalledWith(
      messages[2],
      expect.objectContaining({ afterDivider: true })
    );

    rerender(
      <MessageList<Note>
        messages={messages}
        renderMessage={renderText}
        unreadFrom="b"
        labels={{ unreadLine: 'Unread' }}
      />
    );
    const unread = screen.getByText('Unread').parentElement!;
    expect(unread.previousElementSibling).toHaveClass('mantine-MessageList-divider');
    expect(unread.nextElementSibling).toHaveAttribute('data-message-id', 'b');

    rerender(
      <MessageList<Note> messages={messages} renderMessage={renderText} unreadFrom="gone" />
    );
    expect(container.querySelector('.mantine-MessageList-unread')).not.toBeInTheDocument();
  });

  it('says who is typing under the newest message, in a status that is announced when it changes', () => {
    const people = ['Maya Chen', 'Omar Haddad', 'Priya Nair'].map((name) => ({ id: name, name }));
    const { container, rerender } = renderList();
    const status = container.querySelector<HTMLElement>('.mantine-MessageList-typing')!;
    expect(status).toHaveAttribute('role', 'status');
    const list = (typing: typeof people, props: Partial<MessageListProps<Note>> = {}) =>
      rerender(
        <MessageList<Note>
          messages={messages}
          renderMessage={renderText}
          typing={typing}
          {...props}
        />
      );
    expect(status).toBeEmptyDOMElement();
    expect(status).toHaveClass('mantine-MessageList-typing');
    expect(screen.getByRole('feed')).not.toContainElement(status);

    list(people.slice(0, 1));
    expect(status).toHaveTextContent('Maya is typing…');
    expect(status).toHaveAttribute('data-active', 'true');
    expect(status).toHaveAttribute('data-position', 'inside');
    expect(container.querySelector('.mantine-MessageList-typingLabel')).toHaveTextContent(
      /^Maya is typing…$/
    );
    expect(container.querySelector('.mantine-ScrollArea-viewport')).toContainElement(status);
    expect(container.querySelector('.mantine-MessageList-typingDots')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    list(people.slice(0, 2));
    expect(status).toHaveTextContent('Maya and Omar are typing…');
    list(people);
    expect(status).toHaveTextContent('Several people are typing…');
    list(people, { labels: { typing: (users) => `${users.length} schreiben` } });
    expect(status).toHaveTextContent('3 schreiben');

    list([]);
    expect(status).toBeEmptyDOMElement();
    expect(status).not.toHaveAttribute('data-active');
  });

  it('with typingPosition="below", says who is typing under the scroll area, where the composer is', () => {
    const typing = [{ id: 'maya', name: 'Maya Chen' }];
    const { container } = renderList({ typing, typingPosition: 'below' });
    const status = container.querySelector<HTMLElement>('.mantine-MessageList-typing')!;
    expect(status).toHaveAttribute('role', 'status');
    expect(status).toHaveAttribute('data-position', 'below');
    expect(status).toHaveTextContent('Maya is typing…');
    expect(container.querySelector('.mantine-ScrollArea-root')).not.toContainElement(status);
    expect(container.querySelector('.mantine-MessageList-root')).toHaveAttribute(
      'data-typing-position',
      'below'
    );
    expect(container.querySelectorAll('.mantine-MessageList-typing')).toHaveLength(1);
  });

  it('adds a divider for each new day in the time zone, unless turned off', () => {
    const { container, rerender } = renderList({ timeZone: 'UTC' });
    const dividers = () =>
      [...container.querySelectorAll('.mantine-MessageList-divider')].map((el) => el.textContent);
    expect(dividers()).toEqual(['November 14, 2025', 'November 15, 2025']);

    rerender(
      <MessageList<Note>
        messages={messages}
        renderMessage={renderText}
        timeZone="Pacific/Kiritimati"
        locale="de"
      />
    );
    expect(dividers()).toEqual(['14. November 2025', '15. November 2025']);

    rerender(
      <MessageList<Note> messages={messages} renderMessage={renderText} withDateDividers={false} />
    );
    expect(dividers()).toEqual([]);

    const renderMessage = jest.fn(renderText);
    rerender(
      <MessageList<Note>
        messages={messages}
        renderMessage={renderMessage}
        withDateDividers={false}
      />
    );
    expect(renderMessage).toHaveBeenCalledWith(
      messages[1],
      expect.objectContaining({ afterDivider: false })
    );
  });

  it('with time dividers, shows the day and time before each burst: the first message and each one after the gap', () => {
    jest.useFakeTimers({ now: Date.UTC(2025, 10, 15, 12) });
    const at = (id: string, day: number, hour: number, minute = 0) =>
      note(id, day, { createdAt: new Date(Date.UTC(2025, 10, day, hour, minute)) });
    const bursts = [
      at('a', 3, 9),
      at('b', 12, 9, 40),
      at('c', 14, 16, 20),
      at('d', 14, 17, 20),
      at('e', 14, 17, 21),
      at('f', 14, 23, 50),
      at('g', 15, 0, 10),
      at('h', 15, 9, 41),
    ];
    const renderMessage = jest.fn(renderText);
    const { container, rerender } = renderList({
      messages: bursts,
      renderMessage,
      timeZone: 'UTC',
      withTimeDividers: true,
    });
    const dividers = () =>
      [...container.querySelectorAll('.mantine-MessageList-divider')].map((el) => el.textContent);
    expect(dividers()).toEqual([
      'Nov 3 9:00 AM',
      'Wed 9:40 AM',
      'Yesterday 4:20 PM',
      'Yesterday 11:50 PM',
      'Today 12:10 AM',
      'Today 9:41 AM',
    ]);
    expect(renderMessage).toHaveBeenCalledWith(
      bursts[3],
      expect.objectContaining({ afterDivider: false })
    );
    expect(renderMessage).toHaveBeenCalledWith(
      bursts[5],
      expect.objectContaining({ afterDivider: true })
    );

    rerender(
      <MessageList<Note>
        messages={bursts}
        renderMessage={renderText}
        timeZone="UTC"
        withTimeDividers
        timeDividerGap={30 * 60 * 1000}
        withDateDividers={false}
      />
    );
    expect(dividers()).toEqual([
      'Nov 3 9:00 AM',
      'Wed 9:40 AM',
      'Yesterday 4:20 PM',
      'Yesterday 5:20 PM',
      'Yesterday 11:50 PM',
      'Today 9:41 AM',
    ]);
  });

  it('with time dividers, a message whose createdAt is not a date stays in the burst above', () => {
    const broken = [
      { ...messages[0], createdAt: 'not a date' },
      messages[1],
      { ...messages[1], id: 'broken', createdAt: 'not a date' },
      messages[2],
    ];
    const { container } = renderList({ messages: broken, timeZone: 'UTC', withTimeDividers: true });
    expect(container.querySelectorAll('.mantine-MessageList-divider')).toHaveLength(1);
    expect(screen.getByRole('feed')).toHaveTextContent(/^note aNov 15, 2025 9:00 AMnote b/);
  });

  it('shows messages whose createdAt is not a date, in the day of the message above', () => {
    const broken = [
      { ...messages[0], createdAt: 'not a date' },
      messages[1],
      { ...messages[1], id: 'broken', createdAt: 'not a date' },
      messages[2],
    ];
    const renderMessage = jest.fn(renderText);
    const { container } = renderList({ messages: broken, renderMessage, timeZone: 'UTC' });
    expect(screen.getByRole('feed')).toHaveTextContent('note aNovember 15, 2025note bnote bnote c');
    expect(container.querySelectorAll('.mantine-MessageList-divider')).toHaveLength(1);
    expect(renderMessage).toHaveBeenCalledWith(
      broken[2],
      expect.objectContaining({ afterDivider: false })
    );
  });

  it('names the feed, from labels or aria-label', () => {
    const { rerender } = renderList();
    expect(screen.getByRole('feed', { name: 'Messages' })).toBeInTheDocument();
    rerender(
      <MessageList<Note> messages={messages} renderMessage={renderText} labels={{ list: 'Chat' }} />
    );
    expect(screen.getByRole('feed', { name: 'Chat' })).toBeInTheDocument();
    rerender(
      <MessageList<Note> messages={messages} renderMessage={renderText} aria-label="Thread" />
    );
    expect(screen.getByRole('feed', { name: 'Thread' })).toBeInTheDocument();
  });

  it('shows a labeled loader and is aria-busy while older messages load', () => {
    const { rerender } = renderList({ loadingOlder: true });
    expect(screen.getByRole('progressbar', { name: 'Loading older messages' })).toBeInTheDocument();
    expect(screen.getByRole('feed')).toHaveAttribute('aria-busy', 'true');
    rerender(<MessageList<Note> messages={messages} renderMessage={renderText} />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getByRole('feed')).not.toHaveAttribute('aria-busy');
  });

  it('is aria-busy in the commit that prepends older messages', () => {
    const busy: (string | null)[] = [];
    const Probe = ({ id }: { id: string }) => {
      React.useLayoutEffect(() => {
        busy.push(screen.getByRole('feed').getAttribute('aria-busy'));
      });
      return id;
    };
    const renderMessage = (message: Note) => <Probe id={message.id} />;
    const { rerender } = renderList({ renderMessage });
    busy.length = 0;
    rerender(
      <MessageList<Note> messages={[note('z', 13), ...messages]} renderMessage={renderMessage} />
    );
    expect(busy).toContain('true');
    expect(screen.getByRole('feed')).not.toHaveAttribute('aria-busy');
  });

  it('is not a live region: a streaming answer is not read token by token', () => {
    renderList({ messages: [...messages, note('d', 15, { status: 'streaming' })] });
    expect(screen.getByRole('feed')).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('feed')).not.toHaveAttribute('aria-live');
  });

  it('renders a message again only when it or its neighbors changed, with a stable renderMessage', () => {
    const renderMessage = jest.fn((message: Note) => message.text);
    const { rerender } = renderList({ renderMessage });
    renderMessage.mockClear();
    rerender(
      <MessageList<Note> messages={[...messages, note('d', 15)]} renderMessage={renderMessage} />
    );
    expect(renderMessage.mock.calls.map(([message]) => message.id)).toEqual(['c', 'd']);
  });

  it('passes unstyled to its scroll area, loader and dividers', () => {
    const { container } = renderList({ unstyled: true, loadingOlder: true });
    for (const Component of [ScrollArea, Center, Loader, Divider]) {
      const elements = container.querySelectorAll(
        `.mantine-${Component.displayName!.split('/').pop()}-root`
      );
      expect(elements.length).toBeGreaterThan(0);
      elements.forEach((element) => expect(element).not.toHaveClass(Component.classes.root));
    }
  });
});

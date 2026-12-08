import { MantineProvider } from '@mantine/core';
import { render as renderRoot, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MessageList } from '../MessageList/MessageList';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const maya = { id: 'maya', name: 'Maya Chen' };
const me = { id: 'me', name: 'Steve' };
const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: TestMessageProps = { message, timeZone: 'UTC', currentUserId: 'me' };
const own = { ...message, role: 'user' as const, author: me };
const render = (ui: React.ReactElement) =>
  renderRoot(ui, {
    wrapper: ({ children }) => <MantineProvider env="test">{children}</MantineProvider>,
  });
const article = () => screen.getByRole('article');
const said = () => document.querySelector('[data-announcer]')!;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

describe('Message for screen readers', () => {
  it('is one article named by its own parts: who wrote it, when, and what it says', () => {
    render(<TestMessage {...props} />);
    expect(article()).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on');
    expect(article()).toHaveClass('mantine-Message-root');
  });

  it('names own bubbles "You" and continued messages by their author, then whether it was edited and the status', () => {
    const { rerender } = render(
      <TestMessage {...props} message={{ ...own, status: 'read', edited: true }} />
    );
    expect(article()).toHaveAccessibleName('You 9:41 AM Launch is on Edited Read');

    rerender(
      <TestMessage {...props} message={{ ...own, status: 'sent' }} labels={{ you: 'Ich' }} />
    );
    expect(article()).toHaveAccessibleName('Ich 9:41 AM Launch is on');

    rerender(<TestMessage {...props} continued />);
    expect(article()).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on');
    rerender(<TestMessage {...props} message={{ ...message, author: undefined }} continued />);
    expect(article()).toHaveAccessibleName('9:41 AM Launch is on');
    rerender(<TestMessage {...props} message={own} variant="row" />);
    expect(article()).toHaveAccessibleName('Steve 9:41 AM Launch is on');
  });

  it('names a composed message by its author when its children leave Message.Author out', () => {
    const { rerender } = render(
      <TestMessage {...props}>
        <Message.Body />
      </TestMessage>
    );
    expect(article()).toHaveAccessibleName('Maya Chen Launch is on');

    rerender(
      <TestMessage {...props}>
        <Message.Author />
        <Message.Body />
      </TestMessage>
    );
    expect(article()).toHaveAccessibleName('Maya Chen Launch is on');
  });

  it('says the reactions, what the message answers and its thread, in that order', () => {
    render(
      <TestMessage
        {...props}
        message={{
          ...message,
          reactions: [
            { emoji: '👍', users: [maya, me] },
            { emoji: '🎉', users: [] },
          ],
          replyTo: { id: '0', author: me, text: 'Is the launch on?\nSecond line' },
          thread: { count: 3, lastReplyAt: '2026-11-13T10:02:00Z' },
        }}
      />
    );
    expect(article()).toHaveAccessibleName(
      /^Maya Chen 9:41 AM Launch is on 👍 2: Maya Chen and You In reply to Steve Is the launch on\? 3 replies Last reply /
    );
  });

  it('says files, reasoning and tool steps, and skips parts it does not know', () => {
    render(
      <TestMessage
        {...props}
        message={{
          ...message,
          replyTo: { id: '0', text: 'Go?' },
          thread: { count: 1 },
          parts: [
            { type: 'reasoning', text: 'Thinking it over' },
            { type: 'tool', name: 'search_docs', state: 'done' },
            { type: 'tool', name: 'search', title: 'Search', state: 'error' },
            { type: 'file', name: 'plan.pdf', url: '/plan.pdf' },
            { type: 'mystery' } as any,
          ],
        }}
      />
    );
    expect(article()).toHaveAccessibleName(
      'Maya Chen 9:41 AM Reasoning Thinking it over search_docs Done Search Failed plan.pdf In reply to Go? 1 reply'
    );
  });

  it('says a deleted message, an answer that is being written and one that failed', () => {
    const { rerender } = render(
      <TestMessage
        {...props}
        message={{ ...message, deleted: true, edited: true, thread: { count: 0 } }}
      />
    );
    expect(article()).toHaveAccessibleName('Maya Chen 9:41 AM Message deleted');

    rerender(<TestMessage {...props} message={{ ...message, parts: [], status: 'streaming' }} />);
    expect(article()).toHaveAccessibleName('Maya Chen 9:41 AM Writing');

    rerender(
      <TestMessage {...props} message={{ ...message, author: undefined, status: 'error' }} />
    );
    expect(article()).toHaveAccessibleName('9:41 AM Launch is on Something went wrong');
  });

  it('is not an article of its own in a MessageList: the item of the list is, with its name', () => {
    render(
      <MessageList
        messages={[message]}
        dividers="none"
        renderMessage={({ message: item }) => <TestMessage {...props} message={item} />}
      />
    );
    expect(article()).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on');
    expect(article()).toHaveAttribute('data-message-id', '1');
    expect(article().querySelector('.mantine-Message-root')).not.toHaveAttribute('role');
    expect(document.querySelectorAll('[data-announcer]')).toHaveLength(1);
  });

  it('says "Copied" each time the text is copied', async () => {
    render(<TestMessage {...props} withCopyButton />);
    expect(said()).toHaveAttribute('role', 'status');
    await userEvent.click(button(/^Cop/));
    expect(said()).toHaveTextContent('Copied');
    const first = said().firstElementChild;
    await userEvent.click(button(/^Cop/));
    expect(said()).toHaveTextContent('Copied');
    expect(said().firstElementChild).not.toBe(first);
  });

  it('says a reaction of the current user was added or removed', async () => {
    const onReact = jest.fn();
    const reactions = [
      { emoji: '👍', users: [me] },
      { emoji: '🎉', users: [maya] },
    ];
    render(<TestMessage {...props} message={{ ...message, reactions }} onReact={onReact} />);
    await userEvent.click(button('🎉 1: Maya Chen'));
    expect(onReact).toHaveBeenLastCalledWith(expect.objectContaining({ id: '1' }), '🎉');
    expect(said()).toHaveTextContent('You reacted with 🎉');

    await userEvent.click(button('👍 1: You'));
    expect(said()).toHaveTextContent('You removed 👍');

    await userEvent.click(button('Add reaction'));
    await userEvent.click(await screen.findByRole('button', { name: '❤️' }));
    expect(onReact).toHaveBeenLastCalledWith(expect.objectContaining({ id: '1' }), '❤️');
    expect(said()).toHaveTextContent('You reacted with ❤️');
    await waitFor(() => expect(button('Add reaction')).toHaveFocus());
  });

  it('says a message was deleted', async () => {
    render(<TestMessage {...props} message={own} onDelete={jest.fn()} />);
    await userEvent.click(button('More actions'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(said()).toHaveTextContent('Message deleted');
  });

  it('says a send failed, an answer finished and an answer was stopped, when the status changes', () => {
    const { rerender } = render(<TestMessage {...props} message={{ ...own, status: 'sending' }} />);
    expect(said().textContent).toBe('');
    rerender(<TestMessage {...props} message={{ ...own, status: 'error' }} />);
    expect(said()).toHaveTextContent('Not delivered');
    rerender(<TestMessage {...props} message={{ ...own, status: 'sent' }} />);
    expect(said()).toHaveTextContent('Not delivered');

    rerender(<TestMessage {...props} message={{ ...message, status: 'streaming' }} />);
    rerender(
      <TestMessage
        {...props}
        message={{ ...message, status: 'streaming', parts: [{ type: 'text', text: 'More' }] }}
      />
    );
    expect(said()).toHaveTextContent('Not delivered');
    rerender(<TestMessage {...props} message={message} />);
    expect(said()).toHaveTextContent('Answer finished');

    rerender(<TestMessage {...props} message={{ ...message, status: 'streaming' }} />);
    rerender(<TestMessage {...props} message={{ ...message, status: 'cancelled' }} />);
    expect(said()).toHaveTextContent('Stopped');
  });

  it('leaves a failed answer to its alert', () => {
    const { rerender } = render(
      <TestMessage {...props} message={{ ...message, status: 'streaming' }} />
    );
    rerender(<TestMessage {...props} message={{ ...message, status: 'error' }} />);
    expect(said().textContent).toBe('');
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('gives focus to the message of a MessageList when its editor closes', async () => {
    render(
      <MessageList
        messages={[own]}
        renderMessage={({ message: item }) => (
          <TestMessage {...props} message={item} onEdit={jest.fn()} />
        )}
      />
    );
    await userEvent.click(button('More actions'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit message' }), '{Escape}');
    await waitFor(() => expect(article()).toHaveFocus());
  });
});

import { render, screen, userEvent } from '@mantine-tests/core';
import { renderHook } from '@testing-library/react';
import { MantineThemeProvider } from '@mantine/core';
import React from 'react';
import {
  MessageListItemProvider,
  type MessageListItemValue,
} from '../MessageList/MessageList.context';
import { useMessageList } from '../MessageList/use-message-list';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { useMessageContext } from './Message.context';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
  reactions: [{ emoji: '👍', users: [maya] }],
};
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const root = (container: HTMLElement) => container.querySelector('.mantine-Message-root')!;
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const withAdd = (ui: React.ReactNode) => (
  <MantineThemeProvider
    theme={{ components: { MessageReactions: { defaultProps: { withAddButton: true } } } }}
    inherit
  >
    {ui}
  </MantineThemeProvider>
);

describe('Message extras', () => {
  it('ends the reactions with a chip that adds one, with withAddButton of Message.Reactions and onReact', async () => {
    const onReact = jest.fn();
    const { container, rerender } = render(withAdd(<TestMessage {...props} />));
    expect(part(container, 'reactionAdd')).not.toBeInTheDocument();

    rerender(<TestMessage {...props} onReact={onReact} />);
    expect(part(container, 'reactionAdd')).not.toBeInTheDocument();

    rerender(withAdd(<TestMessage {...props} onReact={onReact} />));
    const chip = part(container, 'reactionAdd')!;
    expect(part(container, 'reactions')!.lastElementChild).toBe(chip);
    expect(chip).toHaveAccessibleName('Add reaction');
    await userEvent.click(chip);
    await userEvent.click(await screen.findByRole('button', { name: '🙏' }));
    expect(onReact).toHaveBeenCalledWith(message, '🙏');

    rerender(
      withAdd(<TestMessage {...props} onReact={onReact} message={{ ...message, reactions: [] }} />)
    );
    expect(part(container, 'reactions')).not.toBeInTheDocument();
  });

  it('marks a selected message, in words for screen readers', () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    expect(root(container)).not.toHaveAttribute('data-selected');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM Launch is on/);

    rerender(<TestMessage {...props} selected />);
    expect(root(container)).toHaveAttribute('data-selected', 'true');
    expect(screen.getByRole('article')).toHaveAccessibleName(
      /^Selected Maya Chen 9:41 AM Launch is on/
    );

    rerender(<TestMessage {...props} selected labels={{ selected: 'Ausgewählt' }} />);
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Ausgewählt /);
  });

  it('marks the last message of a group, for bubble tails', () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    expect(root(container)).not.toHaveAttribute('data-last-in-group');
    rerender(<TestMessage {...props} lastInGroup />);
    expect(root(container)).toHaveAttribute('data-last-in-group', 'true');
  });

  it('hides or shows the avatar and the author with withAuthor; the name is still read', () => {
    const { container, rerender } = render(
      <TestMessage {...props} variant="row" withAuthor={false} />
    );
    expect(part(container, 'avatar')).not.toBeInTheDocument();
    expect(part(container, 'author')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM/);

    rerender(<TestMessage {...props} own withAuthor />);
    expect(part(container, 'avatar')).toBeInTheDocument();
    expect(part(container, 'author')).toHaveTextContent('Maya Chen');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM/);

    rerender(<TestMessage {...props} continued withAuthor />);
    expect(part(container, 'author')).toBeInTheDocument();
  });

  it('shows the picture of the message that is answered in the quote', () => {
    const replyTo = { id: '0', author: maya, text: 'Photo', image: '/mockup.png' };
    const { container, rerender } = render(
      <TestMessage {...props} message={{ ...message, replyTo }} />
    );
    const image = part(container, 'quoteImage')!;
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveAttribute('src', '/mockup.png');
    expect(image).toHaveAttribute('alt', '');
    expect(part(container, 'quote')).toHaveTextContent('In reply toMaya ChenPhoto');

    rerender(<TestMessage {...props} message={{ ...message, replyTo: { id: '0', text: 'Hi' } }} />);
    expect(part(container, 'quoteImage')).not.toBeInTheDocument();
  });

  it('takes the store and its place from the item of a MessageList; a store of its own wins', () => {
    const { behavior } = renderHook(() =>
      useMessageList({ messages: [message], currentUserId: 'maya', onReact: jest.fn() })
    ).result.current;
    const item: MessageListItemValue = {
      setLabelledBy: jest.fn(),
      setKeyDown: jest.fn(),
      focus: jest.fn(),
      announce: jest.fn(),
      behavior,
      continued: true,
      lastInGroup: false,
      selected: true,
      last: true,
    };
    const { container, rerender } = render(
      <MessageListItemProvider value={item}>
        <Message message={message} />
      </MessageListItemProvider>
    );
    expect(root(container)).toHaveAttribute('data-own', 'true');
    expect(root(container)).toHaveAttribute('data-continued', 'true');
    expect(root(container)).toHaveAttribute('data-selected', 'true');
    expect(screen.getByRole('button', { name: '👍 1: You' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    rerender(
      <MessageListItemProvider value={item}>
        <TestMessage message={message} currentUserId="omar" continued={false} />
      </MessageListItemProvider>
    );
    expect(root(container)).not.toHaveAttribute('data-own');
    expect(root(container)).not.toHaveAttribute('data-continued');
    expect(screen.getByRole('img', { name: '👍 1: Maya Chen' })).toBeInTheDocument();
  });

  it('has only Copy without a store, and is own by role', () => {
    const { container } = render(<Message message={message} timeZone="UTC" />);
    expect(root(container)).toHaveAttribute('data-own', 'true');
    expect(screen.getByRole('img', { name: '👍 1: Maya Chen' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))
    ).toEqual(['Copy']);
  });

  it('allows no regenerate, no viewer and no quote press without a store', () => {
    let answers: boolean[] = [];
    function Probe() {
      const ctx = useMessageContext();
      answers = [
        ctx.canRegenerate({ ...message, role: 'assistant' }),
        ctx.canOpenMedia({ type: 'file', name: 'a.png', url: '/a.png', mediaType: 'image/png' }),
        ctx.getQuoteClick('0') !== undefined,
      ];
      return null;
    }
    render(
      <Message message={{ ...message, replyTo: { id: '0', text: 'Hi' } }}>
        <Message.Quote />
        <Probe />
      </Message>
    );
    expect(answers).toEqual([false, false, false]);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is own by currentUserId of its store', () => {
    const { container, rerender } = render(<TestMessage message={message} currentUserId="maya" />);
    expect(root(container)).toHaveAttribute('data-own', 'true');

    rerender(<TestMessage message={message} currentUserId="omar" />);
    expect(root(container)).not.toHaveAttribute('data-own');
  });

  it('gives a system message no actions, also with a store', () => {
    const { container } = render(
      <TestMessage
        message={{ ...message, role: 'system' }}
        onReply={jest.fn()}
        onReact={jest.fn()}
        onDelete={jest.fn()}
        canDelete={() => true}
      >
        <Message.Body />
        <Message.Actions />
        <Message.Reactions />
      </TestMessage>
    );
    expect(part(container, 'actions')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

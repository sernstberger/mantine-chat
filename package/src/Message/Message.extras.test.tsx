import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import {
  MessageListItemProvider,
  type MessageListItemValue,
} from '../MessageList/MessageList.context';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
  reactions: [{ emoji: '👍', users: [maya] }],
};
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const root = (container: HTMLElement) => container.querySelector('.mantine-Message-root')!;
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);

describe('Message extras', () => {
  it('ends the reactions with a chip that adds one, with withAddReactionButton and onReact', async () => {
    const onReact = jest.fn();
    const { container, rerender } = render(<Message {...props} withAddReactionButton />);
    expect(part(container, 'reactionAdd')).not.toBeInTheDocument();

    rerender(<Message {...props} onReact={onReact} />);
    expect(part(container, 'reactionAdd')).not.toBeInTheDocument();

    rerender(<Message {...props} withAddReactionButton onReact={onReact} />);
    const chip = part(container, 'reactionAdd')!;
    expect(part(container, 'reactions')!.lastElementChild).toBe(chip);
    expect(chip).toHaveAccessibleName('Add reaction');
    await userEvent.click(chip);
    await userEvent.click(await screen.findByRole('button', { name: '🙏' }));
    expect(onReact).toHaveBeenCalledWith(message, '🙏');

    rerender(
      <Message
        {...props}
        withAddReactionButton
        onReact={onReact}
        message={{ ...message, reactions: [] }}
      />
    );
    expect(part(container, 'reactions')).not.toBeInTheDocument();
  });

  it('marks a selected message, in words for screen readers', () => {
    const { container, rerender } = render(<Message {...props} />);
    expect(root(container)).not.toHaveAttribute('data-selected');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM Launch is on/);

    rerender(<Message {...props} selected />);
    expect(root(container)).toHaveAttribute('data-selected', 'true');
    expect(screen.getByRole('article')).toHaveAccessibleName(
      /^Selected Maya Chen 9:41 AM Launch is on/
    );

    rerender(<Message {...props} selected labels={{ selected: 'Ausgewählt' }} />);
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Ausgewählt /);
  });

  it('marks the last message of a group, for bubble tails', () => {
    const { container, rerender } = render(<Message {...props} />);
    expect(root(container)).not.toHaveAttribute('data-last-in-group');
    rerender(<Message {...props} lastInGroup />);
    expect(root(container)).toHaveAttribute('data-last-in-group', 'true');
  });

  it('hides or shows the avatar and the author with withAuthor; the name is still read', () => {
    const { container, rerender } = render(<Message {...props} variant="row" withAuthor={false} />);
    expect(part(container, 'avatar')).not.toBeInTheDocument();
    expect(part(container, 'author')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM/);

    rerender(<Message {...props} own withAuthor />);
    expect(part(container, 'avatar')).toBeInTheDocument();
    expect(part(container, 'author')).toHaveTextContent('Maya Chen');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen 9:41 AM/);

    rerender(<Message {...props} continued withAuthor />);
    expect(part(container, 'author')).toBeInTheDocument();
  });

  it('shows the picture of the message that is answered in the quote', () => {
    const replyTo = { id: '0', author: maya, text: 'Photo', image: '/mockup.png' };
    const { container, rerender } = render(
      <Message {...props} message={{ ...message, replyTo }} />
    );
    const image = part(container, 'quoteImage')!;
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveAttribute('src', '/mockup.png');
    expect(image).toHaveAttribute('alt', '');
    expect(part(container, 'quote')).toHaveTextContent('In reply toMaya ChenPhoto');

    rerender(<Message {...props} message={{ ...message, replyTo: { id: '0', text: 'Hi' } }} />);
    expect(part(container, 'quoteImage')).not.toBeInTheDocument();
  });

  it('takes own and currentUserId from the item of a MessageList, unless it has its own', () => {
    const item = {
      setLabelledBy: jest.fn(),
      setKeyDown: jest.fn(),
      focus: jest.fn(),
      announce: jest.fn(),
      own: false,
    };
    const inList = (value: Partial<MessageListItemValue>, ui: React.ReactNode) => (
      <MessageListItemProvider value={{ ...item, ...value }}>{ui}</MessageListItemProvider>
    );
    const { container, rerender } = render(
      inList(
        { own: true, currentUserId: 'maya' },
        <Message message={message} onReact={jest.fn()} />
      )
    );
    expect(root(container)).toHaveAttribute('data-own', 'true');
    expect(screen.getByRole('button', { name: '👍 1: You' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    rerender(
      inList(
        { own: true, currentUserId: 'maya' },
        <Message message={message} onReact={jest.fn()} own={false} currentUserId="omar" />
      )
    );
    expect(root(container)).not.toHaveAttribute('data-own');
    expect(screen.getByRole('button', { name: '👍 1: Maya Chen' })).toBeInTheDocument();

    rerender(<Message message={message} />);
    expect(root(container)).toHaveAttribute('data-own', 'true');
  });
});

import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-03T09:41:00Z',
  parts: [{ type: 'text', text: 'Which header do we ship?' }],
  thread: {
    count: 12,
    lastReplyAt: '2026-11-04T16:20:00Z',
    participants: [
      { id: 'omar', name: 'Omar Haddad' },
      { id: 'lena', name: 'Lena Vogel', avatar: '/lena.png' },
    ],
  },
};
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const summary = (container: HTMLElement) => container.querySelector('.mantine-Message-thread');
const withThread = (thread: ChatMessage['thread']) => ({ ...message, thread });

describe('Message thread summary', () => {
  it('shows the number of replies, the last repliers and the day of the last reply, under the reactions', () => {
    const { container } = render(
      <Message
        {...props}
        message={{ ...message, reactions: [{ emoji: '👍', users: [{ id: 'a', name: 'A' }] }] }}
      />
    );
    expect(summary(container)).toHaveTextContent('12 repliesLast reply Nov 4');
    expect(summary(container)!.querySelector('time')).toHaveAttribute(
      'datetime',
      '2026-11-04T16:20:00.000Z'
    );
    expect(summary(container)!.querySelectorAll('.mantine-Avatar-root')).toHaveLength(2);
    expect(container.querySelector('.mantine-Message-threadAvatars')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    expect(summary(container)!.previousElementSibling).toHaveClass('mantine-Message-reactions');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows nothing without a thread or for a thread without replies', () => {
    const { container, rerender } = render(<Message {...props} message={withThread(undefined)} />);
    expect(summary(container)).not.toBeInTheDocument();
    rerender(<Message {...props} message={withThread({ count: 0 })} />);
    expect(summary(container)).not.toBeInTheDocument();
  });

  it('shows only the count without repliers and a time, and no time for a value that is not a date', () => {
    const { container, rerender } = render(
      <Message {...props} message={withThread({ count: 1 })} />
    );
    expect(summary(container)).toHaveTextContent(/^1 reply$/);
    expect(summary(container)!.querySelector('.mantine-Avatar-root')).not.toBeInTheDocument();

    rerender(<Message {...props} message={withThread({ count: 2, lastReplyAt: 'soon' })} />);
    expect(summary(container)).toHaveTextContent(/^2 replies$/);
  });

  it('is a button that calls onOpenThread with the message', async () => {
    const onOpenThread = jest.fn();
    render(<Message {...props} onOpenThread={onOpenThread} />);
    await userEvent.click(screen.getByRole('button', { name: '12 replies Last reply Nov 4' }));
    expect(onOpenThread).toHaveBeenCalledWith(message);
  });

  it('takes its words from labels and the day from the locale', () => {
    const { container } = render(
      <Message
        {...props}
        locale="de"
        labels={{
          replies: (count) => `${count} Antworten`,
          lastReply: (time) => `Zuletzt ${time}`,
        }}
      />
    );
    expect(summary(container)).toHaveTextContent('12 AntwortenZuletzt 4. Nov.');
  });

  it('renders Message.Thread where it is placed, with its own props', () => {
    const { container } = render(
      <Message {...props}>
        <Message.Thread className="mine" data-test="thread" />
        <Message.Body />
      </Message>
    );
    expect(summary(container)).toHaveClass('mine');
    expect(summary(container)).toHaveAttribute('data-test', 'thread');
    expect(summary(container)!.nextElementSibling).toHaveClass('mantine-Message-body');
  });

  it('marks unread replies with a dot and bold words: a count, or "New replies"', () => {
    const { container, rerender } = render(<Message {...props} />);
    const unread = () => container.querySelector('.mantine-Message-threadUnread');
    expect(summary(container)).not.toHaveAttribute('data-unread');
    expect(unread()).not.toBeInTheDocument();

    rerender(<Message {...props} message={withThread({ count: 12, unread: 2 })} />);
    expect(summary(container)).toHaveAttribute('data-unread', 'true');
    expect(unread()).toHaveTextContent(/^2 new$/);
    expect(screen.getByRole('article')).toHaveAccessibleName(/12 replies 2 new$/);

    rerender(<Message {...props} message={withThread({ count: 12, unread: true })} />);
    expect(unread()).toHaveTextContent(/^New replies$/);

    rerender(<Message {...props} message={withThread({ count: 12, unread: 0 })} />);
    expect(summary(container)).not.toHaveAttribute('data-unread');
    expect(unread()).not.toBeInTheDocument();

    rerender(
      <Message
        {...props}
        labels={{ unreadReplies: (count) => `${count} neu`, newReplies: 'Neue Antworten' }}
        message={withThread({ count: 12, unread: 3 })}
      />
    );
    expect(unread()).toHaveTextContent(/^3 neu$/);
  });
});

import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage, ChatMessageStatus } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: MessageProps = { message, own: true, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const read: ChatMessage = { ...message, status: 'read', readAt: '2026-11-13T15:30:00Z' };

describe('Message read time and status options', () => {
  it('shows when the message was read after the word: "Read 3:30 PM"', () => {
    const { container, rerender } = render(<Message {...props} message={read} />);
    expect(part(container, 'state')).toHaveTextContent(/^Read 3:30 PM$/);
    expect(screen.getByRole('article')).toHaveAccessibleName(
      'You 9:41 AM Launch is on Read 3:30 PM'
    );

    rerender(
      <Message {...props} message={read} labels={{ readAt: (time) => `Gelesen um ${time}` }} />
    );
    expect(part(container, 'state')).toHaveTextContent('Gelesen um 3:30 PM');
  });

  it('keeps the plain word without a read time, for one that is not a date and for another status', () => {
    const { container, rerender } = render(
      <Message {...props} message={{ ...read, readAt: undefined }} />
    );
    expect(part(container, 'state')).toHaveTextContent(/^Read$/);

    rerender(<Message {...props} message={{ ...read, readAt: 'soon' }} />);
    expect(part(container, 'state')).toHaveTextContent(/^Read$/);

    rerender(<Message {...props} message={{ ...read, status: 'delivered' }} />);
    expect(part(container, 'state')).toHaveTextContent(/^Delivered$/);
  });

  it('names the read icon with the read time', () => {
    render(<Message {...props} withStatusIcons message={read} />);
    expect(screen.getByRole('img', { name: 'Read 3:30 PM' })).toBeInTheDocument();
  });

  it.each<[ChatMessageStatus, string]>([
    ['read', 'Read'],
    ['cancelled', 'Stopped'],
  ])(
    'shows no time after "%s" with timeDisplay="never": it stays for screen readers',
    (status, word) => {
      const { container } = render(
        <Message {...props} timeDisplay="never" message={{ ...message, status }} />
      );
      expect(part(container, 'meta')).not.toHaveAttribute('data-hidden');
      expect(part(container, 'state')).toHaveTextContent(word);
      expect(part(container, 'time')).toHaveAttribute('data-hidden', 'true');
      expect(part(container, 'time')).toHaveTextContent('9:41 AM');
      expect(part(container, 'body')).toHaveAttribute('title', '9:41 AM');
      expect(screen.getByRole('article')).toHaveAccessibleName(`You 9:41 AM Launch is on ${word}`);
    }
  );

  it('does not mark the time hidden while it shows', () => {
    const { container } = render(<Message {...props} />);
    expect(part(container, 'time')).not.toHaveAttribute('data-hidden');
  });

  it.each<ChatMessageStatus>(['sending', 'sent', 'delivered', 'read'])(
    'hides the %s status with withStatus={false}, in words and as an icon',
    (status) => {
      const { container, rerender } = render(
        <Message {...props} withStatus={false} message={{ ...message, status }} />
      );
      expect(part(container, 'status')).not.toBeInTheDocument();

      rerender(
        <Message {...props} withStatus={false} withStatusIcons message={{ ...message, status }} />
      );
      expect(part(container, 'status')).not.toBeInTheDocument();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    }
  );

  it('keeps a failed send, a stopped answer and the edited note with withStatus={false}', () => {
    const onRetry = jest.fn();
    const { container, rerender } = render(
      <Message
        {...props}
        withStatus={false}
        onRetry={onRetry}
        message={{ ...message, status: 'error' }}
      />
    );
    expect(part(container, 'state')).toHaveTextContent('Not delivered');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();

    rerender(
      <Message {...props} withStatus={false} message={{ ...message, status: 'cancelled' }} />
    );
    expect(part(container, 'state')).toHaveTextContent('Stopped');

    rerender(
      <Message
        {...props}
        withStatus={false}
        message={{ ...message, status: 'read', edited: true }}
      />
    );
    expect(part(container, 'state')).not.toBeInTheDocument();
    expect(part(container, 'edited')).toHaveTextContent(/^Edited$/);
  });

  it('keeps withStatus off the root element', () => {
    const { container } = render(<Message {...props} withStatus={false} />);
    expect(part(container, 'root')).not.toHaveAttribute('withstatus');
  });
});

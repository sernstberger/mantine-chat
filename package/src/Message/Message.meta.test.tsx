import { render, screen, userEvent } from '@mantine-tests/core';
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
const withStatus = (status: ChatMessageStatus, more?: Partial<ChatMessage>) => ({
  ...message,
  status,
  ...more,
});
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);

describe('Message time and status', () => {
  it('composes Message.Meta from Message.Time, Message.Edited and Message.Status', () => {
    const { container } = render(
      <Message {...props} message={withStatus('read', { edited: true })} />
    );
    const meta = part(container, 'meta')!;
    expect([...meta.children].map((child) => child.className.split(' ')[0])).toEqual([
      'time',
      'edited',
      'status',
    ]);
    expect(part(container, 'time')!.tagName).toBe('TIME');
    expect(part(container, 'time')).toHaveAttribute('datetime', '2026-11-13T09:41:00.000Z');
    expect(part(container, 'edited')).toHaveTextContent(/^Edited$/);
    expect(part(container, 'status')).toHaveTextContent(/^Read$/);
    expect(part(container, 'state')).toHaveTextContent(/^Read$/);
    expect(screen.getByRole('article')).toHaveAccessibleName(/Launch is on Edited Read$/);
  });

  it('renders no status part for a message that has neither a status nor an edit, and no time for a bad date', () => {
    const { container, rerender } = render(<Message {...props} message={withStatus('sent')} />);
    expect(part(container, 'status')).not.toBeInTheDocument();
    expect(part(container, 'time')).toHaveTextContent('9:41 AM');

    rerender(<Message {...props} message={{ ...message, createdAt: 'soon' }} />);
    expect(part(container, 'time')).not.toBeInTheDocument();
  });

  it('puts the default parts, the time and the status inside the bubble with Message.Parts', () => {
    const { container } = render(
      <Message {...props} message={withStatus('delivered')}>
        <Message.Body>
          <Message.Parts />
          <Message.Time className="mine" data-test="time">
            Just now
          </Message.Time>
          <Message.Status className="mine" data-test="status" />
        </Message.Body>
      </Message>
    );
    const body = part(container, 'body')!;
    expect(body).toHaveTextContent('Launch is onJust nowDelivered');
    expect(part(container, 'time')).toHaveClass('mine');
    expect(part(container, 'time')).toHaveAttribute('data-test', 'time');
    expect(part(container, 'status')).toHaveClass('mine');
    expect(part(container, 'status')).toHaveAttribute('data-test', 'status');
    expect(screen.getByRole('article')).toHaveAccessibleName('You Just now Launch is on Delivered');
  });

  it('keeps the editor, the deleted note and the loader in Message.Parts', () => {
    const { container, rerender } = render(
      <Message {...props} message={{ ...message, deleted: true }}>
        <Message.Body>
          <Message.Parts />
        </Message.Body>
      </Message>
    );
    expect(part(container, 'deleted')).toHaveTextContent('Message deleted');

    rerender(
      <Message {...props} message={{ ...message, parts: [], status: 'streaming' }}>
        <Message.Body>
          <Message.Parts />
        </Message.Body>
      </Message>
    );
    expect(screen.getByRole('status', { name: 'Writing' })).toBeInTheDocument();
  });

  it.each<[ChatMessageStatus, string]>([
    ['sending', 'Sending'],
    ['sent', 'Sent'],
    ['delivered', 'Delivered'],
    ['read', 'Read'],
    ['error', 'Not delivered'],
  ])('shows the %s status as an icon named in words with withStatusIcons', async (status, name) => {
    const { container } = render(
      <Message {...props} withStatusIcons message={withStatus(status)} onRetry={jest.fn()} />
    );
    const icon = screen.getByRole('img', { name });
    expect(icon).toHaveClass('mantine-Message-statusIcon');
    expect(icon).toHaveAttribute('data-status', status);
    expect(icon.querySelector('svg')).toBeInTheDocument();
    expect(part(container, 'state')).toHaveTextContent(/^$/);
    expect(screen.getByRole('article')).toHaveAccessibleName(`You 9:41 AM Launch is on ${name}`);

    await userEvent.hover(icon);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(name);
  });

  it('keeps words for a status without an icon, and Retry after the error icon', () => {
    const onRetry = jest.fn();
    const { container, rerender } = render(
      <Message {...props} withStatusIcons message={withStatus('cancelled')} />
    );
    expect(part(container, 'state')).toHaveTextContent('Stopped');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    rerender(
      <Message {...props} withStatusIcons message={withStatus('error')} onRetry={onRetry} />
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(part(container, 'status')).toContainElement(screen.getByRole('button'));

    rerender(<Message {...props} message={withStatus('sent')} />);
    expect(part(container, 'status')).not.toBeInTheDocument();
  });

  it('takes icons and withIcons on Message.Status', () => {
    const { rerender } = render(
      <Message {...props} message={withStatus('read')}>
        <Message.Status withIcons icons={{ read: <svg data-testid="eye" /> }} />
      </Message>
    );
    expect(screen.getByRole('img', { name: 'Read' })).toContainElement(screen.getByTestId('eye'));

    rerender(
      <Message {...props} withStatusIcons message={withStatus('read')} labels={{ read: 'Gelesen' }}>
        <Message.Status withIcons={false} />
      </Message>
    );
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Gelesen')).toBeInTheDocument();
  });

  it('exposes the parts as static components', () => {
    expect(Message.Time.displayName).toBe('mantine-chat/MessageTime');
    expect(Message.Status.displayName).toBe('mantine-chat/MessageStatus');
    expect(Message.Parts.displayName).toBe('mantine-chat/MessageParts');
    expect(Message.Time.classes).toBe(Message.classes);
    expect(Message.Status.classes).toBe(Message.classes);
  });
});

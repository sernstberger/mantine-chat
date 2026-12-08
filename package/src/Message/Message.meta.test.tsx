import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage, ChatMessageStatus } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: TestMessageProps = { message, own: true, timeZone: 'UTC', withCopyButton: false };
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
      <TestMessage {...props} message={withStatus('read', { edited: true })} />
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
    const { container, rerender } = render(<TestMessage {...props} message={withStatus('sent')} />);
    expect(part(container, 'status')).not.toBeInTheDocument();
    expect(part(container, 'time')).toHaveTextContent('9:41 AM');

    rerender(<TestMessage {...props} message={{ ...message, createdAt: 'soon' }} />);
    expect(part(container, 'time')).not.toBeInTheDocument();
  });

  it('puts the default parts, the time and the status inside the bubble with Message.Parts', () => {
    const { container } = render(
      <TestMessage {...props} message={withStatus('delivered')}>
        <Message.Body>
          <Message.Parts />
          <Message.Time className="mine" data-test="time">
            Just now
          </Message.Time>
          <Message.Status className="mine" data-test="status" />
        </Message.Body>
      </TestMessage>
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
      <TestMessage {...props} message={{ ...message, deleted: true }}>
        <Message.Body>
          <Message.Parts />
        </Message.Body>
      </TestMessage>
    );
    expect(part(container, 'deleted')).toHaveTextContent('Message deleted');

    rerender(
      <TestMessage {...props} message={{ ...message, parts: [], status: 'streaming' }}>
        <Message.Body>
          <Message.Parts />
        </Message.Body>
      </TestMessage>
    );
    expect(screen.getByText('Writing')).toHaveAttribute('role', 'status');
  });

  it.each<[ChatMessageStatus, string]>([
    ['sending', 'Sending'],
    ['sent', 'Sent'],
    ['delivered', 'Delivered'],
    ['read', 'Read'],
    ['error', 'Not delivered'],
  ])(
    'shows the %s status as an icon named in words with withIcons of Message.Status',
    async (status, name) => {
      const { container } = render(
        <TestMessage
          {...props}
          parts={{ MessageStatus: { withIcons: true } }}
          message={withStatus(status)}
          onRetry={jest.fn()}
        />
      );
      const icon = screen.getByRole('img', { name });
      expect(icon).toHaveClass('mantine-Message-statusIcon');
      expect(icon).toHaveAttribute('data-status', status);
      expect(icon.querySelector('svg')).toBeInTheDocument();
      expect(part(container, 'state')).toHaveTextContent(/^$/);
      expect(screen.getByRole('article')).toHaveAccessibleName(`You 9:41 AM Launch is on ${name}`);

      await userEvent.hover(icon);
      expect(await screen.findByRole('tooltip')).toHaveTextContent(name);
    }
  );

  it('keeps words for a status without an icon, and Retry after the error icon', () => {
    const onRetry = jest.fn();
    const { container, rerender } = render(
      <TestMessage
        {...props}
        parts={{ MessageStatus: { withIcons: true } }}
        message={withStatus('cancelled')}
      />
    );
    expect(part(container, 'state')).toHaveTextContent('Stopped');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    rerender(
      <TestMessage
        {...props}
        parts={{ MessageStatus: { withIcons: true } }}
        message={withStatus('error')}
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(part(container, 'status')).toContainElement(screen.getByRole('button'));

    rerender(<TestMessage {...props} message={withStatus('sent')} />);
    expect(part(container, 'status')).not.toBeInTheDocument();
  });

  it('takes icons and withIcons on Message.Status', () => {
    const { rerender } = render(
      <TestMessage {...props} message={withStatus('read')}>
        <Message.Status withIcons icons={{ read: <svg data-testid="eye" /> }} />
      </TestMessage>
    );
    expect(screen.getByRole('img', { name: 'Read' })).toContainElement(screen.getByTestId('eye'));

    rerender(
      <TestMessage
        {...props}
        parts={{ MessageStatus: { withIcons: true } }}
        message={withStatus('read')}
        labels={{ read: 'Gelesen' }}
      >
        <Message.Status withIcons={false} />
      </TestMessage>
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

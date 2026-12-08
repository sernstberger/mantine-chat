import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const me = { id: 'me', name: 'Steve' };
const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const reply: ChatMessage = {
  ...message,
  replyTo: { id: '0', author: me, text: 'Are we on?', image: 'photo.png' },
};
const reacted: ChatMessage = { ...message, reactions: [{ emoji: '👍', users: [me] }] };
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const root = (container: HTMLElement) => part(container, 'root')!;
const names = (element: Element) =>
  [...element.children].flatMap(
    (child) => /mantine-Message-(\w+)/.exec(child.className)?.[1] ?? []
  );

describe('Message bubble layout', () => {
  it('puts the time and the status in the body with Message.Meta after Message.Parts, and marks it there', () => {
    const { container } = render(
      <TestMessage {...props} message={{ ...message, status: 'read' }}>
        <Message.Author />
        <Message.Body>
          <Message.Parts />
          <Message.Meta />
        </Message.Body>
      </TestMessage>
    );
    expect(names(root(container))).toEqual(['author', 'body']);
    expect(names(part(container, 'body')!)).toEqual(['text', 'meta']);
    expect(part(container, 'meta')).toHaveTextContent('9:41 AMRead');
    expect(part(container, 'meta')).toHaveAttribute('data-in-body', 'true');
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on Read');

    const { container: under } = render(<TestMessage {...props} />);
    expect(part(under, 'meta')).not.toHaveAttribute('data-in-body');
    expect(names(part(under, 'body')!)).toEqual(['text']);
  });

  it('puts the reactions on the bubble with Message.Reactions in the body, and marks them there', () => {
    const { container } = render(
      <TestMessage {...props} message={reacted}>
        <Message.Body>
          <Message.Parts />
          <Message.Reactions mod={{ mine: true }} />
        </Message.Body>
      </TestMessage>
    );
    expect(names(part(container, 'body')!)).toEqual(['text', 'reactions']);
    expect(part(container, 'reactions')).toHaveAttribute('data-in-body', 'true');
    expect(part(container, 'reactions')).toHaveAttribute('data-mine', 'true');

    const { container: under } = render(<TestMessage {...props} message={reacted} />);
    expect(names(root(under))).toEqual(['avatar', 'author', 'body', 'reactions', 'meta']);
    expect(part(under, 'reactions')).not.toHaveAttribute('data-in-body');
  });

  it('marks a quote that is inside the body, so it fills the bubble', () => {
    const { container } = render(
      <TestMessage {...props} message={reply} currentUserId="me">
        <Message.Body>
          <Message.Quote />
          <Message.Parts />
        </Message.Body>
      </TestMessage>
    );
    const quote = part(container, 'quote')!;
    expect(quote).toHaveAttribute('data-in-body', 'true');
    expect(quote).toHaveAttribute('data-own', 'true');
    expect(names(quote)).toEqual(['quoteImage', 'quoteAuthor', 'quoteText']);

    const { container: above } = render(<TestMessage {...props} message={reply} />);
    expect(part(above, 'quote')).not.toHaveAttribute('data-in-body');
  });

  it('puts the quote where it is among the children: above the avatar and the author', () => {
    const { container } = render(
      <TestMessage {...props} variant="row" message={reply}>
        <Message.Quote />
        <Message.Avatar />
        <Message.Author />
        <Message.Body />
      </TestMessage>
    );
    expect(names(root(container))).toEqual(['quote', 'avatar', 'author', 'body']);
  });

  it('keeps the quote above the body by default', () => {
    const { container } = render(<TestMessage {...props} variant="row" message={reply} />);
    expect(names(root(container))).toEqual(['avatar', 'author', 'quote', 'body', 'meta']);
  });

  it('marks the message with keepBubble, so a deleted one and one of emoji keep the bubble', () => {
    const { container } = render(
      <TestMessage {...props} keepBubble message={{ ...message, deleted: true }} />
    );
    expect(root(container)).toHaveAttribute('data-keep-bubble', 'true');
    expect(root(container)).toHaveAttribute('data-deleted', 'true');
    expect(root(container)).not.toHaveAttribute('keepbubble');

    const { container: plain } = render(<TestMessage {...props} />);
    expect(root(plain)).not.toHaveAttribute('data-keep-bubble');
  });

  it('marks the buttons of the delete dialog with the number of scopes, so two stack where they do not fit', async () => {
    render(
      <TestMessage
        {...props}
        own
        onDelete={jest.fn()}
        deleteScopes={() => ['me', 'everyone']}
        classNames={{ deleteButtons: 'my-buttons' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('dialog');
    const buttons = dialog.querySelector('.mantine-Message-deleteButtons')!;
    expect(buttons).toHaveClass('my-buttons');
    expect(buttons).toHaveAttribute('data-scopes', '2');
    expect([...buttons.children].map((button) => button.textContent)).toEqual([
      'Cancel',
      'Delete for me',
      'Delete for everyone',
    ]);
  });
});

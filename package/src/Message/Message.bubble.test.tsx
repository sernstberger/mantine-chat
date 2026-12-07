import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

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
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const root = (container: HTMLElement) => part(container, 'root')!;
const names = (element: Element) =>
  [...element.children].flatMap(
    (child) => /mantine-Message-(\w+)/.exec(child.className)?.[1] ?? []
  );

describe('Message bubble layout', () => {
  it('puts the time and the status in the body, after the parts, with timePosition="inline"', () => {
    const { container } = render(
      <Message {...props} timePosition="inline" message={{ ...message, status: 'read' }} />
    );
    expect(root(container)).toHaveAttribute('data-time-position', 'inline');
    expect(names(root(container))).toEqual(['avatar', 'author', 'body']);
    expect(names(part(container, 'body')!)).toEqual(['text', 'meta']);
    expect(part(container, 'meta')).toHaveTextContent('9:41 AMRead');
    expect(part(container, 'meta')).toHaveAttribute('data-in-body', 'true');
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on Read');
  });

  it('marks Message.Meta that an app puts in the body, and not one under it', () => {
    const { container } = render(
      <Message {...props}>
        <Message.Body>
          <Message.Parts />
          <Message.Meta />
        </Message.Body>
      </Message>
    );
    expect(part(container, 'meta')).toHaveAttribute('data-in-body', 'true');

    const { container: under } = render(<Message {...props} />);
    expect(part(under, 'meta')).not.toHaveAttribute('data-in-body');
  });

  it('keeps the reactions under the body with reactionsPosition="edge", marked to hang on its edge', () => {
    const { container } = render(<Message {...props} message={reacted} reactionsPosition="edge" />);
    expect(root(container)).toHaveAttribute('data-reactions-position', 'edge');
    expect(names(root(container))).toEqual(['avatar', 'author', 'body', 'reactions', 'meta']);
  });

  it('marks a quote that is inside the body, so it fills the bubble', () => {
    const { container } = render(
      <Message {...props} message={reply} currentUserId="me">
        <Message.Body>
          <Message.Quote />
          <Message.Parts />
        </Message.Body>
      </Message>
    );
    const quote = part(container, 'quote')!;
    expect(quote).toHaveAttribute('data-in-body', 'true');
    expect(quote).toHaveAttribute('data-own', 'true');
    expect(names(quote)).toEqual(['quoteImage', 'quoteAuthor', 'quoteText']);

    const { container: above } = render(<Message {...props} message={reply} />);
    expect(part(above, 'quote')).not.toHaveAttribute('data-in-body');
  });

  it('puts the quote above the avatar and the author with quotePosition="top"', () => {
    const { container } = render(
      <Message {...props} variant="row" message={reply} quotePosition="top" />
    );
    expect(root(container)).toHaveAttribute('data-quote-position', 'top');
    expect(names(root(container))).toEqual(['quote', 'avatar', 'author', 'body', 'meta']);

    const { container: beside } = render(
      <Message {...props} message={reply} quotePosition="top" avatarPosition="bottom" lastInGroup />
    );
    expect(names(root(beside))).toEqual(['quote', 'author', 'avatar', 'body', 'meta']);
  });

  it('keeps the quote above the body by default', () => {
    const { container } = render(<Message {...props} variant="row" message={reply} />);
    expect(root(container)).not.toHaveAttribute('data-quote-position');
    expect(names(root(container))).toEqual(['avatar', 'author', 'quote', 'body', 'meta']);
  });

  it('marks the message with bubbleDisplay="always", so a deleted one and one of emoji keep the bubble', () => {
    const { container } = render(
      <Message {...props} bubbleDisplay="always" message={{ ...message, deleted: true }} />
    );
    expect(root(container)).toHaveAttribute('data-bubble-display', 'always');
    expect(root(container)).toHaveAttribute('data-deleted', 'true');

    const { container: auto } = render(<Message {...props} />);
    expect(root(auto)).not.toHaveAttribute('data-bubble-display');
  });

  it('marks the buttons of the delete dialog with the number of scopes, so two stack where they do not fit', async () => {
    render(
      <Message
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

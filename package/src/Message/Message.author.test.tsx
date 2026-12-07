import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage, ChatUser } from '../types';
import { Message, MessageProps } from './Message';

const me = { id: 'me', name: 'Steve' };
const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on, @Steve' }],
  replyTo: { id: '0', author: me, text: 'Are we on?' },
};
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`.mantine-Message-${name}`)!;
const COLORS: Record<string, string> = { maya: 'grape', me: 'teal.7' };
const getAuthorColor = (author: ChatUser) => COLORS[author.id];

describe('Message author', () => {
  it('keeps the name with color, mod and a right section: no children to repeat it', () => {
    const { container } = render(
      <Message {...props}>
        <Message.Author color="#123456" mod={{ role: 'moderator' }} rightSection={<b>Mod</b>} />
        <Message.Body />
      </Message>
    );
    const author = part(container, 'author');
    expect(author).toHaveTextContent('Maya ChenMod');
    expect(author).toHaveAttribute('data-role', 'moderator');
    expect(author).toHaveAttribute('data-with-right-section', 'true');
    expect(author.style.getPropertyValue('--message-author-color')).toBe('#123456');
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen Mod Launch is on, @Steve');
  });

  it('has no color and no section mark by default, and children still replace the name', () => {
    const { container } = render(
      <Message {...props}>
        <Message.Author>Maya</Message.Author>
        <Message.Body />
      </Message>
    );
    const author = part(container, 'author');
    expect(author).toHaveTextContent(/^Maya$/);
    expect(author).not.toHaveAttribute('data-with-right-section');
    expect(author.getAttribute('style') ?? '').not.toContain('--message-author-color');
  });

  it('colors the name and the bar of the quote by author with getAuthorColor: a theme color is readable in both schemes', () => {
    const { container } = render(<Message {...props} getAuthorColor={getAuthorColor} />);
    const author = part(container, 'author');
    expect(author.style.getPropertyValue('--message-author-color')).toBe(
      'light-dark(color-mix(in srgb, var(--mantine-color-grape-9) 75%, var(--mantine-color-black)), var(--mantine-color-grape-3))'
    );

    const quote = part(container, 'quote');
    expect(quote.style.getPropertyValue('--message-quote-color')).toBe(
      'var(--mantine-color-teal-7)'
    );
    expect(container.querySelector('.mantine-Message-root')).not.toHaveAttribute('getauthorcolor');
  });

  it('leaves an author without a color, and a message without an author, as they are', () => {
    const { container } = render(
      <Message
        {...props}
        message={{ ...message, replyTo: { id: '0', text: 'Are we on?' } }}
        getAuthorColor={() => undefined}
      />
    );
    expect(part(container, 'author').getAttribute('style') ?? '').not.toContain('--message');
    expect(part(container, 'quote').getAttribute('style') ?? '').not.toContain('--message');

    const { container: anonymous } = render(
      <Message
        {...props}
        withAuthor
        message={{ ...message, author: undefined }}
        getAuthorColor={getAuthorColor}
      />
    );
    expect(part(anonymous, 'author').getAttribute('style') ?? '').not.toContain('--message');
  });

  it('prefers the color of Message.Author to getAuthorColor', () => {
    const { container } = render(
      <Message {...props} getAuthorColor={getAuthorColor}>
        <Message.Author color="red" />
        <Message.Body />
      </Message>
    );
    expect(part(container, 'author').style.getPropertyValue('--message-author-color')).toBe(
      'light-dark(color-mix(in srgb, var(--mantine-color-red-9) 75%, var(--mantine-color-black)), var(--mantine-color-red-3))'
    );
  });
});

describe('Message mentions', () => {
  const isMentioned: MessageProps['isMentioned'] = ({ parts }, userId) =>
    userId === 'me' && parts.some((item) => item.type === 'text' && item.text.includes('@Steve'));

  it('marks a message that isMentioned says mentions the current user, and screen readers hear it', () => {
    const { container } = render(
      <Message {...props} currentUserId="me" isMentioned={isMentioned} />
    );
    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute(
      'data-mentioned',
      'true'
    );
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Mentions you Maya Chen /);
  });

  it('takes the words from labels.mentioned', () => {
    render(<Message {...props} isMentioned={() => true} labels={{ mentioned: 'Names you' }} />);
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Names you /);
  });

  it('marks nothing without isMentioned, or when it says no', () => {
    const { container } = render(
      <Message {...props} currentUserId="someone" isMentioned={isMentioned} />
    );
    const root = container.querySelector('.mantine-Message-root')!;
    expect(root).not.toHaveAttribute('data-mentioned');
    expect(root).not.toHaveAttribute('ismentioned');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen /);
  });
});

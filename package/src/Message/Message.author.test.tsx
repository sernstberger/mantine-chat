import { render, screen } from '@mantine-tests/core';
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
  parts: [{ type: 'text', text: 'Launch is on, @Steve' }],
  replyTo: { id: '0', author: me, text: 'Are we on?' },
};
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`.mantine-Message-${name}`)!;
const colored: ChatMessage = {
  ...message,
  author: { ...maya, color: 'grape' },
  replyTo: { id: '0', author: { ...me, color: 'teal.7' }, text: 'Are we on?' },
};

describe('Message author', () => {
  it('keeps the name with color, mod and a right section: no children to repeat it', () => {
    const { container } = render(
      <TestMessage {...props}>
        <Message.Author color="#123456" mod={{ role: 'moderator' }} rightSection={<b>Mod</b>} />
        <Message.Body />
      </TestMessage>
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
      <TestMessage {...props}>
        <Message.Author>Maya</Message.Author>
        <Message.Body />
      </TestMessage>
    );
    const author = part(container, 'author');
    expect(author).toHaveTextContent(/^Maya$/);
    expect(author).not.toHaveAttribute('data-with-right-section');
    expect(author.getAttribute('style') ?? '').not.toContain('--message-author-color');
  });

  it('colors the name and the bar of the quote by the color of each user: a theme color is readable in both schemes', () => {
    const { container } = render(<TestMessage {...props} message={colored} />);
    const author = part(container, 'author');
    expect(author.style.getPropertyValue('--message-author-color')).toBe(
      'light-dark(color-mix(in srgb, var(--mantine-color-grape-9) 75%, var(--mantine-color-black)), var(--mantine-color-grape-3))'
    );

    const quote = part(container, 'quote');
    expect(quote.style.getPropertyValue('--message-quote-color')).toBe(
      'var(--mantine-color-teal-7)'
    );
  });

  it('leaves an author without a color, and a message without an author, as they are', () => {
    const { container } = render(
      <TestMessage {...props} message={{ ...message, replyTo: { id: '0', text: 'Are we on?' } }} />
    );
    expect(part(container, 'author').getAttribute('style') ?? '').not.toContain('--message');
    expect(part(container, 'quote').getAttribute('style') ?? '').not.toContain('--message');

    const { container: anonymous } = render(
      <TestMessage {...props} withAuthor message={{ ...colored, author: undefined }} />
    );
    expect(part(anonymous, 'author').getAttribute('style') ?? '').not.toContain('--message');
  });

  it('prefers the color of Message.Author to the color of the user', () => {
    const { container } = render(
      <TestMessage {...props} message={colored}>
        <Message.Author color="red" />
        <Message.Body />
      </TestMessage>
    );
    expect(part(container, 'author').style.getPropertyValue('--message-author-color')).toBe(
      'light-dark(color-mix(in srgb, var(--mantine-color-red-9) 75%, var(--mantine-color-black)), var(--mantine-color-red-3))'
    );
  });

  it('puts the name and the text on one line with Message.Author inside Message.Body', () => {
    const { container } = render(
      <TestMessage {...props} variant="row">
        <Message.Body>
          <Message.Author />
          <Message.Parts />
        </Message.Body>
      </TestMessage>
    );
    expect(part(container, 'author')).toHaveAttribute('data-inline-author', 'true');
    expect(part(container, 'body').firstElementChild).toBe(part(container, 'author'));
  });

  it('keeps Message.Author outside Message.Body on a line of its own', () => {
    const { container } = render(<TestMessage {...props} />);
    expect(part(container, 'author')).not.toHaveAttribute('data-inline-author');
  });
});

describe('Message mentions', () => {
  const isMentioned: TestMessageProps['isMentioned'] = ({ parts }, userId) =>
    userId === 'me' && parts.some((item) => item.type === 'text' && item.text.includes('@Steve'));

  it('marks a message that isMentioned says mentions the current user, and screen readers hear it', () => {
    const { container } = render(
      <TestMessage {...props} currentUserId="me" isMentioned={isMentioned} />
    );
    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute(
      'data-mentioned',
      'true'
    );
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Mentions you Maya Chen /);
  });

  it('takes the words from labels.mentioned', () => {
    render(<TestMessage {...props} isMentioned={() => true} labels={{ mentioned: 'Names you' }} />);
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Names you /);
  });

  it('marks nothing without isMentioned, or when it says no', () => {
    const { container } = render(
      <TestMessage {...props} currentUserId="someone" isMentioned={isMentioned} />
    );
    const root = container.querySelector('.mantine-Message-root')!;
    expect(root).not.toHaveAttribute('data-mentioned');
    expect(root).not.toHaveAttribute('ismentioned');
    expect(screen.getByRole('article')).toHaveAccessibleName(/^Maya Chen /);
  });
});

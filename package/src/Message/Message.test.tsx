import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Anchor, Avatar, Loader, Text } from '@mantine/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageStylesNames } from './Message';
import { getRenderError } from '../../../test-utils/get-render-error';
import { itHasStaticVarsResolver } from '../../../test-utils/it-has-static-vars-resolver';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'reasoning', text: 'Check the docs', state: 'done' },
    { type: 'tool', name: 'search_docs', state: 'done' },
    { type: 'text', text: 'Hello there' },
    { type: 'file', name: 'plan.pdf', url: '/plan.pdf', size: 1536 },
  ],
};
const prompt: ChatMessage = { ...message, id: '2', role: 'user', parts: [message.parts[2]] };
const defaultProps: TestMessageProps = { message, timeZone: 'UTC', withCopyButton: false };

const getRoot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Message-root')!;
const withParts = (...parts: ChatMessage['parts']): ChatMessage => ({ ...message, parts });

describe('Message', () => {
  tests.axe([
    <TestMessage {...defaultProps} />,
    <TestMessage {...defaultProps} variant="row" />,
    <TestMessage {...defaultProps} message={{ ...prompt, status: 'error' }} />,
    <TestMessage {...defaultProps} message={{ ...message, status: 'streaming', parts: [] }} />,
  ]);

  tests.itSupportsSystemProps<TestMessageProps, MessageStylesNames>({
    component: Message,
    props: defaultProps,
    styleProps: true,
    mod: true,
    withProps: true,
    id: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'mantine-chat/Message',
    stylesApiSelectors: [
      'root',
      'avatar',
      'author',
      'body',
      'meta',
      'text',
      'file',
      'fileSize',
      'reasoning',
      'reasoningLabel',
      'reasoningText',
      'tool',
      'toolTitle',
      'toolState',
    ],
  });

  itSupportsAttributes({
    component: Message,
    props: defaultProps,
    name: 'Message',
    selector: 'text',
  });

  itHasStaticVarsResolver({ component: Message });

  it('turns addresses in text into links that open in a new tab, but not inside code', () => {
    render(
      <TestMessage
        {...defaultProps}
        message={withParts({
          type: 'text',
          text: 'Read https://mantine.dev/core/button, then run `open https://example.com`',
        })}
      />
    );
    const link = screen.getByRole('link', { name: 'https://mantine.dev/core/button' });
    expect(link).toHaveAttribute('href', 'https://mantine.dev/core/button');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveClass('mantine-Message-link');
    expect(link).toHaveAttribute('data-underline', 'always');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(link.closest('.mantine-Message-text')).toHaveTextContent(
      'Read https://mantine.dev/core/button, then run `open https://example.com`'
    );
  });

  it('marks a message of one to three emoji and nothing else, so they show large without a bubble', () => {
    const { container, rerender } = render(
      <TestMessage {...defaultProps} message={withParts({ type: 'text', text: '🎉 🚀' })} />
    );
    expect(getRoot(container)).toHaveAttribute('data-emoji-only', 'true');

    for (const parts of [
      [{ type: 'text', text: '🎉🎉🎉🎉' }],
      [{ type: 'text', text: 'Done 🎉' }],
      [
        { type: 'text', text: '🎉' },
        { type: 'file', name: 'plan.pdf', url: '/plan.pdf' },
      ],
      [{ type: 'file', name: 'plan.pdf', url: '/plan.pdf' }],
      [],
    ] as ChatMessage['parts'][]) {
      rerender(<TestMessage {...defaultProps} message={withParts(...parts)} />);
      expect(getRoot(container)).not.toHaveAttribute('data-emoji-only');
    }
  });

  it('shows the avatar, author, parts and time of a message', () => {
    const { container } = render(<TestMessage {...defaultProps} />);
    expect(screen.getByText('MC')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-author')).toHaveTextContent('Maya Chen');
    expect(screen.getByText('Hello there')).toBeInTheDocument();
    expect(screen.getByText('9:41 AM')).toHaveAttribute('datetime', '2026-11-13T09:41:00.000Z');
  });

  it('treats user messages as own, unless own says otherwise, and leaves the avatar and author off own bubbles', () => {
    const { container, rerender } = render(<TestMessage {...defaultProps} message={prompt} />);
    expect(getRoot(container)).toHaveAttribute('data-own', 'true');
    expect(getRoot(container)).toHaveAttribute('data-variant', 'bubble');
    expect(getRoot(container)).toHaveAttribute('data-role', 'user');
    expect(container.querySelector('.mantine-Message-avatar')).toBeNull();
    expect(container.querySelector('.mantine-Message-author')).toBeNull();

    rerender(<TestMessage {...defaultProps} message={prompt} own={false} />);
    expect(getRoot(container)).not.toHaveAttribute('data-own');
    expect(container.querySelector('.mantine-Message-author')).toBeInTheDocument();

    rerender(<TestMessage {...defaultProps} message={prompt} variant="row" />);
    expect(getRoot(container)).toHaveAttribute('data-variant', 'row');
    expect(container.querySelector('.mantine-Message-author')).toBeInTheDocument();

    rerender(<TestMessage {...defaultProps} own />);
    expect(getRoot(container)).toHaveAttribute('data-own', 'true');
  });

  it('leaves the avatar and author off a continued message, and marks it so the body lines up', () => {
    const { container } = render(<TestMessage {...defaultProps} continued />);
    expect(getRoot(container)).toHaveAttribute('data-continued', 'true');
    expect(container.querySelector('.mantine-Message-avatar')).toBeNull();
    expect(container.querySelector('.mantine-Message-author')).toBeNull();
    expect(screen.getByText('Hello there')).toBeInTheDocument();
  });

  it('shows a file as a link with its size, when it has one', () => {
    const file = { type: 'file', name: 'plan.pdf', url: '/plan.pdf' } as const;
    const { rerender } = render(<TestMessage {...defaultProps} />);
    expect(screen.getByRole('link', { name: 'plan.pdf 1.5 kB' })).toHaveAttribute(
      'href',
      '/plan.pdf'
    );
    rerender(<TestMessage {...defaultProps} message={withParts(file)} />);
    expect(screen.getByRole('link', { name: 'plan.pdf' })).toBeInTheDocument();
  });

  it('shows an image file as the picture, in a link that opens it', () => {
    const image = {
      type: 'file',
      name: 'chart.png',
      url: '/chart.png',
      mediaType: 'image/png',
    } as const;
    render(<TestMessage {...defaultProps} message={withParts(image)} />);
    const picture = screen.getByRole('img', { name: 'chart.png' });
    expect(picture).toHaveAttribute('src', '/chart.png');
    expect(picture).toHaveClass('mantine-Message-image');
    const link = screen.getByRole('link', { name: 'chart.png' });
    expect(link).toHaveAttribute('href', '/chart.png');
    expect(link).toHaveClass('mantine-Message-imageLink');
  });

  it('collapses reasoning under a summary, and keeps it open while it streams', async () => {
    const { container, rerender } = render(<TestMessage {...defaultProps} />);
    const details = () => container.querySelector('details')!;
    expect(details()).not.toHaveAttribute('open');
    await userEvent.click(screen.getByText('Reasoning'));
    expect(details()).toHaveAttribute('open');

    rerender(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'reasoning', text: 'Hm', state: 'streaming' })}
        labels={{ reasoningStreaming: 'Pondering' }}
      />
    );
    expect(details()).toHaveAttribute('open');
    expect(screen.getByText('Pondering')).toBeInTheDocument();
  });

  it.each([
    ['running', 'Running'],
    ['done', 'Done'],
    ['error', 'Failed'],
  ] as const)('shows a %s tool step with its title and state in words', (state, label) => {
    const { container } = render(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'tool', name: 'search_docs', title: 'Search docs', state })}
      />
    );
    expect(container.querySelector('.mantine-Message-tool')).toHaveAttribute('data-state', state);
    expect(screen.getByText('Search docs')).toBeInTheDocument();
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('shows the tool name without a title', () => {
    render(<TestMessage {...defaultProps} />);
    expect(screen.getByText('search_docs')).toBeInTheDocument();
  });

  it('shows nothing for a part of a type it does not know, instead of a failed tool step', () => {
    const unknown = {
      type: 'source-url',
      url: 'https://example.com',
    } as unknown as ChatMessage['parts'][number];
    const { container } = render(
      <TestMessage {...defaultProps} message={withParts(unknown, { type: 'text', text: 'Hi' })} />
    );
    expect(container.querySelector('.mantine-Message-tool')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Hi$/);
  });

  it('isolates text and reasoning, so their direction comes from what was written and not from the page', () => {
    render(
      <TestMessage
        {...defaultProps}
        message={withParts(
          { type: 'reasoning', text: 'فكر', state: 'streaming' },
          { type: 'text', text: 'مرحبا' }
        )}
      />
    );
    expect(screen.getByText('مرحبا').tagName).toBe('BDI');
    expect(screen.getByText('فكر').tagName).toBe('BDI');
  });

  it('renders a part with renderPart, and keeps the default when it returns undefined', () => {
    render(
      <TestMessage
        {...defaultProps}
        renderPart={({ part, index }) =>
          part.type === 'text' ? <strong>{`${index}: ${part.text}`}</strong> : undefined
        }
      />
    );
    expect(screen.getByText('2: Hello there').tagName).toBe('STRONG');
    expect(screen.getByText('search_docs')).toBeInTheDocument();
  });

  it.each([
    ['sending', 'Sending'],
    ['read', 'Read'],
    ['delivered', 'Delivered'],
    ['error', 'Not delivered'],
    ['cancelled', 'Stopped'],
  ] as const)('says a %s status in words after the time', (status, label) => {
    render(<TestMessage {...defaultProps} message={{ ...prompt, status }} />);
    expect(screen.getByText(label)).toHaveAttribute('data-status', status);
  });

  it('offers Retry on a message that was not delivered, and calls onRetry with the message', async () => {
    const failed = { ...prompt, status: 'error' } as const;
    const onRetry = jest.fn();
    const { rerender } = render(
      <TestMessage {...defaultProps} message={failed} onRetry={onRetry} />
    );
    const retry = screen.getByRole('button', { name: 'Retry' });
    expect(retry).toHaveClass('mantine-Message-retry');
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledWith(failed);

    rerender(
      <TestMessage
        {...defaultProps}
        message={failed}
        onRetry={onRetry}
        labels={{ retry: 'Nochmal' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Nochmal' })).toBeInTheDocument();

    rerender(<TestMessage {...defaultProps} message={failed} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<TestMessage {...defaultProps} message={prompt} onRetry={onRetry} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows no status for sent messages, and takes labels', () => {
    const { container, rerender } = render(
      <TestMessage {...defaultProps} message={{ ...prompt, status: 'sent' }} />
    );
    expect(container.querySelector('[data-status]:not(.mantine-Message-root)')).toBeNull();
    expect(getRoot(container)).toHaveAttribute('data-status', 'sent');
    rerender(
      <TestMessage
        {...defaultProps}
        message={{ ...prompt, status: 'read' }}
        labels={{ read: 'Seen' }}
      />
    );
    expect(screen.getByText('Seen')).toBeInTheDocument();
  });

  it('shows a loader and says "Writing" in a status while an answer streams with no parts yet', () => {
    const { rerender } = render(
      <TestMessage {...defaultProps} message={{ ...message, status: 'streaming', parts: [] }} />
    );
    expect(screen.getByText('Writing')).toHaveAttribute('role', 'status');
    rerender(<TestMessage {...defaultProps} message={{ ...message, status: 'streaming' }} />);
    expect(screen.queryByText('Writing')).not.toBeInTheDocument();
  });

  it('formats the time in the locale and time zone', () => {
    render(<TestMessage message={message} locale="de" timeZone="Europe/Berlin" />);
    expect(screen.getByText('10:41')).toBeInTheDocument();
  });

  it('without the time, keeps it for screen readers and as a title of the body', () => {
    const { container } = render(<TestMessage {...defaultProps} timeDisplay="never" />);
    const meta = container.querySelector('.mantine-Message-meta')!;
    expect(meta).toHaveAttribute('data-hidden', 'true');
    expect(screen.getByText('9:41 AM')).toHaveAttribute('datetime', '2026-11-13T09:41:00.000Z');
    expect(container.querySelector('.mantine-Message-body')).toHaveAttribute('title', '9:41 AM');
  });

  it('without the time, still shows a status, and the time only for screen readers', () => {
    const read = { ...message, status: 'read' } as const;
    const { container, rerender } = render(
      <TestMessage {...defaultProps} message={read} timeDisplay="never" />
    );
    const meta = () => container.querySelector('.mantine-Message-meta')!;
    expect(meta()).not.toHaveAttribute('data-hidden');
    expect(meta().textContent).toBe('9:41 AMRead');
    expect(container.querySelector('.mantine-Message-time')).toHaveAttribute('data-hidden', 'true');
    rerender(<TestMessage {...defaultProps} message={read} />);
    expect(meta().textContent).toBe('9:41 AMRead');
    expect(container.querySelector('.mantine-Message-body')).not.toHaveAttribute('title');
  });

  it('without the time, gives the body no title when createdAt is not a date or the body has its own', () => {
    const { container, rerender } = render(
      <TestMessage
        {...defaultProps}
        timeDisplay="never"
        message={{ ...message, createdAt: 'not a date' }}
      />
    );
    const body = () => container.querySelector('.mantine-Message-body')!;
    expect(body()).not.toHaveAttribute('title');
    rerender(
      <TestMessage {...defaultProps} timeDisplay="never">
        <Message.Body title="Mine" />
      </TestMessage>
    );
    expect(body()).toHaveAttribute('title', 'Mine');
  });

  it('shows a message whose createdAt is not a date, without a time', () => {
    render(<TestMessage {...defaultProps} message={{ ...message, createdAt: 'not a date' }} />);
    expect(screen.getByText('Hello there')).toBeInTheDocument();
    expect(screen.queryByRole('time')).not.toBeInTheDocument();
  });

  it('renders its parts as children in any order, each with its own children', () => {
    const { container } = render(
      <TestMessage {...defaultProps}>
        <Message.Meta>Just now</Message.Meta>
        <Message.Body>Custom body</Message.Body>
        <Message.Author>Maya</Message.Author>
        <Message.Avatar radius="sm" />
      </TestMessage>
    );
    expect(getRoot(container).textContent).toBe('Just nowCustom bodyMayaMC');
    expect(screen.queryByText('Hello there')).not.toBeInTheDocument();
  });

  it('shows no author name for a message without an author', () => {
    const { container } = render(
      <TestMessage {...defaultProps} message={{ ...message, author: undefined }} />
    );
    expect(container.querySelector('.mantine-Message-author')).toBeEmptyDOMElement();
  });

  it('sets the radius and own bubble colors from radius, color and autoContrast', () => {
    const { container, rerender } = render(<TestMessage {...defaultProps} />);
    const value = (name: string) => getRoot(container).style.getPropertyValue(name);
    expect(value('--message-radius')).toBe('');
    expect(value('--message-own-bg')).toBe('');
    expect(value('--message-own-color')).toBe('');

    rerender(<TestMessage {...defaultProps} radius="sm" color="yellow" autoContrast />);
    expect(value('--message-radius')).toBe('var(--mantine-radius-sm)');
    // Shade 8 of a theme color: white text on its filled shade is below 4.5:1 in the light scheme
    expect(value('--message-own-bg')).toBe('var(--mantine-color-yellow-8)');
    expect(value('--message-own-color')).toBe('var(--mantine-color-black)');

    rerender(<TestMessage {...defaultProps} color="blue.4" />);
    expect(value('--message-own-bg')).toBe('var(--mantine-color-blue-4)');
    rerender(<TestMessage {...defaultProps} color="#123456" />);
    expect(value('--message-own-bg')).toBe('#123456');

    rerender(<TestMessage {...defaultProps} autoContrast />);
    expect(value('--message-own-bg')).toBe('');
    expect(value('--message-own-color')).not.toBe('');
  });

  it('sets the size of emoji-only messages with the --message-emoji-size variable', () => {
    const { container } = render(
      <TestMessage {...defaultProps} vars={() => ({ root: { '--message-emoji-size': '20px' } })} />
    );
    expect(getRoot(container).style.getPropertyValue('--message-emoji-size')).toBe('20px');
  });

  it('passes unstyled to its parts', () => {
    const { container } = render(
      <TestMessage
        {...defaultProps}
        unstyled
        message={withParts(...message.parts, { type: 'tool', name: 'run', state: 'running' })}
      />
    );
    for (const Component of [Avatar, Text, Anchor, Loader]) {
      const elements = container.querySelectorAll(
        `.mantine-${Component.displayName!.split('/').pop()}-root`
      );
      expect(elements.length).toBeGreaterThan(0);
      elements.forEach((element) => expect(element).not.toHaveClass(Component.classes.root));
    }
  });

  it.each([
    ['Avatar', <Message.Avatar key="part" />],
    ['Author', <Message.Author key="part" />],
    ['Body', <Message.Body key="part" />],
    ['Meta', <Message.Meta key="part" />],
    ['Reactions', <Message.Reactions key="part" />],
    ['Quote', <Message.Quote key="part" />],
    ['Actions', <Message.Actions key="part" />],
    ['Thread', <Message.Thread key="part" />],
    ['Time', <Message.Time key="part" />],
    ['Status', <Message.Status key="part" />],
    ['Parts', <Message.Parts key="part" />],
    ['Action', <Message.Action key="part" label="Pin" />],
    ['MoreAction', <Message.MoreAction key="part" />],
  ])('throws when Message.%s is used outside Message', (_, part) => {
    expect(getRenderError(part)).toEqual(new Error('Message component was not found in the tree'));
  });
});

import { render, screen } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React from 'react';
import { Message, useMessageContext } from '../index';
import { MarkdownAdapterProvider, type MarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import type { ChatMessage } from '../types';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const answer = (rest: Partial<ChatMessage> = {}): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'text', text: 'First' },
    { type: 'text', text: 'Second' },
  ],
  ...rest,
});
const props: Omit<TestMessageProps, 'message'> = { timeZone: 'UTC', withCopyButton: false };
const all = (container: HTMLElement, name: string) => [
  ...container.querySelectorAll<HTMLElement>(`.mantine-Message-${name}`),
];
const paragraphs: MarkdownAdapter = { render: (text) => <p>{text}</p> };

describe('Message: the part that is being written', () => {
  it('marks the last text part of a streaming answer, and no part of one that is done', () => {
    const { container, rerender } = render(
      <TestMessage {...props} message={answer({ status: 'streaming' })} />
    );
    const [first, second] = all(container, 'text');
    expect(first).not.toHaveAttribute('data-streaming');
    expect(second).toHaveAttribute('data-streaming', 'true');

    rerender(<TestMessage {...props} message={answer()} />);
    expect(all(container, 'text')[1]).not.toHaveAttribute('data-streaming');

    // Stopped on the way: nothing is written any more
    rerender(<TestMessage {...props} message={answer({ status: 'cancelled' })} />);
    expect(all(container, 'text')[1]).not.toHaveAttribute('data-streaming');
  });

  it('marks the markdown of the last text part as well', () => {
    const { container } = render(
      <MarkdownAdapterProvider adapter={paragraphs}>
        <TestMessage {...props} message={answer({ status: 'streaming' })} />
      </MarkdownAdapterProvider>
    );
    const [first, second] = all(container, 'markdown');
    expect(first).not.toHaveAttribute('data-streaming');
    expect(second).toHaveAttribute('data-streaming', 'true');
  });

  it('marks reasoning while it is written, and not the text before a tool step that runs', () => {
    const { container } = render(
      <TestMessage
        {...props}
        message={answer({
          status: 'streaming',
          parts: [
            { type: 'text', text: 'Let me look' },
            { type: 'reasoning', text: 'Hm', state: 'streaming' },
          ],
        })}
      />
    );
    expect(all(container, 'text')[0]).not.toHaveAttribute('data-streaming');
    expect(all(container, 'reasoning')[0]).toHaveAttribute('data-streaming', 'true');
  });
});

describe('Message.Link and useMessageContext', () => {
  /** The link of an app: a citation is a button of its own, any other link is the link of `Message` */
  function Link({ href, children }: React.ComponentPropsWithoutRef<'a'>) {
    const { message } = useMessageContext();
    return href === '#source' ? (
      <button type="button">{`Source of ${message.id}`}</button>
    ) : (
      <Message.Link href={href}>{children}</Message.Link>
    );
  }
  const linked: MarkdownAdapter = {
    render: () => (
      <p>
        <Link href="https://mantine.dev">the docs</Link>
        <Link href="#source">1</Link>
      </p>
    ),
  };

  it('lets the link of a markdown adapter read the message and fall back to the link of Message', () => {
    render(
      <MarkdownAdapterProvider adapter={linked}>
        <TestMessage {...props} message={answer({ parts: [{ type: 'text', text: 'x' }] })} />
      </MarkdownAdapterProvider>
    );
    const link = screen.getByRole('link', { name: 'the docs' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveClass('mantine-Message-link');
    expect(screen.getByRole('button', { name: 'Source of 1' })).toBeInTheDocument();
  });
});

describe('Message images and tool steps', () => {
  const image = (url: string): ChatMessage =>
    answer({ parts: [{ type: 'file', name: 'drawing.svg', mediaType: 'image/svg+xml', url }] });

  it('shows an image with a data: address without a link: such a link opens a blank tab', () => {
    const { container } = render(
      <TestMessage {...props} message={image('data:image/svg+xml,%3Csvg/%3E')} />
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const wrapper = container.querySelector('.mantine-Message-imageLink')!;
    expect(wrapper.tagName).toBe('DIV');
    const svg = screen.getByRole('img', { name: 'drawing.svg' });
    expect(svg.parentElement).toBe(wrapper);
  });

  it('gives an SVG a width only when it shows with no size of its own', () => {
    render(<TestMessage {...props} message={image('data:image/svg+xml,%3Csvg/%3E')} />);
    const svg = screen.getByRole('img', { name: 'drawing.svg' });
    const load = (rects: Partial<DOMRect>[]) => {
      svg.getClientRects = () => rects as unknown as DOMRectList;
      fireEvent.load(svg);
    };

    load([{ width: 0 }]);
    expect(svg).toHaveAttribute('data-vector', 'true');
    load([{ width: 24 }]);
    expect(svg).not.toHaveAttribute('data-vector');
    // Hidden, it has no box to measure
    load([]);
    expect(svg).not.toHaveAttribute('data-vector');
  });

  it('keeps the link of an image with an address a tab can open, and the button with onMediaClick', () => {
    const { rerender } = render(<TestMessage {...props} message={image('https://x.dev/a.svg')} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://x.dev/a.svg');

    rerender(
      <TestMessage
        {...props}
        message={image('data:image/svg+xml,%3Csvg/%3E')}
        onMediaClick={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Open image drawing.svg' })).toBeInTheDocument();
  });

  const steps = answer({
    parts: [
      { type: 'tool', name: 'search', title: 'Searching the web', state: 'running' },
      { type: 'tool', name: 'read', title: 'Read 3 pages', state: 'done', output: 'ok' },
    ],
  });

  it('shows tool steps as plain lines with toolVariant="plain" of Message.Parts: the state stays for screen readers', () => {
    const { container } = render(
      <TestMessage {...props} message={steps} parts={{ MessageParts: { toolVariant: 'plain' } }} />
    );
    const [running, done] = all(container, 'tool');
    expect(running).toHaveAttribute('data-variant', 'plain');
    expect(done).toHaveAttribute('data-variant', 'plain');
    expect(done.tagName).toBe('SUMMARY');
    expect(running).toHaveTextContent('Searching the webRunning');
    expect(all(container, 'toolState')[0]).toHaveAttribute('data-hidden', 'true');
  });

  it('keeps the box and the state word of a tool step by default', () => {
    const { container } = render(<TestMessage {...props} message={steps} />);
    expect(all(container, 'tool')[0]).not.toHaveAttribute('data-variant');
    expect(all(container, 'toolState')[0]).not.toHaveAttribute('data-hidden');
    expect(container.querySelector('.mantine-Message-root')).not.toHaveAttribute('toolvariant');
  });

  it('is an aria-busy article while the answer streams', () => {
    const { rerender } = render(
      <TestMessage {...props} message={answer({ status: 'streaming' })} />
    );
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');

    rerender(<TestMessage {...props} message={answer()} />);
    expect(screen.getByRole('article')).not.toHaveAttribute('aria-busy');
  });
});

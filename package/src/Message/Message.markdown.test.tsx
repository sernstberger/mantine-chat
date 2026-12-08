import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Code } from '@mantine/core';
import React from 'react';
import { MarkdownAdapterProvider, type MarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const answer = (text: string, rest: Partial<ChatMessage> = {}): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
  ...rest,
});

/** Stands in for a markdown engine: each block it is given becomes a paragraph */
const parsed: string[] = [];
const adapter: MarkdownAdapter = {
  render: (text) => {
    parsed.push(text);
    return <p>{text}</p>;
  },
};

/** Renders the elements a markdown engine would make from a link, inline code and a code block */
const elements: MarkdownAdapter = {
  render: (text, { a: A, code: Code, pre: Pre }) => (
    <>
      <p>
        <A href="https://mantine.dev">the docs</A> and <Code>useState</Code>
      </p>
      <Pre>
        <Code className="language-tsx">{['const a', <span key="1"> = </span>, 1, null]}</Code>
      </Pre>
      <Pre>{text}</Pre>
    </>
  ),
};

const markdown = (props: Partial<TestMessageProps>, with_: MarkdownAdapter = adapter) => (
  <MarkdownAdapterProvider adapter={with_}>
    <TestMessage message={answer('Hi')} timeZone="UTC" {...props} />
  </MarkdownAdapterProvider>
);

beforeEach(() => {
  parsed.length = 0;
});

describe('Message with a markdown adapter', () => {
  tests.axe([markdown({}, elements)]);

  it('renders text parts with the adapter, in Typography, and leaves the other parts alone', () => {
    const { container } = render(
      markdown({
        message: answer('', {
          parts: [
            { type: 'reasoning', text: '**Think**', state: 'done' },
            { type: 'text', text: '**Hello**' },
          ],
        }),
      })
    );
    const root = container.querySelector('.mantine-Message-markdown')!;
    expect(root).toHaveClass('mantine-Typography-root');
    expect(root).toHaveAttribute('dir', 'auto');
    expect(root.innerHTML).toBe('<p>**Hello**</p>');
    expect(parsed).toEqual(['**Hello**']);
    expect(container.querySelector('.mantine-Message-text')).not.toBeInTheDocument();
  });

  it('gives the adapter one block at a time, and only the last block again as text streams in', () => {
    const streaming = (text: string) =>
      markdown({ message: answer(text, { status: 'streaming' }) });
    const { rerender } = render(streaming('# Title\n\nFirst\n\nSec'));
    expect(parsed).toEqual(['# Title\n\n', 'First\n\n', 'Sec']);

    // The first rerender remounts (the test wrapper's theme changes); the tokens after it are the measure
    rerender(streaming('# Title\n\nFirst\n\nSeco'));
    parsed.length = 0;
    rerender(streaming('# Title\n\nFirst\n\nSecond'));
    rerender(streaming('# Title\n\nFirst\n\nSecond one'));
    expect(parsed).toEqual(['Second', 'Second one']);
  });

  it('gives the adapter the whole text when it does not split blocks', () => {
    render(markdown({ message: answer('One\n\nTwo') }, { ...adapter, splitBlocks: false }));
    expect(parsed).toEqual(['One\n\nTwo']);
  });

  it('completes markdown that is open at the end of a streaming answer, and only there', () => {
    const { rerender } = render(
      markdown({ message: answer('One **done\n\nSome **bold', { status: 'streaming' }) })
    );
    expect(parsed).toEqual(['One **done\n\n', 'Some **bold**']);

    parsed.length = 0;
    rerender(markdown({ message: answer('One **done\n\nSome **bold', { status: 'sent' }) }));
    expect(parsed).toEqual(['One **done\n\n', 'Some **bold']);

    parsed.length = 0;
    rerender(
      markdown({
        message: answer('', {
          status: 'streaming',
          parts: [
            { type: 'text', text: 'Before **the tool' },
            { type: 'tool', name: 'search', state: 'running' },
          ],
        }),
      })
    );
    expect(parsed).toEqual(['Before **the tool']);
  });

  it.each(['cancelled', 'error'] as const)(
    'keeps open markdown completed in an answer that broke off with the status %s',
    (status) => {
      render(markdown({ message: answer('Some **bold', { status }) }));
      expect(parsed).toEqual(['Some **bold**']);
    }
  );

  it('leaves the text of a message a person sent as it is when it was not delivered', () => {
    render(markdown({ message: answer('2 ** 3', { role: 'user', status: 'error' }) }));
    expect(parsed).toEqual(['2 ** 3']);
  });

  it('opens links in a new tab without the opener, underlined, as plain text links are', () => {
    render(markdown({}, elements));
    const link = screen.getByRole('link', { name: 'the docs' });
    expect(link).toHaveAttribute('href', 'https://mantine.dev');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('data-underline', 'always');
    expect(link).toHaveClass('mantine-Message-link');
  });

  it('shows inline code as Code and a code block with CodeHighlight, with its language', () => {
    const { container } = render(markdown({ message: answer('plain') }, elements));
    expect(screen.getByText('useState')).toHaveClass('mantine-Code-root', 'mantine-Message-code');
    const [block, plain] = container.querySelectorAll('.mantine-Message-codeBlock');
    expect(block).toHaveClass('mantine-CodeHighlight-codeHighlight');
    expect(block.querySelector('code')).toHaveTextContent(/^const a = 1$/);
    expect(plain.querySelector('code')).toHaveTextContent(/^plain$/);
  });

  it('copies a code block with the copy button of CodeHighlight, labeled from labels', async () => {
    const user = userEvent.setup();
    render(markdown({ labels: { copy: 'Kopieren', copied: 'Kopiert' } }, elements));
    const [copy] = screen.getAllByRole('button', { name: 'Kopieren code' });
    await user.click(copy);
    expect(await navigator.clipboard.readText()).toBe('const a = 1');
    expect(screen.getByRole('button', { name: 'Kopiert' })).toBeInTheDocument();
  });

  it('passes unstyled to the markdown elements', () => {
    const { container } = render(markdown({ unstyled: true }, elements));
    expect(container.querySelector('.mantine-Message-markdown')).not.toHaveClass(
      Message.classes.markdown
    );
    expect(screen.getByText('useState')).not.toHaveClass(Code.classes.root);
  });
});

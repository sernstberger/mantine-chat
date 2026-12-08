import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatDataPart, ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [],
};
const defaultProps: TestMessageProps = { message, timeZone: 'UTC', withCopyButton: false };
const withParts = (...parts: ChatMessage['parts']): ChatMessage => ({ ...message, parts });

describe('Message parts', () => {
  it('hands a data part of the app to renderPart, and shows nothing for it without', async () => {
    type QuickReplies = ChatDataPart<'quick-replies', { options: string[] }>;
    const replies: QuickReplies = { type: 'data-quick-replies', data: { options: ['Yes', 'No'] } };
    const onPick = jest.fn();
    const withReplies = withParts({ type: 'text', text: 'Did that help?' }, replies);
    const { container, rerender } = render(<TestMessage {...defaultProps} message={withReplies} />);
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Did that help\?$/);

    rerender(
      <TestMessage
        {...defaultProps}
        message={withReplies}
        renderPart={({ part }) =>
          part.type === 'data-quick-replies'
            ? (part as QuickReplies).data.options.map((option) => (
                <button key={option} type="button" onClick={() => onPick(option)}>
                  {option}
                </button>
              ))
            : undefined
        }
      />
    );
    expect(container.querySelector('.mantine-Message-text')).toHaveTextContent('Did that help?');
    await userEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(onPick).toHaveBeenCalledWith('No');
  });

  it('says how long the reasoning took when the part has a duration', () => {
    const { container, rerender } = render(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'reasoning', text: 'Hm', state: 'done', duration: 12 })}
      />
    );
    const label = () => container.querySelector('.mantine-Message-reasoningLabel');
    expect(label()).toHaveTextContent(/^Thought for 12s$/);

    rerender(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'reasoning', text: 'Hm', state: 'streaming', duration: 3 })}
      />
    );
    expect(label()).toHaveTextContent(/^Thinking$/);

    rerender(
      <TestMessage
        {...defaultProps}
        labels={{ reasoningDuration: (seconds) => `${seconds} Sekunden nachgedacht` }}
        message={withParts({ type: 'reasoning', text: 'Hm', duration: 0 })}
      />
    );
    expect(label()).toHaveTextContent(/^0 Sekunden nachgedacht$/);
  });

  it('expands a tool step that has an input or an output', async () => {
    const { container } = render(
      <TestMessage
        {...defaultProps}
        message={withParts({
          type: 'tool',
          name: 'search_docs',
          state: 'done',
          input: { query: 'launch' },
          output: 'Found 2 pages',
        })}
      />
    );
    const details = container.querySelector<HTMLDetailsElement>('.mantine-Message-toolDetails')!;
    const summary = container.querySelector('.mantine-Message-tool')!;
    expect(details.tagName).toBe('DETAILS');
    expect(details.open).toBe(false);
    expect(summary.tagName).toBe('SUMMARY');
    expect(summary).toHaveAttribute('data-state', 'done');
    expect(summary).toHaveTextContent('search_docsDone');

    await userEvent.click(summary);
    expect(details.open).toBe(true);
    const result = container.querySelector('.mantine-Message-toolResult')!;
    expect(result).toHaveTextContent('Input{ "query": "launch" }OutputFound 2 pages');
    expect(result.querySelectorAll('pre')).toHaveLength(2);
  });

  it('shows only what a tool step has, and no details without an input or an output', () => {
    const { container, rerender } = render(
      <TestMessage
        {...defaultProps}
        labels={{ toolOutput: 'Ergebnis' }}
        message={withParts({ type: 'tool', name: 'run', state: 'error', output: { code: 1 } })}
      />
    );
    expect(container.querySelector('.mantine-Message-toolResult')).toHaveTextContent(
      /^Ergebnis\{ "code": 1 \}$/
    );

    rerender(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'tool', name: 'run', state: 'done' })}
      />
    );
    expect(container.querySelector('details')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-tool')!.tagName).toBe('DIV');
  });

  it('renders the words between links of plain text with renderText', () => {
    const renderText = jest.fn((text: string) =>
      text
        .split(/(@\w+)/)
        .map((piece, index) => (piece.startsWith('@') ? <mark key={index}>{piece}</mark> : piece))
    );
    const { container } = render(
      <TestMessage
        {...defaultProps}
        message={withParts({ type: 'text', text: 'Hi @maya see https://mantine.dev now' })}
      >
        <Message.Body>
          <Message.Parts renderText={renderText} />
        </Message.Body>
      </TestMessage>
    );
    expect([...new Set(renderText.mock.calls.map(([text]) => text))]).toEqual([
      'Hi @maya see ',
      ' now',
    ]);
    expect(container.querySelector('mark')).toHaveTextContent('@maya');
    expect(screen.getByRole('link', { name: 'https://mantine.dev' })).toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-text')).toHaveTextContent(
      'Hi @maya see https://mantine.dev now'
    );
  });
});

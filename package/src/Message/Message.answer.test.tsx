import { render, screen, tests, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';
import { getRenderError } from '../../../test-utils/get-render-error';

const answer: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'reasoning', text: 'Check the docs', state: 'done' },
    { type: 'text', text: 'Set the **fullWidth** prop.' },
    { type: 'tool', name: 'search_docs', state: 'done' },
    { type: 'text', text: 'It takes the width of its parent.' },
  ],
};
const failed: ChatMessage = { ...answer, status: 'error' };
const defaultProps: MessageProps = { message: answer, timeZone: 'UTC' };

const button = (name: string) => screen.queryByRole('button', { name });

describe('Message answer actions', () => {
  tests.axe([
    <Message {...defaultProps} onRegenerate={() => {}} />,
    <Message {...defaultProps} message={failed} onRetry={() => {}} />,
  ]);

  it('copies the text of an answer, its text parts with a blank line between them, and says so', async () => {
    const user = userEvent.setup();
    const { container } = render(<Message {...defaultProps} />);
    const copy = button('Copy')!;
    expect(copy).toHaveClass('mantine-Message-answerAction');
    expect(container.querySelector('.mantine-Message-answerActions')).toContainElement(copy);

    await user.click(copy);
    expect(await navigator.clipboard.readText()).toBe(
      'Set the **fullWidth** prop.\n\nIt takes the width of its parent.'
    );
    expect(button('Copied')).toBe(copy);
  });

  it.each<[string, Partial<MessageProps>]>([
    ['a message a person wrote', { message: { ...answer, role: 'user' } }],
    ['an answer that is streaming', { message: { ...answer, status: 'streaming' } }],
    ['an answer with no text', { message: { ...answer, parts: [answer.parts[0]] } }],
    ['withCopyButton={false}', { withCopyButton: false }],
  ])('shows no Copy and no actions for %s', (_, props) => {
    const { container } = render(<Message {...defaultProps} {...props} />);
    expect(button('Copy')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-answerActions')).not.toBeInTheDocument();
  });

  it('shows Regenerate with onRegenerate, calls it with the message, and keeps those actions in view', async () => {
    const onRegenerate = jest.fn();
    const { container, rerender } = render(<Message {...defaultProps} />);
    const actions = () => container.querySelector('.mantine-Message-answerActions');
    expect(button('Regenerate')).not.toBeInTheDocument();
    expect(actions()).not.toHaveAttribute('data-pinned');

    rerender(<Message {...defaultProps} onRegenerate={onRegenerate} />);
    expect(actions()).toHaveAttribute('data-pinned');
    await userEvent.click(button('Regenerate')!);
    expect(onRegenerate).toHaveBeenCalledWith(answer);
  });

  it('offers Regenerate on an answer without text or a Copy button, but not while it streams', () => {
    const { rerender } = render(
      <Message {...defaultProps} withCopyButton={false} onRegenerate={() => {}} />
    );
    expect(button('Regenerate')).toBeInTheDocument();
    expect(button('Copy')).not.toBeInTheDocument();

    rerender(
      <Message
        {...defaultProps}
        message={{ ...answer, status: 'streaming' }}
        onRegenerate={() => {}}
      />
    );
    expect(button('Regenerate')).not.toBeInTheDocument();
  });

  it('reaches the actions with the keyboard, in order, and runs them with Enter', async () => {
    const user = userEvent.setup();
    const onRegenerate = jest.fn();
    render(<Message {...defaultProps} onRegenerate={onRegenerate} />);
    button('Copy')!.focus();
    await user.keyboard('{Enter}');
    expect(button('Copied')).toHaveFocus();
    await user.tab();
    expect(button('Regenerate')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  it('says that an answer failed in an alert with Retry, instead of the status of a message', async () => {
    const onRetry = jest.fn();
    const { container } = render(
      <Message {...defaultProps} message={failed} onRetry={onRetry} onRegenerate={() => {}} />
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('mantine-Message-answerError');
    expect(alert).toHaveTextContent('Something went wrong');
    expect(alert.querySelector('svg')).toBeInTheDocument();
    expect(screen.queryByText('Not delivered')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-answerActions')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1);

    await userEvent.click(button('Retry')!);
    expect(onRetry).toHaveBeenCalledWith(failed);
    expect(button('Retry')).toHaveClass('mantine-Message-retry');
  });

  it('shows the alert without Retry when there is no onRetry, and keeps the status of a message a person sent', () => {
    const { rerender } = render(<Message {...defaultProps} message={failed} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(button('Retry')).not.toBeInTheDocument();

    rerender(
      <Message {...defaultProps} message={{ ...failed, role: 'user' }} onRetry={() => {}} />
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Not delivered')).toBeInTheDocument();
    expect(button('Retry')).toBeInTheDocument();
  });

  it('takes every word from labels', async () => {
    const labels = {
      copy: 'Kopieren',
      copied: 'Kopiert',
      regenerate: 'Neu schreiben',
      answerError: 'Das hat nicht geklappt',
      retry: 'Nochmal',
    };
    const { rerender } = render(
      <Message {...defaultProps} labels={labels} onRegenerate={() => {}} />
    );
    expect(button('Neu schreiben')).toBeInTheDocument();
    await userEvent.click(button('Kopieren')!);
    expect(button('Kopiert')).toBeInTheDocument();

    rerender(<Message {...defaultProps} labels={labels} message={failed} onRetry={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Das hat nicht geklappt');
    expect(button('Nochmal')).toBeInTheDocument();
  });

  it('renders Message.AnswerActions as a child, with its own children and props', () => {
    const { container } = render(
      <Message {...defaultProps}>
        <Message.Body />
        <Message.AnswerActions className="mine" data-test="actions">
          <button type="button">Share</button>
        </Message.AnswerActions>
      </Message>
    );
    const actions = container.querySelector('.mantine-Message-answerActions')!;
    expect(actions).toHaveClass('mine');
    expect(actions).toHaveAttribute('data-test', 'actions');
    expect(button('Share')).toBeInTheDocument();
    expect(button('Copy')).not.toBeInTheDocument();
  });

  it('passes unstyled to the actions and the alert', () => {
    const { container, rerender } = render(
      <Message {...defaultProps} unstyled onRegenerate={() => {}} />
    );
    expect(container.querySelector('.mantine-Message-answerActions')).not.toHaveClass(
      Message.classes.answerActions
    );
    expect(button('Copy')).not.toHaveClass(Message.classes.answerAction);

    rerender(<Message {...defaultProps} unstyled message={failed} onRetry={() => {}} />);
    expect(screen.getByRole('alert')).not.toHaveClass(Message.classes.answerError);
  });

  it('throws when Message.AnswerActions is used outside Message', () => {
    expect(getRenderError(<Message.AnswerActions />)).toEqual(
      new Error(
        'Message.Avatar, Message.Author, Message.Body and Message.Meta must be used inside Message'
      )
    );
  });
});

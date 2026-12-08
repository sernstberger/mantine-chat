import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { act, waitFor } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const answer: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'reasoning', text: 'Check the docs', state: 'done' },
    { type: 'text', text: 'Set the **fullWidth** prop.' },
  ],
};
const failed: ChatMessage = { ...answer, status: 'error' };
const defaultProps: TestMessageProps = { message: answer, timeZone: 'UTC', withCopyButton: false };

const button = (name: string) => screen.queryByRole('button', { name });
const bar = (container: HTMLElement) => container.querySelector('.mantine-Message-actions');

describe('Message answer actions', () => {
  tests.axe([
    <TestMessage {...defaultProps} withCopyButton onRegenerate={() => {}} />,
    <TestMessage {...defaultProps} message={failed} onRetry={() => {}} />,
  ]);

  it('shows Regenerate in the action bar with onRegenerate, after Copy, and calls it with the message', async () => {
    const onRegenerate = jest.fn();
    const { container, rerender } = render(<TestMessage {...defaultProps} withCopyButton />);
    expect(button('Regenerate')).not.toBeInTheDocument();
    expect(bar(container)).not.toHaveAttribute('data-pinned');

    rerender(<TestMessage {...defaultProps} withCopyButton onRegenerate={onRegenerate} />);
    const regenerate = button('Regenerate')!;
    expect(regenerate).toHaveClass('mantine-Message-action');
    expect(bar(container)!.lastElementChild).toBe(regenerate);
    expect(bar(container)!.firstElementChild).toBe(button('Copy'));
    await userEvent.click(regenerate);
    expect(onRegenerate).toHaveBeenCalledWith(answer);
  });

  it('keeps the bar of the answer that has Regenerate in view', () => {
    const { container } = render(<TestMessage {...defaultProps} onRegenerate={() => {}} />);
    expect(bar(container)).toHaveAttribute('data-pinned');
  });

  it.each<[string, ChatMessage]>([
    ['a message a person wrote', { ...answer, role: 'user' }],
    ['an answer that is streaming', { ...answer, status: 'streaming' }],
    ['an answer that failed', failed],
  ])('has no Regenerate and no bar for %s', (_, message) => {
    const { container } = render(
      <TestMessage {...defaultProps} message={message} onRegenerate={() => {}} />
    );
    expect(button('Regenerate')).not.toBeInTheDocument();
    expect(bar(container)).not.toBeInTheDocument();
  });

  it('offers Regenerate on every done answer by default, and canRegenerate hides it', () => {
    const older = { ...answer, id: 'older' };
    const { rerender } = render(
      <TestMessage
        {...defaultProps}
        message={older}
        messages={[older, answer]}
        onRegenerate={() => {}}
      />
    );
    expect(button('Regenerate')).toBeInTheDocument();

    rerender(
      <TestMessage
        {...defaultProps}
        message={older}
        messages={[older, answer]}
        onRegenerate={() => {}}
        canRegenerate={(item) => item.id === answer.id}
      />
    );
    expect(button('Regenerate')).not.toBeInTheDocument();
  });

  it('offers Regenerate on an answer that was stopped', () => {
    render(
      <TestMessage
        {...defaultProps}
        message={{ ...answer, status: 'cancelled' }}
        onRegenerate={() => {}}
      />
    );
    expect(button('Regenerate')).toBeInTheDocument();
  });

  it('reaches Copy and Regenerate with the keyboard, in order, and runs them with Enter', async () => {
    const user = userEvent.setup();
    const onRegenerate = jest.fn();
    render(<TestMessage {...defaultProps} withCopyButton onRegenerate={onRegenerate} />);
    act(() => button('Copy')!.focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Copy');
    await user.keyboard('{Enter}');
    // In act: the tooltip of the button finishes its transition while the clipboard is read
    const copied = await act(() => navigator.clipboard.readText());
    expect(copied).toBe('Set the **fullWidth** prop.');
    expect(button('Copied')).toHaveFocus();
    await user.tab();
    expect(button('Regenerate')).toHaveFocus();
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Regenerate'));
    await user.keyboard('{Enter}');
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  it('says that an answer failed in an alert with Retry, instead of the status of a message', async () => {
    const onRetry = jest.fn();
    render(<TestMessage {...defaultProps} message={failed} onRetry={onRetry} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('mantine-Message-answerError');
    expect(alert).toHaveTextContent('Something went wrong');
    expect(alert.querySelector('svg')).toBeInTheDocument();
    expect(screen.queryByText('Not delivered')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1);

    await userEvent.click(button('Retry')!);
    expect(onRetry).toHaveBeenCalledWith(failed);
    expect(button('Retry')).toHaveClass('mantine-Message-retry');
  });

  it('shows the alert without Retry when there is no onRetry, and keeps the status of a message a person sent', () => {
    const { rerender } = render(<TestMessage {...defaultProps} message={failed} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(button('Retry')).not.toBeInTheDocument();

    rerender(
      <TestMessage {...defaultProps} message={{ ...failed, role: 'user' }} onRetry={() => {}} />
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Not delivered')).toBeInTheDocument();
    expect(button('Retry')).toBeInTheDocument();
  });

  it('shows the alert of a failed answer when the parts are placed as children', () => {
    render(
      <TestMessage {...defaultProps} message={failed}>
        <Message.Body />
        <Message.Meta />
      </TestMessage>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Not delivered')).not.toBeInTheDocument();
  });

  it('takes every word from labels', () => {
    const labels = { regenerate: 'Neu schreiben', answerError: 'Nicht geklappt', retry: 'Nochmal' };
    const { rerender } = render(
      <TestMessage {...defaultProps} labels={labels} onRegenerate={() => {}} />
    );
    expect(button('Neu schreiben')).toBeInTheDocument();

    rerender(<TestMessage {...defaultProps} labels={labels} message={failed} onRetry={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Nicht geklappt');
    expect(button('Nochmal')).toBeInTheDocument();
  });

  it('passes unstyled to the alert', () => {
    render(<TestMessage {...defaultProps} unstyled message={failed} onRetry={() => {}} />);
    expect(screen.getByRole('alert')).not.toHaveClass(Message.classes.answerError);
  });
});

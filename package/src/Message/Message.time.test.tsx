import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'See https://mantine.dev' }],
};
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`.mantine-Message-${name}`)!;

describe('Message timeDisplay', () => {
  it('always shows the time by default', () => {
    const { container } = render(<TestMessage {...props} />);
    expect(part(container, 'root')).toHaveAttribute('data-time-display', 'always');
    expect(part(container, 'time')).not.toHaveAttribute('data-hidden');
  });

  it('marks the message with timeDisplay="hover": the time keeps its place and shows on hover and focus', () => {
    const { container } = render(<TestMessage {...props} timeDisplay="hover" />);
    expect(part(container, 'root')).toHaveAttribute('data-time-display', 'hover');
    expect(part(container, 'time')).not.toHaveAttribute('data-hidden');
    expect(part(container, 'body')).not.toHaveAttribute('title');
  });

  it('hides the time with timeDisplay="click" until the body is pressed, and hides it on the next press', async () => {
    const onClick = jest.fn();
    const { container } = render(
      <TestMessage {...props} timeDisplay="click">
        <Message.Body onClick={onClick} />
        <Message.Meta />
      </TestMessage>
    );
    const root = part(container, 'root');
    expect(root).toHaveAttribute('data-time-display', 'click');
    expect(root).not.toHaveAttribute('data-time-shown');
    expect(part(container, 'time')).toHaveAttribute('data-hidden', 'true');
    expect(part(container, 'meta')).toHaveAttribute('data-hidden', 'true');
    expect(part(container, 'body')).toHaveAttribute('title', '9:41 AM');
    expect(screen.getByRole('article')).toHaveAccessibleName(/9:41 AM/);

    await userEvent.click(screen.getByText(/^See/));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(root).toHaveAttribute('data-time-shown', 'true');
    expect(part(container, 'time')).not.toHaveAttribute('data-hidden');
    expect(part(container, 'meta')).not.toHaveAttribute('data-hidden');
    expect(part(container, 'body')).not.toHaveAttribute('title');

    await userEvent.click(screen.getByText(/^See/));
    expect(root).not.toHaveAttribute('data-time-shown');
    expect(part(container, 'time')).toHaveAttribute('data-hidden', 'true');
  });

  it('leaves a press on a link or a button in the body to that control', async () => {
    const { container } = render(<TestMessage {...props} timeDisplay="click" />);
    screen.getByRole('link').addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(screen.getByRole('link'));
    expect(part(container, 'root')).not.toHaveAttribute('data-time-shown');
  });

  it('never shows the time with timeDisplay="never": it is the title of the body, and screen readers hear it', async () => {
    const { container } = render(<TestMessage {...props} timeDisplay="never" />);
    await userEvent.click(screen.getByText(/^See/));
    expect(part(container, 'time')).toHaveAttribute('data-hidden', 'true');
    expect(part(container, 'meta')).toHaveAttribute('data-hidden', 'true');
    expect(part(container, 'body')).toHaveAttribute('title', '9:41 AM');
    expect(screen.getByRole('article')).toHaveAccessibleName(/9:41 AM/);
  });

  it('does nothing on a press with the other displays', async () => {
    const { container: always } = render(<TestMessage {...props} />);
    await userEvent.click(part(always, 'body'));
    expect(part(always, 'root')).not.toHaveAttribute('data-time-shown');
  });
});

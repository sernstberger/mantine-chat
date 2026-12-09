import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { MarkdownAdapterProvider, type MarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import type { ChatMessage } from '../types';
import { TestMessage } from '../../../test-utils/test-message';

const broken = {
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: null }, { type: 'text' }, { type: 'text', text: 'Kept' }],
} as unknown as ChatMessage;

const adapter: MarkdownAdapter = { render: (text) => <p>{text}</p> };

describe('Message text from a server break-it', () => {
  it('shows a message whose text parts have text null or none, as plain text and as markdown', () => {
    const { unmount } = render(<TestMessage message={broken} timeZone="UTC" />);
    expect(screen.getByText('Kept')).toBeInTheDocument();
    unmount();

    render(
      <MarkdownAdapterProvider adapter={adapter}>
        <TestMessage message={{ ...broken, status: 'streaming' }} timeZone="UTC" />
      </MarkdownAdapterProvider>
    );
    expect(screen.getByText('Kept')).toBeInTheDocument();
  });

  it('copies the text of the other parts, and no "null"', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    render(
      <TestMessage
        message={
          { ...broken, parts: [{ type: 'text', text: null }, broken.parts[2]] } as ChatMessage
        }
        timeZone="UTC"
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('Kept');
  });

  it('shows a message of one text part with text null', () => {
    const lone = { ...broken, parts: [{ type: 'text', text: null }] } as unknown as ChatMessage;
    render(<TestMessage message={lone} timeZone="UTC" />);
    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});

import { MantineProvider } from '@mantine/core';
import { act, screen } from '@testing-library/react';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MarkdownAdapterProvider, type MarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import type { ChatMessage } from '../types';
import { Message } from './Message';

const answer = (text: string): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

/** An engine that runs out of stack on a block nested too deep, as react-markdown does on thousands of `>` */
const adapter: MarkdownAdapter = {
  render: (text) => {
    if (text.startsWith('>>>')) {
      throw new RangeError('Maximum call stack size exceeded');
    }
    return <p>{text}</p>;
  },
};

const view = (text: string) => (
  <MantineProvider>
    <MarkdownAdapterProvider adapter={adapter}>
      <Message message={answer(text)} timeZone="UTC" />
    </MarkdownAdapterProvider>
  </MantineProvider>
);

describe('Message markdown break-it', () => {
  it('shows a block the engine cannot render as plain text and keeps the rest of the message and the page', () => {
    const onCaughtError = jest.fn();
    const root = createRoot(document.body.appendChild(document.createElement('div')), {
      onCaughtError,
    });
    act(() => root.render(view('Before\n\n>>>>>> deep\n\nAfter')));
    expect(screen.getByText('Before')).toBeInTheDocument();
    expect(screen.getByText('>>>>>> deep')).toBeInTheDocument();
    expect(screen.getByText('After')).toBeInTheDocument();
    expect(onCaughtError).toHaveBeenCalled();

    act(() => root.render(view('Before\n\nfixed\n\nAfter')));
    expect(screen.getByText('fixed')).toBeInTheDocument();
    act(() => root.unmount());
  });
});

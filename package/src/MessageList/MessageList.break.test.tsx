import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from '../Message/Message';
import { MessageList, type MessageListItem } from './MessageList';
import { useMessageList } from './use-message-list';

const item = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya' },
  createdAt: new Date(2026, 10, 15, 9),
  parts: [],
});

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, value: 1000 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 200 });
  HTMLElement.prototype.scrollTo = function scrollTo(this: HTMLElement) {
    Object.defineProperty(this, 'scrollTop', { configurable: true, writable: true, value: 800 });
  } as HTMLElement['scrollTo'];
});

afterAll(() => {
  delete (HTMLElement.prototype as any).scrollHeight;
  delete (HTMLElement.prototype as any).clientHeight;
});

function setup(messages: ChatMessage[]) {
  const renderMessage = ({ message: entry }: MessageListItem) => <span>{entry.id}</span>;
  const view = render(<MessageList messages={messages} renderMessage={renderMessage} />, {
    wrapper: MantineProvider,
  });
  const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
  Object.defineProperty(viewport, 'scrollTop', { configurable: true, writable: true, value: 300 });
  fireEvent.scroll(viewport);
  return (next: ChatMessage[]) =>
    view.rerender(<MessageList messages={next} renderMessage={renderMessage} />);
}

describe('MessageList break-it', () => {
  it('counts no new messages when the newest one is deleted while the reader is away', () => {
    const rerender = setup([item('a'), item('b'), item('c')]);
    expect(screen.getByRole('button')).toHaveTextContent('Jump to latest');

    rerender([item('a'), item('b')]);
    expect(screen.getByRole('button')).toHaveTextContent('Jump to latest');

    rerender([item('a'), item('b'), item('d')]);
    expect(screen.getByRole('button')).toHaveTextContent('1 new message');
  });

  it('has one live region with a message in the top section, which speaks in it', async () => {
    const parent: ChatMessage = { ...item('parent'), parts: [{ type: 'text', text: 'Launch?' }] };
    function Thread() {
      const store = useMessageList({ messages: [item('a')] });
      return (
        <MessageList
          store={store}
          renderMessage={({ message: entry }) => <span>{entry.id}</span>}
          topSection={<Message message={parent} store={store} />}
        />
      );
    }
    const { container } = render(<Thread />, { wrapper: MantineProvider });
    const list = within(container.querySelector<HTMLElement>('.mantine-MessageList-root')!);
    // The typing line and the live region
    expect(list.getAllByRole('status')).toHaveLength(2);

    Object.assign(navigator, { clipboard: { writeText: () => Promise.resolve() } });
    await userEvent.click(list.getByRole('button', { name: 'Copy' }));
    expect(list.getByText('Copied', { selector: '[role="status"] *' })).toBeInTheDocument();
  });
});

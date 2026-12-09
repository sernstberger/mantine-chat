import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { MessageList, type MessageListItem } from './MessageList';

const item = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya' },
  createdAt: new Date(2026, 10, 15, 9),
  parts: [],
});

const setScrollTop = (element: HTMLElement, top: number) =>
  Object.defineProperty(element, 'scrollTop', { configurable: true, writable: true, value: top });
const scrollTo = jest.fn(function scrollTo(this: HTMLElement, { top }: ScrollToOptions) {
  setScrollTop(this, Math.max(0, Math.min(top!, 1000 - 200)));
});

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, value: 1000 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 200 });
  HTMLElement.prototype.scrollTo = scrollTo as unknown as HTMLElement['scrollTo'];
  // Messages are 100px tall, one after another
  jest
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function rect(this: Element) {
      const viewport = this.closest<HTMLElement>('.mantine-ScrollArea-viewport');
      const items = viewport ? [...viewport.querySelectorAll('[data-message-id]')] : [];
      const index = items.indexOf(this);
      const top = index === -1 ? 0 : index * 100 - viewport!.scrollTop;
      return { top, bottom: index === -1 ? 0 : top + 100 } as DOMRect;
    });
});

afterAll(() => {
  delete (HTMLElement.prototype as any).scrollHeight;
  delete (HTMLElement.prototype as any).clientHeight;
  jest.restoreAllMocks();
});

const renderMessage = ({ message }: MessageListItem) => <span>{message.id}</span>;

describe('MessageList scrolling break-it', () => {
  it('stays with a reader who scrolled up when the app drops the oldest message as a new one arrives', () => {
    const view = render(
      <MessageList
        messages={[item('a'), item('b'), item('c'), item('d')]}
        renderMessage={renderMessage}
      />,
      { wrapper: MantineProvider }
    );
    const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
    setScrollTop(viewport, 150);
    fireEvent.scroll(viewport);
    scrollTo.mockClear();

    view.rerender(
      <MessageList
        messages={[item('b'), item('c'), item('d'), item('e')]}
        renderMessage={renderMessage}
      />
    );
    expect(scrollTo).not.toHaveBeenCalled();
    expect(viewport.scrollTop).toBe(50);
    expect(screen.getByRole('button', { name: '1 new message' })).toBeInTheDocument();
  });

  it('opens a conversation that shares no message with the one before at its newest message', () => {
    const view = render(
      <MessageList messages={[item('a'), item('b')]} renderMessage={renderMessage} />,
      { wrapper: MantineProvider }
    );
    const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
    setScrollTop(viewport, 0);
    fireEvent.scroll(viewport);
    scrollTo.mockClear();

    view.rerender(<MessageList messages={[item('x'), item('y')]} renderMessage={renderMessage} />);
    expect(scrollTo).toHaveBeenCalledWith({ top: 1000, behavior: 'auto' });
  });

  it('stays with a reader who scrolled up in a virtualized list when older messages and a new one arrive together', () => {
    const many = Array.from({ length: 100 }, (_, index) => item(String(index)));
    const list = (messages: ChatMessage[]) => (
      <MessageList
        messages={messages}
        renderMessage={renderMessage}
        virtualize
        virtualScrollConfig={{ overscan: 0 }}
      />
    );
    const view = render(list(many), { wrapper: MantineProvider });
    const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
    setScrollTop(viewport, 600);
    fireEvent.scroll(viewport);
    expect(screen.queryByText('0')).not.toBeInTheDocument();

    view.rerender(list([item('older'), ...many, item('new')]));
    expect(screen.getByRole('button', { name: '1 new message' })).toBeInTheDocument();
  });
});

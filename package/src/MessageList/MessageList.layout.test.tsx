import { MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import type { MessageListItem } from './MessageList';

const item = (id: string, text = id): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya' },
  createdAt: new Date(2026, 10, 15, 9),
  parts: [{ type: 'text', text }],
});

let log: string[] = [];

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get: () => {
      log.push('scrollHeight');
      return 1000;
    },
  });
});

afterAll(() => {
  delete (HTMLElement.prototype as any).scrollHeight;
});

afterEach(() => jest.restoreAllMocks());

function setup(messages: ChatMessage[]) {
  const renderMessage = ({ message }: MessageListItem) => {
    log.push(`render ${message.id}`);
    return <span>{message.id}</span>;
  };
  const list = (next: ChatMessage[], props: Partial<TestListProps> = {}) => (
    <TestList messages={next} renderMessage={renderMessage} {...props} />
  );
  const view = render(list(messages), { wrapper: MantineProvider });
  log = [];
  return { rerender: (...args: Parameters<typeof list>) => view.rerender(list(...args)) };
}

describe('MessageList layout reads', () => {
  it('reads no layout after a render that changes neither the messages nor their size', () => {
    const messages = [item('a'), item('b')];
    const { rerender } = setup(messages);

    rerender(messages, { 'aria-label': 'Chat with Maya' });
    expect(log).toEqual([]);

    rerender([item('a'), item('b', 'b and more')], { 'aria-label': 'Chat with Maya' });
    expect(log).toContain('scrollHeight');
  });

  it('reads where the message in view is after the render that prepends older ones, not during it', () => {
    const { rerender } = setup([item('b'), item('c')]);
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => {
      log.push('rect');
      return { top: 0, bottom: 10, left: 0, right: 0, width: 0, height: 10 } as DOMRect;
    });

    rerender([item('a'), item('b'), item('c')]);
    expect(log).toContain('rect');
    expect(log.indexOf('rect')).toBeGreaterThan(log.indexOf('render a'));
  });
});

import { MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { MessageList, type MessageListItem } from './MessageList';

const message = (id: string, text: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  role: 'assistant',
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text }],
  ...extra,
});

describe('MessageList renders', () => {
  it('does not render the messages before a streaming answer again for each token', () => {
    const renders = new Map<string, number>();
    const renderMessage = ({ message: item }: MessageListItem) => {
      renders.set(item.id, (renders.get(item.id) ?? 0) + 1);
      return <div>{item.parts.map((part) => (part.type === 'text' ? part.text : ''))}</div>;
    };
    const question = message('q', 'What is a deductible?', { role: 'user' });
    const answer = (text: string) => message('a', text, { status: 'streaming' });
    const list = (text: string) => (
      <MessageList messages={[question, answer(text)]} renderMessage={renderMessage} />
    );
    const { rerender } = render(list('A'), { wrapper: MantineProvider });
    const before = renders.get('q');

    ['A de', 'A deduct', 'A deductible is'].forEach((text) => rerender(list(text)));

    expect(renders.get('q')).toBe(before);
    expect(renders.get('a')).toBeGreaterThanOrEqual(4);
  });
});

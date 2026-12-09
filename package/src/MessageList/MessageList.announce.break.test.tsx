import { MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import React from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage } from '../types';
import { TestList } from '../../../test-utils/test-list';
import type { MessageListItem } from './MessageList';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});
const renderMessage = ({ message }: MessageListItem) => (
  <Message message={message} timeZone="UTC" />
);
const list = (messages: ChatMessage[]) => (
  <TestList messages={messages} renderMessage={renderMessage} timeZone="UTC" />
);
const said = () => document.querySelector('[data-announcer]')!;

describe('MessageList announcements break-it', () => {
  it('says the first message of someone else in an empty conversation', () => {
    const { rerender } = render(list([]), { wrapper: MantineProvider });
    rerender(list([note('a')]));
    expect(said()).toHaveTextContent('Maya Chen: note a');
  });

  it('says nothing when an empty list fills with the history of a conversation', () => {
    const { rerender } = render(list([]), { wrapper: MantineProvider });
    rerender(list([note('a'), note('b'), note('c')]));
    expect(said().textContent).toBe('');
  });
});

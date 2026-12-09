import { MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestList } from '../../../test-utils/test-list';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});
const messages = [note('a'), note('b'), note('c')];

describe('MessageList rendering break-it', () => {
  it('renders no message again when the app renders again with the same messages', () => {
    const renderMessage = jest.fn(({ message }: { message: ChatMessage }) => message.id);
    const { rerender } = render(
      <TestList messages={messages} renderMessage={renderMessage} timeZone="UTC" />,
      { wrapper: MantineProvider }
    );
    renderMessage.mockClear();
    rerender(<TestList messages={messages} renderMessage={renderMessage} timeZone="UTC" />);
    expect(renderMessage).not.toHaveBeenCalled();
  });
});

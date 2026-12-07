import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatDataPart, ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [],
};
const defaultProps: MessageProps = { message, timeZone: 'UTC', withCopyButton: false };
const withParts = (...parts: ChatMessage['parts']): ChatMessage => ({ ...message, parts });

describe('Message parts', () => {
  it('hands a data part of the app to renderPart, and shows nothing for it without', async () => {
    type QuickReplies = ChatDataPart<'quick-replies', { options: string[] }>;
    const replies: QuickReplies = { type: 'data-quick-replies', data: { options: ['Yes', 'No'] } };
    const onPick = jest.fn();
    const withReplies = withParts({ type: 'text', text: 'Did that help?' }, replies);
    const { container, rerender } = render(<Message {...defaultProps} message={withReplies} />);
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Did that help\?$/);

    rerender(
      <Message
        {...defaultProps}
        message={withReplies}
        renderPart={(part) =>
          part.type === 'data-quick-replies'
            ? (part as QuickReplies).data.options.map((option) => (
                <button key={option} type="button" onClick={() => onPick(option)}>
                  {option}
                </button>
              ))
            : undefined
        }
      />
    );
    expect(container.querySelector('.mantine-Message-text')).toHaveTextContent('Did that help?');
    await userEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(onPick).toHaveBeenCalledWith('No');
  });
});

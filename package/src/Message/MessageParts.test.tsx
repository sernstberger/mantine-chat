import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { getRenderError } from '../../../test-utils/get-render-error';
import { testAnswer, testProps } from '../../../test-utils/message';
import { Message } from './Message';

describe('mantine-chat/MessageParts', () => {
  it('has its display name, and throws outside a Message', () => {
    expect(Message.Parts.displayName).toBe('mantine-chat/MessageParts');
    expect(getRenderError(<Message.Parts />)).toEqual(
      new Error('Message component was not found in the tree')
    );
  });

  it('renders the parts of the message in order', () => {
    const parts = [
      { type: 'text', text: 'First' },
      { type: 'text', text: 'Second' },
    ] as const;
    const { container } = render(
      <Message {...testProps} message={{ ...testAnswer, parts: [...parts] }}>
        <Message.Parts />
      </Message>
    );
    expect(container).toHaveTextContent('FirstSecond');
  });

  it('shows a loader with the loader selector while an answer has no parts yet', () => {
    render(
      <Message
        {...testProps}
        message={{ ...testAnswer, status: 'streaming', parts: [] }}
        classNames={{ loader: 'own-loader' }}
      >
        <Message.Parts />
      </Message>
    );
    expect(screen.getByRole('status', { name: 'Writing' })).toHaveClass(
      'mantine-Message-loader',
      'own-loader'
    );
  });
});

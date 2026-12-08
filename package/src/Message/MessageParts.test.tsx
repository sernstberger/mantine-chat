import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { getRenderError } from '../../../test-utils/get-render-error';
import { testAnswer, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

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
      <TestMessage {...testProps} message={{ ...testAnswer, parts: [...parts] }}>
        <Message.Parts />
      </TestMessage>
    );
    expect(container).toHaveTextContent('FirstSecond');
  });

  it('renders parts with renderPart of the message, which gets the message, and keeps the default for undefined', () => {
    const { container } = render(
      <TestMessage
        {...testProps}
        message={{
          ...testAnswer,
          parts: [
            { type: 'text', text: 'First' },
            { type: 'text', text: 'Second' },
          ],
        }}
        renderPart={({ index, message }) => (index === 0 ? `Own ${message.id}` : undefined)}
      >
        <Message.Parts />
      </TestMessage>
    );
    expect(container).toHaveTextContent('Own 1Second');
  });

  it('shows a hidden loader with the loader selector, and says "Writing" in a status, while an answer has no parts yet', () => {
    const { container } = render(
      <TestMessage
        {...testProps}
        message={{ ...testAnswer, status: 'streaming', parts: [] }}
        classNames={{ loader: 'own-loader' }}
      >
        <Message.Parts />
      </TestMessage>
    );
    expect(container.querySelector('.own-loader')).toHaveClass('mantine-Message-loader');
    expect(container.querySelector('.own-loader')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Writing')).toHaveAttribute('role', 'status');
  });
});

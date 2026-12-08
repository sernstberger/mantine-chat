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

  it('renders parts with its own renderPart over the one of the message, and keeps the default for undefined', () => {
    const { container } = render(
      <Message
        {...testProps}
        message={{
          ...testAnswer,
          parts: [
            { type: 'text', text: 'First' },
            { type: 'text', text: 'Second' },
          ],
        }}
        renderPart={() => 'From message'}
      >
        <Message.Parts renderPart={(part, index) => (index === 0 ? 'Own' : undefined)} />
      </Message>
    );
    expect(container).toHaveTextContent('OwnSecond');
  });

  it('shows a hidden loader with the loader selector, and says "Writing" in a status, while an answer has no parts yet', () => {
    const { container } = render(
      <Message
        {...testProps}
        message={{ ...testAnswer, status: 'streaming', parts: [] }}
        classNames={{ loader: 'own-loader' }}
      >
        <Message.Parts />
      </Message>
    );
    expect(container.querySelector('.own-loader')).toHaveClass('mantine-Message-loader');
    expect(container.querySelector('.own-loader')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Writing')).toHaveAttribute('role', 'status');
  });
});

import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

const failed = { ...testMessage, status: 'error' as const };

describe('mantine-chat/MessageStatus', () => {
  itIsMessagePart({
    component: Message.Status,
    name: 'MessageStatus',
    selector: 'status',
    refType: HTMLSpanElement,
    messageProps: { ...testProps, message: failed },
  });

  it('passes its classNames and styles to the state, the icon and Retry', () => {
    const { container } = render(
      <Message {...testProps} message={failed} onRetry={() => {}}>
        <Message.Status
          withIcons
          classNames={{ state: 'own-state', statusIcon: 'own-icon', retry: 'own-retry' }}
          styles={{ state: { opacity: 0.5 }, statusIcon: { order: 1 }, retry: { order: 2 } }}
        />
      </Message>
    );
    const state = container.querySelector('.mantine-Message-state');
    expect(state).toHaveClass('own-state');
    expect(state).toHaveStyle({ opacity: '0.5' });
    expect(screen.getByRole('img', { name: 'Not delivered' })).toHaveClass('own-icon');
    expect(screen.getByRole('img', { name: 'Not delivered' })).toHaveStyle({ order: '1' });
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveClass('own-retry');
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveStyle({ order: '2' });
  });

  it('renders nothing for a message without a status', () => {
    const { container } = render(
      <Message {...testProps}>
        <Message.Status />
      </Message>
    );
    expect(container.querySelector('.mantine-Message-status')).not.toBeInTheDocument();
  });
});

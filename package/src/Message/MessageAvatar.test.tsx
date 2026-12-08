import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

describe('mantine-chat/MessageAvatar', () => {
  itIsMessagePart({
    component: Message.Avatar,
    name: 'MessageAvatar',
    selector: 'avatar',
    refType: HTMLDivElement,
    messageProps: testProps,
  });

  it('shows the initials of the author, or the picture', () => {
    const { rerender } = render(
      <TestMessage {...testProps}>
        <Message.Avatar />
      </TestMessage>
    );
    expect(screen.getByText('MC')).toBeInTheDocument();

    const author = { ...testMessage.author!, avatar: '/maya.png' };
    rerender(
      <TestMessage {...testProps} message={{ ...testMessage, author }}>
        <Message.Avatar />
      </TestMessage>
    );
    expect(screen.getByRole('img', { name: 'Maya Chen' })).toHaveAttribute('src', '/maya.png');
  });
});

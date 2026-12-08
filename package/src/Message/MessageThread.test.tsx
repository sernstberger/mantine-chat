import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const thread = {
  count: 2,
  unread: 1,
  lastReplyAt: '2026-11-13T10:00:00Z',
  participants: [{ id: 'sam', name: 'Sam Rivera' }],
};
const started = { ...testMessage, thread };

describe('mantine-chat/MessageThread', () => {
  itIsMessagePart({
    component: Message.Thread,
    name: 'MessageThread',
    selector: 'thread',
    refType: HTMLDivElement,
    messageProps: { ...testProps, message: started },
  });

  it('passes its classNames and styles to the avatars, the count, the time and the unread replies', () => {
    const { container } = render(
      <TestMessage {...testProps} message={started}>
        <Message.Thread
          classNames={{
            threadAvatars: 'own-avatars',
            threadCount: 'own-count',
            threadTime: 'own-time',
            threadUnread: 'own-unread',
          }}
          styles={{ threadCount: { opacity: 0.5 } }}
        />
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-threadAvatars')).toHaveClass('own-avatars');
    expect(screen.getByText('2 replies')).toHaveClass('own-count');
    expect(screen.getByText('2 replies')).toHaveStyle({ opacity: '0.5' });
    expect(container.querySelector('time')).toHaveClass('own-time');
    expect(screen.getByText('1 new')).toHaveClass('own-unread');
  });

  it('passes avatarProps to each avatar of the people who replied', () => {
    const { container } = render(
      <TestMessage {...testProps} message={started}>
        <Message.Thread avatarProps={{ className: 'own-avatar' }} />
      </TestMessage>
    );
    expect(container.querySelectorAll('.own-avatar')).toHaveLength(1);
  });

  it('renders nothing for a message without a thread', () => {
    const { container } = render(
      <TestMessage {...testProps}>
        <Message.Thread />
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-thread')).not.toBeInTheDocument();
  });
});

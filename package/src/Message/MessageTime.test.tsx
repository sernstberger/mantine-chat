import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

describe('mantine-chat/MessageTime', () => {
  itIsMessagePart({
    component: Message.Time,
    name: 'MessageTime',
    selector: 'time',
    refType: HTMLTimeElement,
    messageProps: testProps,
  });

  it('shows when the message was sent in a time element, or its children', () => {
    const { container } = render(
      <TestMessage {...testProps}>
        <Message.Time />
        <Message.Time>Just now</Message.Time>
      </TestMessage>
    );
    const [time, custom] = container.querySelectorAll('time');
    expect(time).toHaveTextContent('9:41 AM');
    expect(time).toHaveAttribute('datetime', '2026-11-13T09:41:00.000Z');
    expect(custom).toHaveTextContent('Just now');
  });

  it('falls back to the time zone of the runtime for one it does not know', () => {
    render(
      <TestMessage {...testProps} timeZone="Mars/Olympus">
        <Message.Time />
      </TestMessage>
    );
    expect(screen.getByText(/^\d{1,2}:41 [AP]M$/)).toBeInTheDocument();
  });
});

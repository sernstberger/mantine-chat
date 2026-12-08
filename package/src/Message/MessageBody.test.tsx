import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

describe('mantine-chat/MessageBody', () => {
  itIsMessagePart({
    component: Message.Body,
    name: 'MessageBody',
    selector: 'body',
    refType: HTMLDivElement,
    messageProps: testProps,
  });

  it('holds the parts of the message, or its children', () => {
    const { container, rerender } = render(
      <TestMessage {...testProps}>
        <Message.Body />
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Launch is on$/);

    rerender(
      <TestMessage {...testProps}>
        <Message.Body>Mine</Message.Body>
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Mine$/);
  });

  it('calls its own onClick, then shows the time with timeDisplay="click"', async () => {
    const onClick = jest.fn();
    const { container } = render(
      <TestMessage {...testProps} timeDisplay="click">
        <Message.Body onClick={onClick} />
      </TestMessage>
    );
    await userEvent.click(screen.getByText('Launch is on'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute('data-time-shown');
  });
});

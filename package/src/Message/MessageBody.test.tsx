import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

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
      <Message {...testProps}>
        <Message.Body />
      </Message>
    );
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Launch is on$/);

    rerender(
      <Message {...testProps}>
        <Message.Body>Mine</Message.Body>
      </Message>
    );
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Mine$/);
  });

  it('calls its own onClick, then shows the time with timeDisplay="click"', async () => {
    const onClick = jest.fn();
    const { container } = render(
      <Message {...testProps} timeDisplay="click">
        <Message.Body onClick={onClick} />
      </Message>
    );
    await userEvent.click(screen.getByText('Launch is on'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute('data-time-shown');
  });
});

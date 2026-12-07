import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;

describe('mantine-chat/MessageReplyAction', () => {
  itIsMessagePart({
    component: Message.ReplyAction,
    name: 'MessageReplyAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: { ...testProps, onReply: () => {} },
    wrap: inBar,
  });

  it('calls its own onClick, then onReply with the message', async () => {
    const calls: string[] = [];
    const onReply = jest.fn(() => calls.push('reply'));
    render(
      <Message {...testProps} onReply={onReply}>
        {inBar(<Message.ReplyAction onClick={() => calls.push('click')} />)}
      </Message>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(calls).toEqual(['click', 'reply']);
    expect(onReply).toHaveBeenCalledWith(testMessage);
  });

  it('takes another label, and renders nothing without onReply', () => {
    const { rerender } = render(
      <Message {...testProps} onReply={() => {}}>
        {inBar(<Message.ReplyAction label="Answer" />)}
      </Message>
    );
    expect(screen.getByRole('button', { name: 'Answer' })).toBeInTheDocument();

    rerender(<Message {...testProps}>{inBar(<Message.ReplyAction />)}</Message>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

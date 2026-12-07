import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;
const props = { ...testProps, withCopyButton: true };

describe('mantine-chat/MessageCopyAction', () => {
  itIsMessagePart({
    component: Message.CopyAction,
    name: 'MessageCopyAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: props,
    wrap: inBar,
  });

  it('calls its own onClick, then copies the text and says so', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    const { container } = render(
      <Message {...props}>{inBar(<Message.CopyAction onClick={onClick} />)}</Message>
    );
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Copied' })).toHaveAttribute('data-copied');
    expect(container).toHaveTextContent('Copied');
    expect(await navigator.clipboard.readText()).toBe('Launch is on');
  });

  it('renders nothing with withCopyButton={false}', () => {
    render(<Message {...testProps}>{inBar(<Message.CopyAction />)}</Message>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

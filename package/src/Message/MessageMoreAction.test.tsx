import { render, screen, userEvent } from '@mantine-tests/core';
import React, { createRef } from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const inBar = (part: React.ReactNode) => (
  <>
    <Message.Body />
    <Message.Actions>{part}</Message.Actions>
  </>
);
const props = { ...testProps, own: true, onEdit: () => {} };

describe('mantine-chat/MessageMoreAction', () => {
  itIsMessagePart({
    component: Message.MoreAction,
    name: 'MessageMoreAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: props,
    wrap: inBar,
  });

  it('calls its own onClick and opens its menu; its own ref and the focus of the message share the button', async () => {
    const onClick = jest.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <TestMessage {...props}>
        {inBar(<Message.MoreAction ref={ref} label="Options" onClick={onClick} />)}
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit message' }), '{Escape}');
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Options' }));
    expect(ref.current).toHaveFocus();
  });

  it('renders nothing without items', () => {
    render(<TestMessage {...testProps}>{inBar(<Message.MoreAction />)}</TestMessage>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

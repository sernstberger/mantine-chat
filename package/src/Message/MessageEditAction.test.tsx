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

describe('mantine-chat/MessageEditAction', () => {
  itIsMessagePart({
    component: Message.EditAction,
    name: 'MessageEditAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: props,
    wrap: inBar,
  });

  it('calls its own onClick, then opens the editor; its own ref and the focus of the message share the button', async () => {
    const onClick = jest.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <TestMessage {...props}>
        {inBar(<Message.EditAction ref={ref} onClick={onClick} />)}
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    await userEvent.type(screen.getByRole('textbox', { name: 'Edit message' }), '{Escape}');
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Edit' }));
    expect(ref.current).toHaveFocus();
  });

  it('renders nothing on a message that cannot be edited', () => {
    render(
      <TestMessage {...props} canEdit={() => false}>
        {inBar(<Message.EditAction />)}
      </TestMessage>
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

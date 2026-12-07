import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;
const props = { ...testProps, own: true, withDeleteConfirm: false };

describe('mantine-chat/MessageDeleteAction', () => {
  itIsMessagePart({
    component: Message.DeleteAction,
    name: 'MessageDeleteAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: { ...props, onDelete: () => {} },
    wrap: inBar,
  });

  it('calls its own onClick, then deletes; it is marked as dangerous without an inline color', async () => {
    const onClick = jest.fn();
    const onDelete = jest.fn();
    render(
      <Message {...props} onDelete={onDelete}>
        {inBar(<Message.DeleteAction onClick={onClick} />)}
      </Message>
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveAttribute('data-danger');
    expect(button.style.color).toBe('');

    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(testMessage, 'everyone');
  });

  it('is a dangerous item in a menu, and nothing on a message that cannot be deleted', async () => {
    const { rerender } = render(<Message {...props} onDelete={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-danger');

    rerender(
      <Message {...props} onDelete={() => {}} canDelete={() => false}>
        {inBar(<Message.DeleteAction />)}
      </Message>
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

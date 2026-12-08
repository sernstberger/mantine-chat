import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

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
      <TestMessage {...props} onDelete={onDelete}>
        {inBar(<Message.DeleteAction onClick={onClick} />)}
      </TestMessage>
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveAttribute('data-danger');
    expect(button.style.color).toBe('');

    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(testMessage, 'everyone');
  });

  it('takes Shift of a keyboard click from Enter or Space, as Firefox leaves it off the click', async () => {
    const onKeyDown = jest.fn();
    const onDelete = jest.fn();
    render(
      <TestMessage {...props} withDeleteConfirm onDelete={onDelete}>
        {inBar(<Message.DeleteAction onKeyDown={onKeyDown} />)}
      </TestMessage>
    );
    const button = screen.getByRole('button', { name: 'Delete' });

    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyDown(button, { key: 'Tab', shiftKey: true });
    fireEvent.click(button, { detail: 0, shiftKey: true });
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.keyDown(button, { key: 'Enter', shiftKey: true });
    fireEvent.click(button, { detail: 0 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onDelete).toHaveBeenCalledWith(testMessage, 'everyone');

    fireEvent.click(button, { detail: 1 });
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('is a dangerous item in a menu, and nothing on a message that cannot be deleted', async () => {
    const { rerender } = render(<TestMessage {...props} onDelete={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-danger');

    rerender(
      <TestMessage {...props} onDelete={() => {}} canDelete={() => false}>
        {inBar(<Message.DeleteAction />)}
      </TestMessage>
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

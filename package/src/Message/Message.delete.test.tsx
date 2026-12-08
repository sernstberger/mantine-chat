import { Group, Text } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import React from 'react';
import { MessageList } from '../MessageList/MessageList';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: MessageProps = { message, own: true, timeZone: 'UTC', withCopyButton: false };
const button = (name: string) => screen.getByRole('button', { name });
const noDialog = () => expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

async function pressDelete(options?: Parameters<typeof userEvent.click>[1]) {
  await userEvent.click(button('More actions'));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }), options);
}

describe('Message delete', () => {
  it('passes unstyled to the text and the buttons of the dialog', async () => {
    render(<Message {...props} unstyled onDelete={jest.fn()} />);
    await pressDelete();

    const dialog = await screen.findByRole('dialog');
    for (const Component of [Text, Group]) {
      const element = dialog.querySelector(
        `.mantine-${Component.displayName!.split('/').pop()}-root`
      );
      expect(element).not.toHaveClass(Component.classes.root);
    }
  });

  it('asks first: a dialog with Cancel and Delete, and onDelete only after Delete', async () => {
    const onDelete = jest.fn();
    render(<Message {...props} onDelete={onDelete} />);
    await pressDelete();

    const dialog = await screen.findByRole('dialog', { name: 'Delete message?' });
    expect(dialog).toHaveTextContent('This cannot be undone.');
    await waitFor(() => expect(button('Cancel')).toHaveFocus());
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(button('Delete'));
    expect(onDelete).toHaveBeenCalledWith(message, 'everyone');
    noDialog();
    expect(screen.getByText('Message deleted')).toBeInTheDocument();
  });

  it('does not delete on Cancel, and gives focus back to the button of the menu', async () => {
    const onDelete = jest.fn();
    render(<Message {...props} onDelete={onDelete} />);
    await pressDelete();
    await screen.findByRole('dialog');
    await userEvent.click(button('Cancel'));

    noDialog();
    expect(onDelete).not.toHaveBeenCalled();
    expect(button('More actions')).toHaveFocus();
  });

  it('gives focus to the message of a list when the dialog closes', async () => {
    render(
      <MessageList
        messages={[message]}
        renderMessage={(item) => <Message {...props} message={item} onDelete={jest.fn()} />}
      />
    );
    await pressDelete();
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');

    noDialog();
    expect(screen.getByRole('article')).toHaveFocus();
  });

  it('offers a button for each scope of deleteScopes, and passes the one picked', async () => {
    const onDelete = jest.fn();
    const deleteScopes = jest.fn((): Message.DeleteScope[] => ['me', 'everyone']);
    render(<Message {...props} onDelete={onDelete} deleteScopes={deleteScopes} />);
    await pressDelete();
    await screen.findByRole('dialog');

    expect(deleteScopes).toHaveBeenCalledWith(message);
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(button('Delete for everyone')).toBeInTheDocument();
    await userEvent.click(button('Delete for me'));
    expect(onDelete).toHaveBeenCalledWith(message, 'me');
  });

  it('deletes at once without withDeleteConfirm, and with Shift held: the first scope', async () => {
    const onDelete = jest.fn();
    const { rerender } = render(
      <Message {...props} onDelete={onDelete} withDeleteConfirm={false} />
    );
    await pressDelete();
    noDialog();
    expect(onDelete).toHaveBeenLastCalledWith(message, 'everyone');

    rerender(<Message {...props} onDelete={onDelete} deleteScopes={() => ['me', 'everyone']} />);
    const user = userEvent.setup();
    await user.click(button('More actions'));
    await user.keyboard('{Shift>}');
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    noDialog();
    expect(onDelete).toHaveBeenLastCalledWith(message, 'me');
    expect(onDelete).toHaveBeenCalledTimes(2);
  });

  it('hands Delete to onDeleteRequest instead of the dialog, also without onDelete', async () => {
    const onDeleteRequest = jest.fn();
    const onDelete = jest.fn();
    const { rerender } = render(<Message {...props} onDeleteRequest={onDeleteRequest} />);
    await pressDelete();
    noDialog();
    expect(onDeleteRequest).toHaveBeenCalledWith(message);

    rerender(<Message {...props} onDeleteRequest={onDeleteRequest} onDelete={onDelete} />);
    await pressDelete();
    noDialog();
    expect(onDeleteRequest).toHaveBeenCalledTimes(2);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('takes the words of the dialog from labels, and passes deleteModalProps to the Modal', async () => {
    render(
      <Message
        {...props}
        onDelete={jest.fn()}
        deleteScopes={() => ['me', 'everyone']}
        deleteModalProps={{ id: 'confirm' }}
        labels={{
          delete: 'Löschen',
          deleteTitle: 'Nachricht löschen?',
          deleteDescription: 'Das geht nicht rückgängig.',
          deleteForMe: 'Für mich löschen',
          deleteForEveryone: 'Für alle löschen',
          cancel: 'Abbrechen',
        }}
      />
    );
    await userEvent.click(button('More actions'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Löschen' }));
    const dialog = await screen.findByRole('dialog', { name: 'Nachricht löschen?' });
    expect(dialog).toHaveTextContent('Das geht nicht rückgängig.');
    expect(document.getElementById('confirm')).toBeInTheDocument();
    expect(button('Für mich löschen')).toBeInTheDocument();
    expect(button('Für alle löschen')).toBeInTheDocument();
    expect(button('Abbrechen')).toBeInTheDocument();
  });
});

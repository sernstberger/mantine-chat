import { render, screen, userEvent } from '@mantine-tests/core';
import { Menu, Modal } from '@mantine/core';
import { act, waitFor } from '@testing-library/react';
import React, { useState } from 'react';
import type { ChatConversation } from '../types';
import { ConversationList } from './ConversationList';

const maya: ChatConversation = { id: 'maya', title: 'Maya Chen' };
const team: ChatConversation = { id: 'team', title: 'Design team' };
const omar: ChatConversation = { id: 'omar', title: 'Omar Haddad' };
const row = (name: RegExp) => screen.getByRole('button', { name });
const menuOf = (title: string) =>
  screen.getByRole('button', { name: 'More actions', description: title });

/** Rename opens a dialog, Delete removes the row from a dialog, Archive removes it at once, and Sync removes Design team from outside the list */
function History({ initial = [maya, team, omar] }: { initial?: ChatConversation[] }) {
  const [chats, setChats] = useState(initial);
  const [dialog, setDialog] = useState<{ type: 'rename' | 'delete'; id: string } | null>(null);
  const remove = (id: string) => setChats((current) => current.filter((chat) => chat.id !== id));

  return (
    <>
      <ConversationList
        conversations={chats}
        renderMenu={({ conversation: { id } }) => (
          <>
            <Menu.Item onClick={() => setDialog({ type: 'rename', id })}>Rename</Menu.Item>
            <Menu.Item onClick={() => setDialog({ type: 'delete', id })}>Delete</Menu.Item>
            <Menu.Item onClick={() => remove(id)}>Archive</Menu.Item>
          </>
        )}
      />
      <Modal opened={dialog !== null} onClose={() => setDialog(null)} title="Chat">
        <button type="button" data-autofocus onClick={() => setDialog(null)}>
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            remove(dialog!.id);
            setDialog(null);
          }}
        >
          Confirm
        </button>
      </Modal>
      <input aria-label="Prompt" />
      <button type="button" onClick={() => remove('team')}>
        Sync
      </button>
    </>
  );
}

const choose = async (title: string, item: string) => {
  await userEvent.click(menuOf(title));
  await userEvent.click(await screen.findByRole('menuitem', { name: item }));
};

describe('ConversationList focus after a menu', () => {
  it('gives focus back to the menu button when a dialog an item opened closes', async () => {
    render(<History />);
    await choose('Design team', 'Rename');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(menuOf('Design team')).toHaveFocus());
  });

  it('gives focus to the row in the place of the one a dialog removed', async () => {
    render(<History />);
    await choose('Design team', 'Delete');
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));

    expect(screen.queryByRole('button', { name: /Design team/ })).not.toBeInTheDocument();
    await waitFor(() => expect(row(/Omar Haddad/)).toHaveFocus());
  });

  it('gives focus to the row before the last one an item removed, and leaves it when none is left', async () => {
    const { unmount } = render(<History />);
    await choose('Omar Haddad', 'Archive');
    expect(row(/Design team/)).toHaveFocus();
    unmount();

    render(<History initial={[maya]} />);
    await choose('Maya Chen', 'Archive');
    expect(screen.getByText('No conversations')).toBeInTheDocument();
  });

  it('moves no focus for a row removed after focus came back to the list', async () => {
    render(<History />);
    await choose('Design team', 'Rename');
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(menuOf('Design team')).toHaveFocus());

    await userEvent.click(screen.getByRole('button', { name: 'Sync' }));
    expect(screen.queryByRole('button', { name: /Design team/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sync' })).toHaveFocus();
  });

  it('leaves focus where it is when the menu closes with focus outside it, and takes it when nothing has it', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<History />);
    const prompt = screen.getByRole('textbox', { name: 'Prompt' });
    await user.click(menuOf('Maya Chen'));
    await screen.findByRole('menu');
    act(() => prompt.focus());
    await user.keyboard('{Escape}');
    act(() => jest.runOnlyPendingTimers());
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(prompt).toHaveFocus();
    jest.useRealTimers();

    await userEvent.click(menuOf('Maya Chen'));
    await screen.findByRole('menu');
    act(() => (document.activeElement as HTMLElement).blur());
    await userEvent.keyboard('{Escape}');
    expect(menuOf('Maya Chen')).toHaveFocus();
  });
});

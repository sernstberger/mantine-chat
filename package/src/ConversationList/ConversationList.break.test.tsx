import { MantineProvider, Menu } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import { render as renderWithTheme, userEvent } from '@mantine-tests/core';
import React, { useState } from 'react';
import type { ChatConversation } from '../types';
import { ConversationList, ConversationListProps } from './ConversationList';

const draft: ChatConversation = { id: 'draft', title: 'New message' };
const maya: ChatConversation = { id: 'maya', title: 'Maya Chen' };
const team: ChatConversation = { id: 'team', title: 'Design team' };
const omar: ChatConversation = { id: 'omar', title: 'Omar Haddad' };

describe('ConversationList break-it', () => {
  it('keeps focus on a row in a group when a row before the groups goes away', () => {
    const sections: ConversationListProps['conversations'] = [
      { id: 'pinned', group: 'Pinned', items: [maya] },
      { id: 'messages', group: 'Messages', items: [team, omar] },
    ];
    const { rerender } = render(<ConversationList conversations={[draft, ...sections]} />, {
      wrapper: MantineProvider,
    });
    act(() => screen.getByRole('button', { name: /Omar Haddad/ }).focus());

    rerender(<ConversationList conversations={sections} />);
    expect(screen.getByRole('button', { name: /Omar Haddad/ })).toHaveFocus();
  });

  it('keeps focus on the menu button of a row that its menu moves to another section', async () => {
    const onClose = jest.fn();
    function Pinning() {
      const [pinned, setPinned] = useState(['maya']);
      const rows = [maya, team, omar];
      return (
        <ConversationList
          conversations={[
            { id: 'pinned', group: 'Pinned', items: rows.filter((row) => pinned.includes(row.id)) },
            {
              id: 'messages',
              group: 'Messages',
              items: rows.filter((row) => !pinned.includes(row.id)),
            },
          ]}
          menuProps={{ onClose }}
          renderMenu={({ conversation: { id } }) => (
            <Menu.Item onClick={() => setPinned((current) => [...current, id])}>Pin</Menu.Item>
          )}
        />
      );
    }
    renderWithTheme(<Pinning />);
    const menuOf = (title: string) =>
      screen.getAllByRole('button', { name: 'More actions', description: title })[0];

    await userEvent.click(menuOf('Omar Haddad'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Pin' }));
    expect(screen.getByRole('group', { name: 'Pinned' })).toContainElement(menuOf('Omar Haddad'));
    expect(menuOf('Omar Haddad')).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('lays out a title, a preview and a draft in the direction of their own words, so a long one is cut at its end', () => {
    const rows: ChatConversation[] = [
      { id: 'a', title: 'مريم حداد', preview: 'مرحبا، كيف حالك اليوم؟' },
      { id: 'b', title: 'Sam', draft: 'שלום' },
    ];
    render(<ConversationList conversations={rows} />, { wrapper: MantineProvider });
    expect(screen.getByText('مريم حداد')).toHaveAttribute('dir', 'auto');
    expect(screen.getByText('مرحبا، كيف حالك اليوم؟')).toHaveAttribute('dir', 'auto');
    expect(screen.getByText('שלום').closest('bdi')).not.toBeNull();
  });
});

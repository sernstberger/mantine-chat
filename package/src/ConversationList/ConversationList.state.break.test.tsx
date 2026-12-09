import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatConversation } from '../types';
import { ConversationList } from './ConversationList';

const maya: ChatConversation = { id: 'maya', title: 'Maya Chen' };
const team: ChatConversation = { id: 'team', title: 'Design team' };
const omar: ChatConversation = { id: 'omar', title: 'Omar Haddad' };

describe('ConversationList state break-it', () => {
  it('gives focus to the row in the place of a focused row the app removes', () => {
    const { rerender } = render(<ConversationList conversations={[maya, team, omar]} />, {
      wrapper: MantineProvider,
    });
    act(() => screen.getByRole('button', { name: /Design team/ }).focus());
    rerender(<ConversationList conversations={[maya, omar]} />);
    expect(screen.getByRole('button', { name: /Omar Haddad/ })).toHaveFocus();
  });

  it('keeps focus in the list when a controlled group collapses around the focused row', () => {
    const groups = [{ id: 'g', group: 'Group', collapsible: true, items: [maya, team] }];
    const { rerender } = render(<ConversationList conversations={groups} collapsedGroups={[]} />, {
      wrapper: MantineProvider,
    });
    act(() => screen.getByRole('button', { name: /Design team/ }).focus());
    rerender(<ConversationList conversations={groups} collapsedGroups={['g']} />);
    expect(screen.getByRole('button', { name: /Group/ })).toHaveFocus();
  });
});

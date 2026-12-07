import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatConversation } from '../types';
import { ConversationList, ConversationListProps } from './ConversationList';

const draft: ChatConversation = { id: 'draft', title: 'New message' };
const maya: ChatConversation = { id: 'maya', title: 'Maya Chen' };
const team: ChatConversation = { id: 'team', title: 'Design team' };
const omar: ChatConversation = { id: 'omar', title: 'Omar Haddad' };

describe('ConversationList break-it', () => {
  it('keeps focus on a row in a group when a row before the groups goes away', () => {
    const sections: ConversationListProps['conversations'] = [
      { group: 'Pinned', items: [maya] },
      { group: 'Messages', items: [team, omar] },
    ];
    const { rerender } = render(<ConversationList conversations={[draft, ...sections]} />, {
      wrapper: MantineProvider,
    });
    act(() => screen.getByRole('button', { name: /Omar Haddad/ }).focus());

    rerender(<ConversationList conversations={sections} />);
    expect(screen.getByRole('button', { name: /Omar Haddad/ })).toHaveFocus();
  });
});

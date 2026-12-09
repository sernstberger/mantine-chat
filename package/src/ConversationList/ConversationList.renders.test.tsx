import { render, screen, userEvent } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import React from 'react';
import type { ChatConversation } from '../types';
import { ConversationList } from './ConversationList';

const chats: ChatConversation[] = Array.from({ length: 50 }, (_, index) => ({
  id: `c${index}`,
  title: `Chat ${index}`,
}));

describe('ConversationList renders', () => {
  it('renders only the old and the new tab stop when focus moves between rows', async () => {
    const rendered: string[] = [];
    render(
      <ConversationList
        conversations={chats}
        defaultValue="c10"
        renderConversation={({ conversation }) => {
          rendered.push(conversation.id);
          return conversation.title;
        }}
      />
    );
    act(() => screen.getByRole('button', { name: 'Chat 10' }).focus());
    rendered.length = 0;

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Chat 11' })).toHaveFocus();
    expect(rendered.sort()).toEqual(['c10', 'c11']);
    expect(screen.getByRole('button', { name: 'Chat 11' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('button', { name: 'Chat 10' })).toHaveAttribute('tabindex', '-1');
  });
});

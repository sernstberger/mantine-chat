import { Menu } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatConversation, ConversationList } from 'mantine-chat';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Menu } from '@mantine/core';
import { ChatConversation, ConversationList } from 'mantine-chat';

interface Chat extends ChatConversation {
  day: 'Today' | 'Yesterday' | 'Previous 7 days';
}

const initialChats: Chat[] = [
  { id: 'trip', title: 'Weekend trip to Golden', day: 'Today' },
  { id: 'sql', title: 'Slow SQL query with two joins', day: 'Today' },
  { id: 'letter', title: 'Cover letter for a design lead role', day: 'Yesterday' },
  { id: 'bread', title: 'Sourdough starter that will not rise', day: 'Previous 7 days' },
  { id: 'regex', title: 'Regular expression for US phone numbers', day: 'Previous 7 days' },
];

const days = ['Today', 'Yesterday', 'Previous 7 days'] as const;

function Demo() {
  const [chats, setChats] = useState(initialChats);

  return (
    <ConversationList
      conversations={days.map((day) => ({
        group: day,
        items: chats.filter((chat) => chat.day === day),
      }))}
      defaultValue="trip"
      withAvatar={false}
      withPreview={false}
      labels={{ list: 'Chats', empty: 'No chats yet' }}
      renderMenu={({ id }) => (
        <Menu.Item
          color="red"
          onClick={() => setChats((current) => current.filter((chat) => chat.id !== id))}
        >
          Delete
        </Menu.Item>
      )}
    />
  );
}
`;

interface Chat extends ChatConversation {
  day: 'Today' | 'Yesterday' | 'Previous 7 days';
}

const initialChats: Chat[] = [
  { id: 'trip', title: 'Weekend trip to Golden', day: 'Today' },
  { id: 'sql', title: 'Slow SQL query with two joins', day: 'Today' },
  { id: 'letter', title: 'Cover letter for a design lead role', day: 'Yesterday' },
  { id: 'bread', title: 'Sourdough starter that will not rise', day: 'Previous 7 days' },
  { id: 'regex', title: 'Regular expression for US phone numbers', day: 'Previous 7 days' },
];

const days = ['Today', 'Yesterday', 'Previous 7 days'] as const;

function Demo() {
  const [chats, setChats] = useState(initialChats);

  return (
    <ConversationList
      conversations={days.map((day) => ({
        group: day,
        items: chats.filter((chat) => chat.day === day),
      }))}
      defaultValue="trip"
      withAvatar={false}
      withPreview={false}
      labels={{ list: 'Chats', empty: 'No chats yet' }}
      renderMenu={({ id }) => (
        <Menu.Item
          color="red"
          onClick={() => setChats((current) => current.filter((chat) => chat.id !== id))}
        >
          Delete
        </Menu.Item>
      )}
    />
  );
}

export const conversationListHistory: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 360,
  centered: true,
};

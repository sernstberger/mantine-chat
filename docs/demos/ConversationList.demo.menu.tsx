import { Menu } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ConversationList } from 'mantine-chat';
import React, { useState } from 'react';
import { conversations as initialConversations, DEMO_TIME_ZONE } from './data';

const menuCode = `
import { useState } from 'react';
import { Menu } from '@mantine/core';
import { ConversationList } from 'mantine-chat';
import { conversations as initialConversations } from './data';

function Demo() {
  const [conversations, setConversations] = useState(initialConversations);
  const setUnread = (id: string, unreadCount: number) =>
    setConversations((current) =>
      current.map((item) => (item.id === id ? { ...item, unreadCount } : item))
    );

  return (
    <ConversationList
      conversations={conversations}
      defaultValue="maya"
      onChange={(id) => setUnread(id, 0)}
      renderMenu={({ id, unreadCount }) =>
        unreadCount ? (
          <Menu.Item onClick={() => setUnread(id, 0)}>Mark as read</Menu.Item>
        ) : (
          <Menu.Item onClick={() => setUnread(id, 1)}>Mark as unread</Menu.Item>
        )
      }
    />
  );
}
`;

function MenuDemo() {
  const [conversations, setConversations] = useState(initialConversations);
  const setUnread = (id: string, unreadCount: number) =>
    setConversations((current) =>
      current.map((item) => (item.id === id ? { ...item, unreadCount } : item))
    );

  return (
    <ConversationList
      conversations={conversations}
      defaultValue="maya"
      onChange={(id) => setUnread(id, 0)}
      timeZone={DEMO_TIME_ZONE}
      renderMenu={({ id, unreadCount }) =>
        unreadCount ? (
          <Menu.Item onClick={() => setUnread(id, 0)}>Mark as read</Menu.Item>
        ) : (
          <Menu.Item onClick={() => setUnread(id, 1)}>Mark as unread</Menu.Item>
        )
      }
    />
  );
}

export const conversationListMenu: MantineDemo = {
  type: 'code',
  component: MenuDemo,
  code: menuCode,
  maxWidth: 360,
  centered: true,
};

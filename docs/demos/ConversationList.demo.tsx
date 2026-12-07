import { ActionIcon, Group, Menu, TextInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconEdit } from '@tabler/icons-react';
import { ConversationList } from 'mantine-chat';
import React, { useState } from 'react';
import { conversations as initialConversations, DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { ActionIcon, Group, Menu, TextInput } from '@mantine/core';
import { IconEdit } from '@tabler/icons-react';
import { ConversationList } from 'mantine-chat';
import { conversations as initialConversations } from './data';

function Demo() {
  const [conversations, setConversations] = useState(initialConversations);
  const [value, setValue] = useState<string | null>('maya');
  const [query, setQuery] = useState('');
  const shown = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  const start = () => {
    const id = \`new-\${conversations.length}\`;
    setConversations([{ id, title: 'New conversation' }, ...conversations]);
    setValue(id);
    setQuery('');
  };

  return (
    <ConversationList
      conversations={shown}
      value={value}
      onChange={setValue}
      searchSection={
        <Group gap="xs" wrap="nowrap">
          <TextInput
            flex={1}
            placeholder="Search"
            aria-label="Search conversations"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
          <ActionIcon variant="default" size="input-sm" aria-label="New conversation" onClick={start}>
            <IconEdit size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
}
`;

function Demo() {
  const [conversations, setConversations] = useState(initialConversations);
  const [value, setValue] = useState<string | null>('maya');
  const [query, setQuery] = useState('');
  const shown = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  const start = () => {
    const id = `new-${conversations.length}`;
    setConversations([{ id, title: 'New conversation' }, ...conversations]);
    setValue(id);
    setQuery('');
  };

  return (
    <ConversationList
      conversations={shown}
      value={value}
      onChange={setValue}
      timeZone={DEMO_TIME_ZONE}
      searchSection={
        <Group gap="xs" wrap="nowrap">
          <TextInput
            flex={1}
            placeholder="Search"
            aria-label="Search conversations"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
          <ActionIcon
            variant="default"
            size="input-sm"
            aria-label="New conversation"
            onClick={start}
          >
            <IconEdit size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
}

export const conversationList: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 360,
  centered: true,
};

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

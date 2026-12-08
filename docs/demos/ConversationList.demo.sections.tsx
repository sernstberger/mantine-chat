import { MantineDemo } from '@mantinex/demo';
import { ConversationList } from 'mantine-chat';
import React from 'react';
import { conversations, DEMO_TIME_ZONE } from './data';

const code = `
import { ConversationList } from 'mantine-chat';
import { conversations } from './data';

const pinned = ['maya', 'design'];

function Demo() {
  return (
    <ConversationList
      conversations={[
        { id: 'pinned', group: 'Pinned', items: conversations.filter((item) => pinned.includes(item.id)) },
        {
          id: 'direct',
          group: 'Direct messages',
          items: conversations.filter((item) => !pinned.includes(item.id)),
        },
      ]}
      defaultValue="maya"
    />
  );
}
`;

const pinned = ['maya', 'design'];

function Demo() {
  return (
    <ConversationList
      conversations={[
        {
          id: 'pinned',
          group: 'Pinned',
          items: conversations.filter((item) => pinned.includes(item.id)),
        },
        {
          id: 'direct',
          group: 'Direct messages',
          items: conversations.filter((item) => !pinned.includes(item.id)),
        },
      ]}
      defaultValue="maya"
      timeZone={DEMO_TIME_ZONE}
    />
  );
}

export const conversationListSections: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 360,
  centered: true,
};

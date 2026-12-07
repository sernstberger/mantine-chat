import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const me = { id: 'me', name: 'You' };
const omar = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'New mockups are in the folder' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:41:30Z',
    parts: [{ type: 'text', text: 'The dark one is my favorite' }],
    reactions: [{ emoji: '❤️', users: [me] }],
  },
  {
    id: '3',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:43:00Z',
    parts: [{ type: 'text', text: 'Mine too' }],
    reactions: [{ emoji: '👍', users: [omar] }],
  },
];

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message, index) => {
        const sameAuthor = (other?: ChatMessage) => other?.author?.id === message.author?.id;

        return (
          <Message
            key={message.id}
            message={message}
            own={message.author?.id === me.id}
            currentUserId={me.id}
            continued={sameAuthor(messages[index - 1])}
            lastInGroup={!sameAuthor(messages[index + 1])}
            avatarPosition="bottom"
            reactionsPosition="corner"
            withTime={false}
          />
        );
      })}
    </Stack>
  );
}
`;

const me = { id: 'me', name: 'You' };
const omar = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'New mockups are in the folder' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:41:30Z',
    parts: [{ type: 'text', text: 'The dark one is my favorite' }],
    reactions: [{ emoji: '❤️', users: [me] }],
  },
  {
    id: '3',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:43:00Z',
    parts: [{ type: 'text', text: 'Mine too' }],
    reactions: [{ emoji: '👍', users: [omar] }],
  },
];

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message, index) => {
        const sameAuthor = (other?: ChatMessage) => other?.author?.id === message.author?.id;

        return (
          <Message
            key={message.id}
            message={message}
            timeZone={DEMO_TIME_ZONE}
            own={message.author?.id === me.id}
            currentUserId={me.id}
            continued={sameAuthor(messages[index - 1])}
            lastInGroup={!sameAuthor(messages[index + 1])}
            avatarPosition="bottom"
            reactionsPosition="corner"
            withTime={false}
          />
        );
      })}
    </Stack>
  );
}

export const messageGroupBubbles: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

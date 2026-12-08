import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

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
  const chat = useMessageList({ messages, currentUserId: me.id });

  return (
    <Stack gap={4}>
      {messages.map((message, index) => {
        const sameAuthor = (other?: ChatMessage) => other?.author?.id === message.author?.id;
        const named = message.author?.id !== me.id;
        const continued = sameAuthor(messages[index - 1]);
        const lastInGroup = !sameAuthor(messages[index + 1]);

        return (
          <Message
            key={message.id}
            message={message}
            store={chat}
            continued={continued}
            lastInGroup={lastInGroup}
            avatarPosition="bottom"
            timeDisplay="never"
          >
            {named && !continued && <Message.Author />}
            {named && lastInGroup && <Message.Avatar />}
            <Message.Body>
              <Message.Parts />
              <Message.Reactions />
            </Message.Body>
          </Message>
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
  const chat = useMessageList({ messages, currentUserId: me.id });

  return (
    <Stack gap={4}>
      {messages.map((message, index) => {
        const sameAuthor = (other?: ChatMessage) => other?.author?.id === message.author?.id;
        const named = message.author?.id !== me.id;
        const continued = sameAuthor(messages[index - 1]);
        const lastInGroup = !sameAuthor(messages[index + 1]);

        return (
          <Message
            key={message.id}
            message={message}
            timeZone={DEMO_TIME_ZONE}
            store={chat}
            continued={continued}
            lastInGroup={lastInGroup}
            avatarPosition="bottom"
            timeDisplay="never"
          >
            {named && !continued && <Message.Author />}
            {named && lastInGroup && <Message.Avatar />}
            <Message.Body>
              <Message.Parts />
              <Message.Reactions />
            </Message.Body>
          </Message>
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

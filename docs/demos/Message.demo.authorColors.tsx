import { MantineDemo } from '@mantinex/demo';
import { Badge, Stack } from '@mantine/core';
import { ChatMessage, ChatUser, Message, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Badge, Stack } from '@mantine/core';
import { ChatMessage, ChatUser, Message, useMessageList } from 'mantine-chat';

const me = { id: 'me', name: 'You' };
// Each author's color is a fact about the user: the name and the bar of their quotes take it
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel', color: 'grape' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad', color: 'teal' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: lena,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The notes are ready for review.' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: '@You can you look at the breaking changes?' }],
    replyTo: { id: '1', author: lena, text: 'The notes are ready for review.' },
  },
];

function Demo() {
  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    isMentioned: ({ parts }) =>
      parts.some((part) => part.type === 'text' && part.text.includes('@You')),
  });

  return (
    <Stack>
      {messages.map((message) => (
        <Message key={message.id} message={message} variant="row" p="xs" store={chat}>
          <Message.Avatar />
          <Message.Author
            rightSection={
              message.author === lena && (
                <Badge size="xs" variant="default">
                  Admin
                </Badge>
              )
            }
          />
          <Message.Quote />
          <Message.Body />
          <Message.Meta />
        </Message>
      ))}
    </Stack>
  );
}
`;

const me = { id: 'me', name: 'You' };
// Each author's color is a fact about the user: the name and the bar of their quotes take it
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel', color: 'grape' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad', color: 'teal' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: lena,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The notes are ready for review.' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: '@You can you look at the breaking changes?' }],
    replyTo: { id: '1', author: lena, text: 'The notes are ready for review.' },
  },
];

function Demo() {
  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    isMentioned: ({ parts }) =>
      parts.some((part) => part.type === 'text' && part.text.includes('@You')),
  });

  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          timeZone={DEMO_TIME_ZONE}
          variant="row"
          p="xs"
          store={chat}
        >
          <Message.Avatar />
          <Message.Author
            rightSection={
              message.author === lena && (
                <Badge size="xs" variant="default">
                  Admin
                </Badge>
              )
            }
          />
          <Message.Quote />
          <Message.Body />
          <Message.Meta />
        </Message>
      ))}
    </Stack>
  );
}

export const messageAuthorColors: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

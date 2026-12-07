import { MantineDemo } from '@mantinex/demo';
import { Badge, Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Badge, Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const me = { id: 'me', name: 'You' };
const lena = { id: 'lena', name: 'Lena Vogel' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const COLORS: Record<string, string> = { lena: 'grape', omar: 'teal' };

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
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          variant="row"
          currentUserId={me.id}
          getAuthorColor={(author) => COLORS[author.id]}
          isMentioned={({ parts }) =>
            parts.some((part) => part.type === 'text' && part.text.includes('@You'))
          }
          p="xs"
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
`;

const me = { id: 'me', name: 'You' };
const lena = { id: 'lena', name: 'Lena Vogel' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const COLORS: Record<string, string> = { lena: 'grape', omar: 'teal' };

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
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          timeZone={DEMO_TIME_ZONE}
          variant="row"
          currentUserId={me.id}
          getAuthorColor={(author) => COLORS[author.id]}
          isMentioned={({ parts }) =>
            parts.some((part) => part.type === 'text' && part.text.includes('@You'))
          }
          p="xs"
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

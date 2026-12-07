import { MantineDemo } from '@mantinex/demo';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const lena = { id: 'lena', name: 'Lena Vogel' };
const omar = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: lena,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Who can take the release notes?' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'I can, after lunch.' }],
    replyTo: { id: '1', author: lena, text: 'Who can take the release notes?' },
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
          actionsPosition="floating"
          onReply={() => {}}
        >
          <Message.Quote />
          <Message.Avatar />
          <Message.Author />
          <Message.Time />
          <Message.Body />
          <Message.Actions />
        </Message>
      ))}
    </Stack>
  );
}
`;

const lena = { id: 'lena', name: 'Lena Vogel' };
const omar = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: lena,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Who can take the release notes?' }],
  },
  {
    id: '2',
    role: 'user',
    author: omar,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'I can, after lunch.' }],
    replyTo: { id: '1', author: lena, text: 'Who can take the release notes?' },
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
          actionsPosition="floating"
          onReply={() => {}}
        >
          <Message.Quote />
          <Message.Avatar />
          <Message.Author />
          <Message.Time />
          <Message.Body />
          <Message.Actions />
        </Message>
      ))}
    </Stack>
  );
}

export const messageQuoteTop: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

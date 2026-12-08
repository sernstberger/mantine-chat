import { Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, ChatUser, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, ChatUser, Message } from 'mantine-chat';

const lena: ChatUser = { id: 'lena', name: 'Lena Vogel', color: 'grape' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad', color: 'teal' };

const messages: ChatMessage[] = [
  { id: '1', author: lena, text: 'Is the stream starting on time?' },
  { id: '2', author: omar, text: 'Two minutes. Grab a coffee.' },
].map(({ id, author, text }) => ({
  id,
  role: 'user',
  author,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
}));

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message) => (
        <Message key={message.id} message={message} variant="row" own={false}>
          <Message.Time />
          <Message.Body>
            <Message.Author />
            <Message.Parts />
          </Message.Body>
        </Message>
      ))}
    </Stack>
  );
}
`;

const lena: ChatUser = { id: 'lena', name: 'Lena Vogel', color: 'grape' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad', color: 'teal' };

const messages: ChatMessage[] = [
  { id: '1', author: lena, text: 'Is the stream starting on time?' },
  { id: '2', author: omar, text: 'Two minutes. Grab a coffee.' },
].map(({ id, author, text }) => ({
  id,
  role: 'user',
  author,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
}));

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          variant="row"
          own={false}
          timeZone={DEMO_TIME_ZONE}
        >
          <Message.Time />
          <Message.Body>
            <Message.Author />
            <Message.Parts />
          </Message.Body>
        </Message>
      ))}
    </Stack>
  );
}

export const messageInlineAuthor: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

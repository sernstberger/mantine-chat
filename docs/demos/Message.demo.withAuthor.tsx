import { MantineDemo } from '@mantinex/demo';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    createdAt: '2026-11-13T09:40:00Z',
    parts: [{ type: 'text', text: 'How long do refunds take?' }],
  },
  {
    id: '2',
    role: 'assistant',
    author: { id: 'ai', name: 'Assistant' },
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Five to seven working days, to the card you paid with.' }],
  },
];

function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          variant={message.role === 'assistant' ? 'row' : 'bubble'}
          withAuthor={false}
          timeDisplay="never"
        />
      ))}
    </Stack>
  );
}
`;

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    createdAt: '2026-11-13T09:40:00Z',
    parts: [{ type: 'text', text: 'How long do refunds take?' }],
  },
  {
    id: '2',
    role: 'assistant',
    author: { id: 'ai', name: 'Assistant' },
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Five to seven working days, to the card you paid with.' }],
  },
];

function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          timeZone={DEMO_TIME_ZONE}
          key={message.id}
          message={message}
          variant={message.role === 'assistant' ? 'row' : 'bubble'}
          withAuthor={false}
          timeDisplay="never"
        />
      ))}
    </Stack>
  );
}

export const messageWithAuthor: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

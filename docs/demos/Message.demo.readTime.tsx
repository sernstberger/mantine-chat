import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    createdAt: '2026-11-13T09:41:00Z',
    status: 'read',
    readAt: '2026-11-13T09:42:00Z',
    parts: [{ type: 'text', text: 'Are we still on for 10?' }],
  },
  {
    id: '2',
    role: 'user',
    createdAt: '2026-11-13T09:43:00Z',
    status: 'read',
    readAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'I can bring the samples' }],
  },
];

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          timeDisplay="never"
          withStatus={index === messages.length - 1}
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
    createdAt: '2026-11-13T09:41:00Z',
    status: 'read',
    readAt: '2026-11-13T09:42:00Z',
    parts: [{ type: 'text', text: 'Are we still on for 10?' }],
  },
  {
    id: '2',
    role: 'user',
    createdAt: '2026-11-13T09:43:00Z',
    status: 'read',
    readAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'I can bring the samples' }],
  },
];

function Demo() {
  return (
    <Stack gap={4}>
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          timeZone={DEMO_TIME_ZONE}
          timeDisplay="never"
          withStatus={index === messages.length - 1}
        />
      ))}
    </Stack>
  );
}

export const messageReadTime: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

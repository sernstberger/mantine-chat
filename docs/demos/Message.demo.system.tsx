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
    author: { id: 'me', name: 'You' },
    createdAt: '2026-11-13T09:40:00Z',
    parts: [{ type: 'text', text: 'Can I talk to a person?' }],
  },
  {
    id: '2',
    role: 'system',
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Sam joined the conversation' }],
  },
  {
    id: '3',
    role: 'user',
    author: { id: 'sam', name: 'Sam Rivera' },
    createdAt: '2026-11-13T09:41:30Z',
    parts: [{ type: 'text', text: 'Hi, Sam here. How can I help?' }],
  },
];

function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === 'me'}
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
    author: { id: 'me', name: 'You' },
    createdAt: '2026-11-13T09:40:00Z',
    parts: [{ type: 'text', text: 'Can I talk to a person?' }],
  },
  {
    id: '2',
    role: 'system',
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Sam joined the conversation' }],
  },
  {
    id: '3',
    role: 'user',
    author: { id: 'sam', name: 'Sam Rivera' },
    createdAt: '2026-11-13T09:41:30Z',
    parts: [{ type: 'text', text: 'Hi, Sam here. How can I help?' }],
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
          own={message.author?.id === 'me'}
          timeDisplay="never"
        />
      ))}
    </Stack>
  );
}

export const messageSystem: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

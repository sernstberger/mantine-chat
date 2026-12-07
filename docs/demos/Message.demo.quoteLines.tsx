import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const me = { id: 'me', name: 'You' };
const maya = { id: 'maya', name: 'Maya Chen' };

const messages: ChatMessage[] = [
  {
    id: '2',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'Both work for me' }],
    replyTo: {
      id: '1',
      author: me,
      text: 'Two options for the offsite:\\nGolden on the 3rd\\nBoulder on the 10th\\nTell me which one you prefer',
    },
  },
  {
    id: '3',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:45:00Z',
    parts: [{ type: 'text', text: 'Golden it is' }],
    replyTo: { id: '2', author: maya, text: 'Both work for me' },
  },
];

function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === me.id}
          currentUserId={me.id}
        >
          <Message.Quote lineClamp={3} />
          <Message.Body />
          <Message.Meta />
        </Message>
      ))}
    </Stack>
  );
}
`;

const me = { id: 'me', name: 'You' };
const maya = { id: 'maya', name: 'Maya Chen' };

const messages: ChatMessage[] = [
  {
    id: '2',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'Both work for me' }],
    replyTo: {
      id: '1',
      author: me,
      text: 'Two options for the offsite:\nGolden on the 3rd\nBoulder on the 10th\nTell me which one you prefer',
    },
  },
  {
    id: '3',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:45:00Z',
    parts: [{ type: 'text', text: 'Golden it is' }],
    replyTo: { id: '2', author: maya, text: 'Both work for me' },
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
          own={message.author?.id === me.id}
          currentUserId={me.id}
        >
          <Message.Quote lineClamp={3} />
          <Message.Body />
          <Message.Meta />
        </Message>
      ))}
    </Stack>
  );
}

export const messageQuoteLines: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

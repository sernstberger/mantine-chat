import { MantineDemo } from '@mantinex/demo';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';
import classes from './Message.demo.tails.module.css';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import classes from './Demo.module.css';

const texts = ['Are you coming tonight?', 'We start at eight.', 'Yes!', 'Save me a seat.'];
const messages: ChatMessage[] = texts.map((text, index) => ({
  id: String(index),
  role: 'user',
  author: index < 2 ? { id: 'sam', name: 'Sam Ortiz' } : { id: 'me', name: 'You' },
  createdAt: '2026-11-13T18:02:00Z',
  parts: [{ type: 'text', text }],
}));

function Demo() {
  return (
    <Stack gap={2}>
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === 'me'}
          withAuthor={false}
          timeDisplay="never"
          // In a MessageList, renderMessage gets previous and next to work these out
          continued={messages[index - 1]?.author?.id === message.author?.id}
          lastInGroup={messages[index + 1]?.author?.id !== message.author?.id}
          classNames={{ root: classes.root, body: classes.body }}
        />
      ))}
    </Stack>
  );
}
`;

const cssCode = `
.root {
  padding-inline: 0;
}

/* The last bubble of a run has a tail: a square corner on its own side */
.root[data-last-in-group] .body {
  border-end-start-radius: 0;
}

.root[data-last-in-group][data-own] .body {
  border-end-start-radius: var(--message-radius, var(--mantine-radius-lg));
  border-end-end-radius: 0;
}
`;

const texts = ['Are you coming tonight?', 'We start at eight.', 'Yes!', 'Save me a seat.'];
const messages: ChatMessage[] = texts.map((text, index) => ({
  id: String(index),
  role: 'user',
  author: index < 2 ? { id: 'sam', name: 'Sam Ortiz' } : { id: 'me', name: 'You' },
  createdAt: '2026-11-13T18:02:00Z',
  parts: [{ type: 'text', text }],
}));

function Demo() {
  return (
    <Stack gap={2}>
      {messages.map((message, index) => (
        <Message
          timeZone={DEMO_TIME_ZONE}
          key={message.id}
          message={message}
          own={message.author?.id === 'me'}
          withAuthor={false}
          timeDisplay="never"
          // In a MessageList, renderMessage gets previous and next to work these out
          continued={messages[index - 1]?.author?.id === message.author?.id}
          lastInGroup={messages[index + 1]?.author?.id !== message.author?.id}
          classNames={{ root: classes.root, body: classes.body }}
        />
      ))}
    </Stack>
  );
}

export const messageTails: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
};

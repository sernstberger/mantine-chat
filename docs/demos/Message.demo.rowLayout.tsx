import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const maya = { id: 'maya', name: 'Maya Chen' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The release notes are ready for review.' }],
  },
  {
    id: '2',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:42:00Z',
    edited: true,
    parts: [{ type: 'text', text: 'I moved the breaking changes to the top.' }],
  },
  {
    id: '3',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'Hover a row: its time shows in the gutter.' }],
  },
];

function Demo() {
  const chat = useMessageList({
    messages,
    onReply: () => {},
  });

  return (
    <Stack gap={0}>
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          variant="row"
          continued={index > 0}
          labels={{ edited: '(edited)' }}
          py={4}
          store={chat}
        >
          {index === 0 && <Message.Avatar />}
          {index === 0 && <Message.Author />}
          <Message.Time />
          <Message.Body>
            <Message.Parts />
            <Message.Edited />
          </Message.Body>
          <Message.Actions position="floating" />
        </Message>
      ))}
    </Stack>
  );
}
`;

const maya = { id: 'maya', name: 'Maya Chen' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The release notes are ready for review.' }],
  },
  {
    id: '2',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:42:00Z',
    edited: true,
    parts: [{ type: 'text', text: 'I moved the breaking changes to the top.' }],
  },
  {
    id: '3',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:44:00Z',
    parts: [{ type: 'text', text: 'Hover a row: its time shows in the gutter.' }],
  },
];

function Demo() {
  const chat = useMessageList({
    messages,
    onReply: () => {},
  });

  return (
    <Stack gap={0}>
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          timeZone={DEMO_TIME_ZONE}
          variant="row"
          continued={index > 0}
          labels={{ edited: '(edited)' }}
          py={4}
          store={chat}
        >
          {index === 0 && <Message.Avatar />}
          {index === 0 && <Message.Author />}
          <Message.Time />
          <Message.Body>
            <Message.Parts />
            <Message.Edited />
          </Message.Body>
          <Message.Actions position="floating" />
        </Message>
      ))}
    </Stack>
  );
}

export const messageRowLayout: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

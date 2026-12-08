import { MantineDemo } from '@mantinex/demo';
import { Stack } from '@mantine/core';
import { ChatMessage, ChatMessageStatus, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, ChatMessageStatus, Message } from 'mantine-chat';

const sent = (id: string, text: string, status: ChatMessageStatus): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  status,
  parts: [{ type: 'text', text }],
});
const messages = [
  sent('1', 'On my way', 'read'),
  sent('2', 'Ten minutes', 'delivered'),
  sent('3', 'Save me a seat', 'sent'),
  sent('4', 'Almost there', 'sending'),
];

function Demo() {
  return (
    <Stack gap="xs">
      {messages.map((message) => (
        <Message key={message.id} message={message}>
          <Message.Body>
            <Message.Parts />
            <Message.Meta>
              <Message.Time />
              <Message.Edited />
              <Message.Status withIcons />
            </Message.Meta>
          </Message.Body>
          <Message.Actions />
        </Message>
      ))}
    </Stack>
  );
}
`;

const sent = (id: string, text: string, status: ChatMessageStatus): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  status,
  parts: [{ type: 'text', text }],
});
const messages = [
  sent('1', 'On my way', 'read'),
  sent('2', 'Ten minutes', 'delivered'),
  sent('3', 'Save me a seat', 'sent'),
  sent('4', 'Almost there', 'sending'),
];

function Demo() {
  return (
    <Stack gap="xs">
      {messages.map((message) => (
        <Message timeZone={DEMO_TIME_ZONE} key={message.id} message={message}>
          <Message.Body>
            <Message.Parts />
            <Message.Meta>
              <Message.Time />
              <Message.Edited />
              <Message.Status withIcons />
            </Message.Meta>
          </Message.Body>
          <Message.Actions />
        </Message>
      ))}
    </Stack>
  );
}

export const messageInsideBubble: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

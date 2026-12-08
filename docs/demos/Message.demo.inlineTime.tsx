import { MantineDemo } from '@mantinex/demo';
import { rem, Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';
import { mockupImages } from './media';

const photo = mockupImages[1].url;

const code = `
import { rem, Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import { photo } from './data';

const me = { id: 'me', name: 'You' };
const maya = { id: 'maya', name: 'Maya Chen' };

const messages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The time sits at the end of the last line of the text.' }],
    reactions: [{ emoji: '👍', users: [me] }],
  },
  {
    id: '2',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:42:00Z',
    status: 'read',
    parts: [{ type: 'text', text: 'The second one, with the lighter header.' }],
    replyTo: { id: '1', author: maya, text: 'Photo', image: photo },
  },
  { id: '3', role: 'user', author: me, createdAt: '2026-11-13T09:43:00Z', status: 'delivered', parts: [{ type: 'text', text: '🎉' }] },
  { id: '4', role: 'user', author: maya, createdAt: '2026-11-13T09:44:00Z', deleted: true, parts: [] },
];

// The reactions hang over the lower edge of the bubble, inside its corners
const edge = {
  position: 'relative',
  zIndex: 1,
  marginTop: rem(-8),
  paddingInline: 'var(--mantine-spacing-xs)',
} as const;

function Demo() {
  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    onQuoteClick: () => {},
  });

  return (
    <Stack gap="xs" maw={360}>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          keepBubble
          styles={{ reactions: edge }}
          store={chat}
        >
          <Message.Body>
            <Message.Quote />
            <Message.Parts />
            <Message.Meta>
              <Message.Time />
              <Message.Edited />
              <Message.Status withIcons />
            </Message.Meta>
          </Message.Body>
          <Message.Reactions />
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
    id: '1',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'The time sits at the end of the last line of the text.' }],
    reactions: [{ emoji: '👍', users: [me] }],
  },
  {
    id: '2',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:42:00Z',
    status: 'read',
    parts: [{ type: 'text', text: 'The second one, with the lighter header.' }],
    replyTo: { id: '1', author: maya, text: 'Photo', image: photo },
  },
  {
    id: '3',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:43:00Z',
    status: 'delivered',
    parts: [{ type: 'text', text: '🎉' }],
  },
  {
    id: '4',
    role: 'user',
    author: maya,
    createdAt: '2026-11-13T09:44:00Z',
    deleted: true,
    parts: [],
  },
];

// The reactions hang over the lower edge of the bubble, inside its corners
const edge = {
  position: 'relative',
  zIndex: 1,
  marginTop: rem(-8),
  paddingInline: 'var(--mantine-spacing-xs)',
} as const;

function Demo() {
  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    onQuoteClick: () => {},
  });

  return (
    <Stack gap="xs" maw={360}>
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          timeZone={DEMO_TIME_ZONE}
          keepBubble
          styles={{ reactions: edge }}
          store={chat}
        >
          <Message.Body>
            <Message.Quote />
            <Message.Parts />
            <Message.Meta>
              <Message.Time />
              <Message.Edited />
              <Message.Status withIcons />
            </Message.Meta>
          </Message.Body>
          <Message.Reactions />
        </Message>
      ))}
    </Stack>
  );
}

export const messageInlineTime: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

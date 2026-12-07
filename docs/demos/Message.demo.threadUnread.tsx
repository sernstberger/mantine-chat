import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { ChatMessage, Message } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:02:00Z',
  parts: [{ type: 'text', text: 'Quick poll: does the new header feel too dark to anyone?' }],
  thread: { count: 12, lastReplyAt: '2026-11-12T14:19:00Z', unread: 2 },
};

function Demo() {
  return <Message message={message} own={false} onOpenThread={() => {}} />;
}
`;

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:02:00Z',
  parts: [{ type: 'text', text: 'Quick poll: does the new header feel too dark to anyone?' }],
  thread: { count: 12, lastReplyAt: '2026-11-12T14:19:00Z', unread: 2 },
};

function Demo() {
  return (
    <Message timeZone={DEMO_TIME_ZONE} message={message} own={false} onOpenThread={() => {}} />
  );
}

export const messageThreadUnread: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

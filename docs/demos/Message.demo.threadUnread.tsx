import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:02:00Z',
  parts: [{ type: 'text', text: 'Quick poll: does the new header feel too dark to anyone?' }],
  thread: { count: 12, lastReplyAt: '2026-11-12T14:19:00Z', unread: 2 },
};

function Demo() {
  const chat = useMessageList({ messages: [message], onThreadOpen: () => {} });

  return <Message message={message} own={false} store={chat} />;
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
  const chat = useMessageList({ messages: [message], onThreadOpen: () => {} });

  return <Message timeZone={DEMO_TIME_ZONE} message={message} own={false} store={chat} />;
}

export const messageThreadUnread: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

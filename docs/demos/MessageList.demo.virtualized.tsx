import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, ChatUser, MessageList, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { ChatMessage, ChatUser, MessageList, useMessageList } from 'mantine-chat';

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const line = 'Longer messages wrap onto more lines, so the rows differ in height.';

const messages: ChatMessage[] = Array.from({ length: 5000 }, (_, index) => ({
  id: String(index + 1),
  role: 'user',
  author: index % 3 === 2 ? omar : maya,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (5000 - index) * 30 * 60_000),
  parts: [{ type: 'text', text: \`Message \${index + 1}. \${line.repeat(index % 4)}\` }],
}));

function Demo() {
  const chat = useMessageList({ messages, currentUserId: 'omar' });
  return <MessageList h={400} store={chat} virtualize />;
}
`;

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const line = 'Longer messages wrap onto more lines, so the rows differ in height.';

const messages: ChatMessage[] = Array.from({ length: 5000 }, (_, index) => ({
  id: String(index + 1),
  role: 'user',
  author: index % 3 === 2 ? omar : maya,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (5000 - index) * 30 * 60_000),
  parts: [{ type: 'text', text: `Message ${index + 1}. ${line.repeat(index % 4)}` }],
}));

function Demo() {
  const chat = useMessageList({ messages, currentUserId: 'omar' });
  return <MessageList h={400} store={chat} timeZone={DEMO_TIME_ZONE} virtualize />;
}

export const messageListVirtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

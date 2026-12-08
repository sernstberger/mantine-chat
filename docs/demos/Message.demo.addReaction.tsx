import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, ChatUser, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { ChatMessage, ChatUser, Message, useMessageList } from 'mantine-chat';

const me: ChatUser = { id: 'me', name: 'You' };
const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'The launch went out on time.' }],
  reactions: [{ emoji: '🎉', users: [{ id: 'omar', name: 'Omar Haddad' }] }],
};

function Demo() {
  const [message, setMessage] = useState(initial);
  const chat = useMessageList({
    messages: [message],
    currentUserId: me.id,
    onReact: (_, emoji) =>
      setMessage({ ...message, reactions: [...message.reactions!, { emoji, users: [me] }] }),
  });

  return (
    <Message message={message} store={chat}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body />
      <Message.Actions />
      <Message.Reactions withAddButton />
      <Message.Meta />
    </Message>
  );
}
`;

const me: ChatUser = { id: 'me', name: 'You' };
const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'The launch went out on time.' }],
  reactions: [{ emoji: '🎉', users: [{ id: 'omar', name: 'Omar Haddad' }] }],
};

function Demo() {
  const [message, setMessage] = useState(initial);
  const chat = useMessageList({
    messages: [message],
    currentUserId: me.id,
    onReact: (_, emoji) =>
      setMessage({ ...message, reactions: [...message.reactions!, { emoji, users: [me] }] }),
  });

  return (
    <Message message={message} store={chat} timeZone={DEMO_TIME_ZONE}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body />
      <Message.Actions />
      <Message.Reactions withAddButton />
      <Message.Meta />
    </Message>
  );
}

export const messageAddReaction: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

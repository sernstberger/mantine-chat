import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, MessageList, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE, editText, me, threads, toggleReaction } from './data';

const code = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { ChatMessage, MessageList, useMessageList } from 'mantine-chat';
import { me, messages as initial } from './data';

function Demo() {
  const [messages, setMessages] = useState(initial);
  const [last, setLast] = useState('Hover a message, or tab into the list.');

  const update = (id: string, change: Partial<ChatMessage>) =>
    setMessages((current) =>
      current.map((message) => (message.id === id ? { ...message, ...change } : message))
    );

  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    onReply: (message) => setLast(\`Reply to \${message.author?.name}\`),
    onReact: (message, emoji) => update(message.id, { reactions: [{ emoji, users: [me] }] }),
    onEdit: (message, text) =>
      update(message.id, { parts: [{ type: 'text', text }], edited: true }),
    onDelete: (message) => update(message.id, { deleted: true }),
  });

  return (
    <Stack>
      <MessageList h={360} store={chat} />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}
`;

function Demo() {
  const [messages, setMessages] = useState(threads.maya);
  const [last, setLast] = useState('Hover a message, or tab into the list.');

  const update = (id: string, change: (message: ChatMessage) => Partial<ChatMessage>) =>
    setMessages((current) =>
      current.map((message) => (message.id === id ? { ...message, ...change(message) } : message))
    );

  const chat = useMessageList({
    messages,
    currentUserId: me.id,
    onReply: (message) => setLast(`Reply to ${message.author?.name}`),
    onReact: (message, emoji) =>
      update(message.id, ({ reactions }) => ({ reactions: toggleReaction(reactions, emoji, me) })),
    onEdit: (message, text) => update(message.id, (current) => editText(current, text)),
    onDelete: (message) => update(message.id, () => ({ deleted: true })),
  });

  return (
    <Stack>
      <MessageList h={360} store={chat} timeZone={DEMO_TIME_ZONE} />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}

export const messageListActions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

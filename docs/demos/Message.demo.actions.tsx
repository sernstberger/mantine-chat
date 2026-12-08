import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE, editText, threads } from './data';

const [, own] = threads.maya;

const actionsCode = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  parts: [{ type: 'text', text: 'Reading it now. The timeline looks tight but doable.' }],
};

function Demo() {
  const [message, setMessage] = useState(initial);
  const [last, setLast] = useState('Hover the message, or tab into it.');
  const chat = useMessageList({
    messages: [message],
    currentUserId: 'me',
    onReply: () => setLast('Reply pressed'),
    onEdit: (_, text) => {
      setMessage({ ...message, parts: [{ type: 'text', text }], edited: true });
      setLast('Edited');
    },
    onDelete: () => {
      setMessage({ ...message, deleted: true });
      setLast('Deleted');
    },
  });

  return (
    <Stack>
      <Message message={message} store={chat} />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}
`;

function ActionsDemo() {
  const [message, setMessage] = useState<ChatMessage>(own);
  const [last, setLast] = useState('Hover the message, or tab into it.');
  const chat = useMessageList({
    messages: [message],
    currentUserId: message.author?.id,
    onReply: () => setLast('Reply pressed'),
    onEdit: (_, text) => {
      setMessage({ ...message, ...editText(message, text) });
      setLast('Edited');
    },
    onDelete: () => {
      setMessage({ ...message, deleted: true });
      setLast('Deleted');
    },
  });

  return (
    <Stack pt="md">
      <Message message={message} store={chat} timeZone={DEMO_TIME_ZONE} />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}

export const messageActions: MantineDemo = {
  type: 'code',
  component: ActionsDemo,
  code: actionsCode,
};

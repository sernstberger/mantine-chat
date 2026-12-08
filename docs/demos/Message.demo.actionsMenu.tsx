import { MantineDemo } from '@mantinex/demo';
import { Button, Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Stack } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'Press and hold me, or right-click.' }],
};

function Demo() {
  const [opened, setOpened] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const chat = useMessageList({
    messages: [message],
    onReply: () => {},
    onReact: () => {},
    onDelete: () => setDeleted(true),
    canDelete: () => true,
  });

  return (
    <Stack align="flex-start">
      <Message message={{ ...message, deleted }} store={chat}>
        <Message.Avatar />
        <Message.Author />
        <Message.Body />
        <Message.Actions display="menu" opened={opened} onOpenedChange={setOpened} />
        <Message.Meta />
      </Message>
      <Button variant="default" size="xs" onClick={() => setOpened(true)}>
        Open the actions from code
      </Button>
    </Stack>
  );
}
`;

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'Press and hold me, or right-click.' }],
};

function Demo() {
  const [opened, setOpened] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const chat = useMessageList({
    messages: [message],
    onReply: () => {},
    onReact: () => {},
    onDelete: () => setDeleted(true),
    canDelete: () => true,
  });

  return (
    <Stack align="flex-start">
      <Message message={{ ...message, deleted }} store={chat} timeZone={DEMO_TIME_ZONE}>
        <Message.Avatar />
        <Message.Author />
        <Message.Body />
        <Message.Actions display="menu" opened={opened} onOpenedChange={setOpened} />
        <Message.Meta />
      </Message>
      <Button variant="default" size="xs" onClick={() => setOpened(true)}>
        Open the actions from code
      </Button>
    </Stack>
  );
}

export const messageActionsMenu: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

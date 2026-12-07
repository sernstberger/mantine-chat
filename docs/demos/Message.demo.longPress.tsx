import { MantineDemo } from '@mantinex/demo';
import { Button, Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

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

  return (
    <Stack align="flex-start">
      <Message
        message={{ ...message, deleted }}
        own={false}
        actionsDisplay="menu"
        actionsOpened={opened}
        onActionsOpenedChange={setOpened}
        onReply={() => {}}
        onReact={() => {}}
        onDelete={() => setDeleted(true)}
        canDelete={() => true}
      />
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

  return (
    <Stack align="flex-start">
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={{ ...message, deleted }}
        own={false}
        actionsDisplay="menu"
        actionsOpened={opened}
        onActionsOpenedChange={setOpened}
        onReply={() => {}}
        onReact={() => {}}
        onDelete={() => setDeleted(true)}
        canDelete={() => true}
      />
      <Button variant="default" size="xs" onClick={() => setOpened(true)}>
        Open the actions from code
      </Button>
    </Stack>
  );
}

export const messageLongPress: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

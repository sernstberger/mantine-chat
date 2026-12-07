import { MantineDemo } from '@mantinex/demo';
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Stack } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const message = (id: string, text: string): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

function Demo() {
  return (
    <Stack>
      <Message message={message('1', 'Hover me: my time shows in its place.')} timeDisplay="hover" />
      <Message message={message('2', 'Press me: my time opens under me.')} timeDisplay="click" />
    </Stack>
  );
}
`;

const message = (id: string, text: string): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

function Demo() {
  return (
    <Stack>
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={message('1', 'Hover me: my time shows in its place.')}
        timeDisplay="hover"
      />
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={message('2', 'Press me: my time opens under me.')}
        timeDisplay="click"
      />
    </Stack>
  );
}

export const messageTimeDisplay: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

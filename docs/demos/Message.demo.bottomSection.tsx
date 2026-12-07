import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';
import { Button, Group } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Group } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const question: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'bot', name: 'Help bot' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'What do you need help with?' }],
};

const options = ['An order', 'Billing', 'Something else'];

function Demo() {
  const [picked, setPicked] = useState<string>();

  return (
    <Message
      message={question}
      withCopyButton={false}
      bottomSection={
        <Group gap="xs" justify="flex-end" role="group" aria-label="Suggested replies">
          {options.map((option) => (
            <Button
              key={option}
              size="xs"
              radius="xl"
              variant={option === picked ? 'filled' : 'default'}
              aria-pressed={option === picked}
              onClick={() => setPicked(option)}
            >
              {option}
            </Button>
          ))}
        </Group>
      }
    />
  );
}
`;

const question: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'bot', name: 'Help bot' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'What do you need help with?' }],
};

const options = ['An order', 'Billing', 'Something else'];

function Demo() {
  const [picked, setPicked] = useState<string>();

  return (
    <Message
      message={question}
      timeZone={DEMO_TIME_ZONE}
      withCopyButton={false}
      bottomSection={
        <Group gap="xs" justify="flex-end" role="group" aria-label="Suggested replies">
          {options.map((option) => (
            <Button
              key={option}
              size="xs"
              radius="xl"
              variant={option === picked ? 'filled' : 'default'}
              aria-pressed={option === picked}
              onClick={() => setPicked(option)}
            >
              {option}
            </Button>
          ))}
        </Group>
      }
    />
  );
}

export const messageBottomSection: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

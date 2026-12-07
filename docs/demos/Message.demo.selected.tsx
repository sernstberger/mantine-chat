import { MantineDemo } from '@mantinex/demo';
import { Checkbox, Group, Stack, Text } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Checkbox, Group, Stack, Text } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const messages: ChatMessage[] = ['Can you send the invoice again?', 'And the one from May?'].map(
  (text, index) => ({
    id: String(index),
    role: 'user',
    author: { id: 'priya', name: 'Priya Nair' },
    createdAt: '2026-11-10T11:30:00Z',
    parts: [{ type: 'text', text }],
  })
);

function Demo() {
  const [selected, setSelected] = useState<string[]>(['0']);
  const toggle = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <Stack gap="xs">
      {messages.map((message, index) => (
        <Group key={message.id} wrap="nowrap" align="flex-start">
          <Checkbox
            mt="xs"
            aria-label={\`Select message \${index + 1}\`}
            checked={selected.includes(message.id)}
            onChange={() => toggle(message.id)}
          />
          <Message
            message={message}
            own={false}
            variant="row"
            flex={1}
            p="xs"
            continued={index > 0}
            selected={selected.includes(message.id)}
          />
        </Group>
      ))}
      <Text size="sm">{selected.length} selected</Text>
    </Stack>
  );
}
`;

const messages: ChatMessage[] = ['Can you send the invoice again?', 'And the one from May?'].map(
  (text, index) => ({
    id: String(index),
    role: 'user',
    author: { id: 'priya', name: 'Priya Nair' },
    createdAt: '2026-11-10T11:30:00Z',
    parts: [{ type: 'text', text }],
  })
);

function Demo() {
  const [selected, setSelected] = useState<string[]>(['0']);
  const toggle = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <Stack gap="xs">
      {messages.map((message, index) => (
        <Group key={message.id} wrap="nowrap" align="flex-start">
          <Checkbox
            mt="xs"
            aria-label={`Select message ${index + 1}`}
            checked={selected.includes(message.id)}
            onChange={() => toggle(message.id)}
          />
          <Message
            timeZone={DEMO_TIME_ZONE}
            message={message}
            own={false}
            variant="row"
            flex={1}
            p="xs"
            continued={index > 0}
            selected={selected.includes(message.id)}
          />
        </Group>
      ))}
      <Text size="sm">{selected.length} selected</Text>
    </Stack>
  );
}

export const messageSelected: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

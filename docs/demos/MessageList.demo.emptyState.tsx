import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Composer, MessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { ChatMessage, Composer, MessageList } from 'mantine-chat';

const suggestions = ['Plan a launch', 'Summarize my notes', 'Draft an email'];

function Demo() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const send = (text: string) =>
    setMessages((current) => [
      ...current,
      {
        id: String(current.length),
        role: 'user',
        createdAt: new Date(),
        parts: [{ type: 'text', text }],
      },
    ]);

  return (
    <Stack>
      <MessageList
        h={280}
        messages={messages}
        emptySection={
          <>
            <Title order={3} size="h4">How can I help?</Title>
            <Text size="sm">Ask a question, or start with one of these.</Text>
            <Group justify="center" gap="xs">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="default"
                  size="xs"
                  radius="xl"
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </Group>
          </>
        }
      />
      <Composer onSend={({ text }) => send(text)} />
      <Button variant="default" disabled={messages.length === 0} onClick={() => setMessages([])}>
        New chat
      </Button>
    </Stack>
  );
}
`;

const suggestions = ['Plan a launch', 'Summarize my notes', 'Draft an email'];

function Demo() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const send = (text: string) =>
    setMessages((current) => [
      ...current,
      {
        id: String(current.length),
        role: 'user',
        createdAt: new Date(Date.UTC(2026, 10, 13, 9, current.length)),
        parts: [{ type: 'text', text }],
      },
    ]);

  return (
    <Stack>
      <MessageList
        h={280}
        messages={messages}
        timeZone={DEMO_TIME_ZONE}
        emptySection={
          <>
            <Title order={3} size="h4">
              How can I help?
            </Title>
            <Text size="sm">Ask a question, or start with one of these.</Text>
            <Group justify="center" gap="xs">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="default"
                  size="xs"
                  radius="xl"
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </Group>
          </>
        }
      />
      <Composer onSend={({ text }) => send(text)} />
      <Button variant="default" disabled={messages.length === 0} onClick={() => setMessages([])}>
        New chat
      </Button>
    </Stack>
  );
}

export const messageListEmptySection: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

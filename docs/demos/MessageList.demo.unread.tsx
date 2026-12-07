import { Button, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const page = (before: number): ChatMessage[] =>
  Array.from({ length: 15 }, (_, index) => {
    const number = before - 15 + index;
    return {
      id: String(number),
      role: number % 3 === 0 ? 'user' : 'assistant',
      createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (200 - number) * 20 * 60_000),
      parts: [{ type: 'text', text: `Message ${number}` }],
    };
  });

const renderMessage = (message: ChatMessage) => (
  <Message message={message} timeZone={DEMO_TIME_ZONE} />
);

const unreadCode = `
import { useState } from 'react';
import { Button, Stack, Switch } from '@mantine/core';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import { initialMessages } from './data';

const renderMessage = (message: ChatMessage) => <Message message={message} />;

function Demo() {
  const [messages, setMessages] = useState(initialMessages);

  const receive = () =>
    setMessages((current) => [
      ...current,
      {
        id: String(current.length + 1),
        role: 'assistant',
        createdAt: new Date(),
        parts: [{ type: 'text', text: \`Message \${current.length + 1}\` }],
      },
    ]);

  return (
    <Stack>
      <MessageList h={320} messages={messages} renderMessage={renderMessage} unreadFrom="13" />
      <Button variant="default" onClick={receive}>
        Receive a message
      </Button>
    </Stack>
  );
}
`;

function UnreadDemo() {
  const [messages, setMessages] = useState(() => page(16));

  const receive = () =>
    setMessages((current) => [
      ...current,
      {
        id: String(current.length + 1),
        role: 'assistant',
        createdAt: new Date(Date.UTC(2026, 10, 13, 9, current.length)),
        parts: [{ type: 'text', text: `Message ${current.length + 1}` }],
      },
    ]);

  return (
    <Stack>
      <MessageList
        h={320}
        messages={messages}
        renderMessage={renderMessage}
        timeZone={DEMO_TIME_ZONE}
        unreadFrom="13"
      />
      <Button variant="default" onClick={receive}>
        Receive a message
      </Button>
    </Stack>
  );
}

export const messageListUnread: MantineDemo = {
  type: 'code',
  component: UnreadDemo,
  code: unreadCode,
};

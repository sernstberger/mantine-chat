import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { ChatMessage, Message, MessageList } from 'mantine-chat';

const page = (before: number): ChatMessage[] =>
  Array.from({ length: 15 }, (_, index) => {
    const number = before - 15 + index;
    return {
      id: String(number),
      role: number % 3 === 0 ? 'user' : 'assistant',
      createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (200 - number) * 20 * 60_000),
      parts: [{ type: 'text', text: \`Message \${number}\` }],
    };
  });

// Defined outside the component, so only the messages that change render again
const renderMessage = (message: ChatMessage) => <Message message={message} />;

function Demo() {
  const [messages, setMessages] = useState(() => page(200));
  const [loading, setLoading] = useState(false);

  const loadOlder = () => {
    setLoading(true);
    setTimeout(() => {
      setMessages((current) => [...page(Number(current[0].id)), ...current]);
      setLoading(false);
    }, 800);
  };

  return (
    <MessageList
      h={360}
      messages={messages}
      renderMessage={renderMessage}
      hasOlder={Number(messages[0].id) > 15}
      loadingOlder={loading}
      onLoadOlder={loadOlder}
    />
  );
}
`;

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

function Demo() {
  const [messages, setMessages] = useState(() => page(200));
  const [loading, setLoading] = useState(false);

  const loadOlder = () => {
    setLoading(true);
    setTimeout(() => {
      setMessages((current) => [...page(Number(current[0].id)), ...current]);
      setLoading(false);
    }, 800);
  };

  return (
    <MessageList
      h={360}
      messages={messages}
      renderMessage={renderMessage}
      timeZone={DEMO_TIME_ZONE}
      hasOlder={Number(messages[0].id) > 15}
      loadingOlder={loading}
      onLoadOlder={loadOlder}
    />
  );
}

export const messageList: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

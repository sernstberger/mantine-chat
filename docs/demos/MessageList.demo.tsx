import { Button, Stack, Switch } from '@mantine/core';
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

const typingCode = `
import { useState } from 'react';
import { Stack, Switch } from '@mantine/core';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import { messages } from './data';

const maya = { id: 'maya', name: 'Maya Chen' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const renderMessage = (message: ChatMessage) => <Message message={message} />;

function Demo() {
  const [mayaTyping, setMayaTyping] = useState(true);
  const [omarTyping, setOmarTyping] = useState(false);
  const typing = [...(mayaTyping ? [maya] : []), ...(omarTyping ? [omar] : [])];

  return (
    <Stack>
      <MessageList h={240} messages={messages} renderMessage={renderMessage} typing={typing} />
      <Switch label="Maya is typing" checked={mayaTyping} onChange={(event) => setMayaTyping(event.currentTarget.checked)} />
      <Switch label="Omar is typing" checked={omarTyping} onChange={(event) => setOmarTyping(event.currentTarget.checked)} />
    </Stack>
  );
}
`;

const maya = { id: 'maya', name: 'Maya Chen' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const few = page(6);

function TypingDemo() {
  const [mayaTyping, setMayaTyping] = useState(true);
  const [omarTyping, setOmarTyping] = useState(false);
  const typing = [...(mayaTyping ? [maya] : []), ...(omarTyping ? [omar] : [])];

  return (
    <Stack>
      <MessageList
        h={240}
        messages={few}
        renderMessage={renderMessage}
        timeZone={DEMO_TIME_ZONE}
        typing={typing}
      />
      <Switch
        label="Maya is typing"
        checked={mayaTyping}
        onChange={(event) => setMayaTyping(event.currentTarget.checked)}
      />
      <Switch
        label="Omar is typing"
        checked={omarTyping}
        onChange={(event) => setOmarTyping(event.currentTarget.checked)}
      />
    </Stack>
  );
}

export const messageListTyping: MantineDemo = {
  type: 'code',
  component: TypingDemo,
  code: typingCode,
};

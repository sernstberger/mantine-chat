import { SegmentedControl, Stack, Switch } from '@mantine/core';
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

const typingCode = `
import { useState } from 'react';
import { SegmentedControl, Stack, Switch } from '@mantine/core';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import { messages } from './data';

const maya = { id: 'maya', name: 'Maya Chen' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const renderMessage = (message: ChatMessage) => <Message message={message} />;

function Demo() {
  const [mayaTyping, setMayaTyping] = useState(true);
  const [omarTyping, setOmarTyping] = useState(false);
  const [position, setPosition] = useState('inside');
  const typing = [...(mayaTyping ? [maya] : []), ...(omarTyping ? [omar] : [])];

  return (
    <Stack>
      <MessageList
        h={240}
        messages={messages}
        renderMessage={renderMessage}
        typing={typing}
        typingPosition={position as 'inside' | 'below'}
      />
      <SegmentedControl
        aria-label="Typing position"
        data={['inside', 'below']}
        value={position}
        onChange={setPosition}
      />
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
  const [position, setPosition] = useState('inside');
  const typing = [...(mayaTyping ? [maya] : []), ...(omarTyping ? [omar] : [])];

  return (
    <Stack>
      <MessageList
        h={240}
        messages={few}
        renderMessage={renderMessage}
        timeZone={DEMO_TIME_ZONE}
        typing={typing}
        typingPosition={position as 'inside' | 'below'}
      />
      <SegmentedControl
        aria-label="Typing position"
        data={['inside', 'below']}
        value={position}
        onChange={setPosition}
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

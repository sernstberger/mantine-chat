import { Button, Group } from '@mantine/core';
import React, { useState } from 'react';
import type { ChatMessage } from '../types';
import { Message } from '../Message/Message';
import { MessageList } from './MessageList';

export default { title: 'MessageList' };

const TOTAL = 80;
const PAGE = 20;

const numbered = (number: number, text = `Message ${number} of ${TOTAL}`): ChatMessage => ({
  id: String(number),
  role: number % 3 === 0 ? 'user' : 'assistant',
  createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (TOTAL - number) * 20 * 60_000),
  parts: [{ type: 'text', text }],
});

const page = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => numbered(from + index));

const renderMessage = (message: ChatMessage) => <Message message={message} timeZone="UTC" />;

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList h={400} messages={page(61, 80)} renderMessage={renderMessage} timeZone="UTC" />
    </div>
  );
}

export function LoadOlder() {
  const [messages, setMessages] = useState(() => page(41, 80));
  const [loading, setLoading] = useState(false);
  const first = Number(messages[0].id);

  const loadOlder = () => {
    setLoading(true);
    setTimeout(() => {
      setMessages((current) => [...page(first - PAGE, first - 1), ...current]);
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={messages}
        renderMessage={renderMessage}
        timeZone="UTC"
        hasOlder={first > 1}
        loadingOlder={loading}
        onLoadOlder={loadOlder}
      />
    </div>
  );
}

export function Streaming() {
  const [messages, setMessages] = useState(() => page(71, 80));
  const last = messages[messages.length - 1];
  const streaming = last.status === 'streaming';

  const grow = () =>
    setMessages((current) => {
      const answer = current[current.length - 1];
      const text = `${answer.parts[0].type === 'text' ? answer.parts[0].text : ''} More of the answer arrives and the text wraps onto new lines.`;
      return [...current.slice(0, -1), { ...answer, parts: [{ type: 'text', text }] }];
    });

  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList h={400} messages={messages} renderMessage={renderMessage} timeZone="UTC" />
      <Group mt="md">
        <Button
          variant="default"
          disabled={streaming}
          onClick={() =>
            setMessages((current) => [
              ...current,
              {
                id: `answer-${current.length}`,
                role: 'assistant',
                createdAt: new Date(Date.UTC(2026, 10, 13, 9, 5)),
                status: 'streaming',
                parts: [{ type: 'text', text: 'The answer starts.' }],
              },
            ])
          }
        >
          Start answer
        </Button>
        <Button variant="default" disabled={!streaming} onClick={grow}>
          Add text
        </Button>
        <Button
          variant="default"
          disabled={!streaming}
          onClick={() =>
            setMessages((current) => [
              ...current.slice(0, -1),
              { ...current[current.length - 1], status: 'sent' },
            ])
          }
        >
          Finish
        </Button>
      </Group>
    </div>
  );
}

export function DefaultMessages() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList h={400} messages={page(61, 80)} timeZone="UTC" />
    </div>
  );
}

export function TopSection() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={page(71, 80)}
        timeZone="UTC"
        topSection={<p style={{ margin: 0 }}>This is the start of the conversation.</p>}
      />
    </div>
  );
}

export function EmptySection() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={[]}
        emptySection={
          <>
            <b>How can I help?</b>
            <Button variant="default" size="xs">
              Plan a launch
            </Button>
          </>
        }
      />
    </div>
  );
}

export function FloatingToolbar() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={page(75, 80)}
        renderMessage={(message) => (
          <Message message={message} timeZone="UTC" actionsPosition="floating" />
        )}
        timeZone="UTC"
        withDateDividers={false}
      />
    </div>
  );
}

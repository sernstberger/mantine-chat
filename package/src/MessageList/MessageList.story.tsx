import { Button, Group } from '@mantine/core';
import React, { useState } from 'react';
import type { ChatMessage } from '../types';
import { Message } from '../Message/Message';
import { MessageList, type MessageListItem } from './MessageList';
import { useMessageList } from './use-message-list';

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

interface StoryProps {
  virtualize?: boolean;
}

export function Usage({ virtualize }: StoryProps) {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList h={400} messages={page(61, 80)} timeZone="UTC" virtualize={virtualize} />
    </div>
  );
}

export function LoadOlder({ virtualize }: StoryProps) {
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

  const store = useMessageList({
    messages,
    hasOlder: first > 1,
    loadingOlder: loading,
    onLoadOlder: loadOlder,
  });

  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList h={400} store={store} timeZone="UTC" virtualize={virtualize} />
    </div>
  );
}

export function Streaming({ virtualize }: StoryProps) {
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
      <MessageList h={400} messages={messages} timeZone="UTC" virtualize={virtualize} />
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

export function TopSection({ virtualize }: StoryProps) {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={page(71, 80)}
        timeZone="UTC"
        virtualize={virtualize}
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
        emptyState={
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

export const UsageVirtualized = () => <Usage virtualize />;
export const LoadOlderVirtualized = () => <LoadOlder virtualize />;
export const StreamingVirtualized = () => <Streaming virtualize />;
export const TopSectionVirtualized = () => <TopSection virtualize />;

const LONG = 3000;
const SENTENCE = 'A longer message wraps onto more lines, so the rows differ in height.';

const long = Array.from({ length: LONG }, (_, index): ChatMessage => {
  const number = index + 1;
  const text = `Message ${number} of ${LONG}. ${SENTENCE.repeat(number % 4)}`;
  return {
    id: String(number),
    role: number % 3 === 0 ? 'user' : 'assistant',
    createdAt: new Date(Date.UTC(2026, 10, 13, 9) - (LONG - number) * 20 * 60_000),
    parts: [{ type: 'text', text }],
  };
});

const renderWithReply = ({ message }: MessageListItem) => (
  <Message message={message} timeZone="UTC">
    <Message.Body />
    <Group gap="xs">
      <Button size="compact-xs" variant="default">{`Reply to ${message.id}`}</Button>
    </Group>
  </Message>
);

/** 3,000 messages of different heights, rendered as they come into view */
export function Virtualized() {
  const [messages, setMessages] = useState(long);
  const store = useMessageList({ messages });

  const receive = () =>
    setMessages((current) => [
      ...current,
      {
        id: `new-${current.length}`,
        role: 'assistant',
        createdAt: new Date(Date.UTC(2026, 10, 13, 9, 1)),
        parts: [{ type: 'text', text: `New message ${current.length + 1}` }],
      },
    ]);

  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        store={store}
        renderMessage={renderWithReply}
        timeZone="UTC"
        unreadFrom="2999"
        virtualize
      />
      <Group mt="md">
        <Button variant="default" onClick={receive}>
          Receive
        </Button>
        <Button variant="default" onClick={() => store.scrollToMessage('10')}>
          Go to message 10
        </Button>
      </Group>
    </div>
  );
}

const renderFloating = ({ message }: MessageListItem) => (
  <Message message={message}>
    <Message.Avatar />
    <Message.Author />
    <Message.Body />
    <Message.Actions position="floating" />
    <Message.Meta />
  </Message>
);

export function FloatingToolbar() {
  return (
    <div style={{ padding: 40, maxWidth: 560 }}>
      <MessageList
        h={400}
        messages={page(75, 80)}
        renderMessage={renderFloating}
        timeZone="UTC"
        dividers="none"
      />
    </div>
  );
}

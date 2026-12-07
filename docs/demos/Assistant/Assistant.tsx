import { AppShell, Container, Group, Text, Title } from '@mantine/core';
import {
  ChatMessage,
  ChatMessagePart,
  Composer,
  ComposerSendPayload,
  Message,
  MessageList,
} from 'mantine-chat';
import React, { useEffect, useRef, useState } from 'react';
import { assistantMessages, DEMO_TIME_ZONE } from '../data';
import classes from './Assistant.module.css';

interface AssistantProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

const REASONING =
  'The user wants a short answer. Look the topic up in the docs first, then answer in two or three sentences.';
const ANSWER =
  'Here is what the docs say. Every Mantine component accepts style props such as w, h, m and p, and each one reads theme tokens, so w="100%" or p="md" works anywhere.\n\nFor anything they do not cover, use the classNames prop with a CSS module.';
const WORD_MS = 45;
const TOOL_MS = 900;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const renderMessage = (message: ChatMessage) => (
  <Message
    message={message}
    variant={message.role === 'user' ? 'bubble' : 'row'}
    timeZone={DEMO_TIME_ZONE}
  />
);

export function Assistant({ headerSection }: AssistantProps) {
  const [messages, setMessages] = useState(assistantMessages);
  const [streaming, setStreaming] = useState(false);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current = -1;
    },
    []
  );

  const answer = async (id: string) => {
    const current = ++run.current;
    const stopped = () => run.current !== current;
    const setParts = (update: (parts: ChatMessagePart[]) => ChatMessagePart[]) =>
      setMessages((all) =>
        all.map((item) => (item.id === id ? { ...item, parts: update(item.parts) } : item))
      );
    const replaceLast = (part: ChatMessagePart) =>
      setParts((parts) => [...parts.slice(0, -1), part]);

    // Simulated stream: reasoning word by word, one tool call, then the answer word by word
    setParts(() => [{ type: 'reasoning', text: '', state: 'streaming' }]);
    const reasoning = REASONING.split(' ');
    for (let index = 1; index <= reasoning.length; index += 1) {
      await sleep(WORD_MS);
      if (stopped()) {
        return;
      }
      const done = index === reasoning.length;
      replaceLast({
        type: 'reasoning',
        text: reasoning.slice(0, index).join(' '),
        state: done ? 'done' : 'streaming',
      });
    }

    const tool = {
      type: 'tool',
      name: 'search_docs',
      title: 'Search docs: "style props"',
    } as const;
    setParts((parts) => [...parts, { ...tool, state: 'running' }]);
    await sleep(TOOL_MS);
    if (stopped()) {
      return;
    }
    replaceLast({ ...tool, state: 'done' });

    setParts((parts) => [...parts, { type: 'text', text: '' }]);
    const words = ANSWER.split(' ');
    for (let index = 1; index <= words.length; index += 1) {
      await sleep(WORD_MS);
      if (stopped()) {
        return;
      }
      replaceLast({ type: 'text', text: words.slice(0, index).join(' ') });
    }

    setMessages((all) => all.map((item) => (item.id === id ? { ...item, status: 'sent' } : item)));
    setStreaming(false);
  };

  const send = ({ text }: ComposerSendPayload) => {
    const id = `answer-${messages.length}`;
    setMessages((all) => [
      ...all,
      {
        id: `prompt-${all.length}`,
        role: 'user',
        createdAt: new Date(),
        parts: [{ type: 'text', text }],
      },
      {
        id,
        role: 'assistant',
        author: { id: 'assistant', name: 'Assistant' },
        createdAt: new Date(),
        status: 'streaming',
        parts: [],
      },
    ]);
    setStreaming(true);
    answer(id);
  };

  const stop = () => {
    run.current += 1;
    setStreaming(false);
    setMessages((all) =>
      all.map((item) =>
        item.status === 'streaming'
          ? {
              ...item,
              status: 'cancelled',
              parts: item.parts
                .filter((part) => !(part.type === 'tool' && part.state === 'running'))
                .map((part) => (part.type === 'reasoning' ? { ...part, state: 'done' } : part)),
            }
          : item
      )
    );
  };

  return (
    <AppShell header={{ height: 60 }}>
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={1} size="h4">
            Assistant
          </Title>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Main className={classes.main}>
        <MessageList
          className={classes.messages}
          classNames={{ list: classes.column }}
          messages={messages}
          renderMessage={renderMessage}
          timeZone={DEMO_TIME_ZONE}
        />
        <Container size="sm" w="100%" pb="md">
          <Composer
            onSend={send}
            streaming={streaming}
            onStop={stop}
            placeholder="Ask anything"
            labels={{ input: 'Ask the assistant' }}
          />
          <Text size="xs" c="dimmed" ta="center" mt={6}>
            The answers are simulated. A person should check anything an assistant writes.
          </Text>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}

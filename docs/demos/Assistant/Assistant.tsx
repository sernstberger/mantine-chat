import { AppShell, Container, Group, Text, Title } from '@mantine/core';
import {
  ChatMessage,
  ChatMessagePart,
  Composer,
  ComposerSendPayload,
  createReactMarkdownAdapter,
  MarkdownAdapterProvider,
  Message,
  MessageList,
  MessageListItem,
  useMessageList,
} from 'mantine-chat';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { DEMO_TIME_ZONE } from '../data';
import { ANSWERS, REASONING, seedMessages } from './answers';
import classes from './Assistant.module.css';

interface AssistantProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

// The app brings the markdown engine: react-markdown here, with tables and bare links from remark-gfm
const markdown = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

const WORD_MS = 45;
const TOOL_MS = 900;
const WORDS_BEFORE_FAILURE = 9;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Stable, so only the messages that change render again while an answer streams; prompts have no Copy
function renderMessage({ message }: MessageListItem) {
  return message.role === 'user' ? (
    <Message message={message}>
      <Message.Body />
      <Message.Meta />
    </Message>
  ) : (
    <Message message={message} variant="row" />
  );
}

export function Assistant({ headerSection }: AssistantProps) {
  const [messages, setMessages] = useState(seedMessages);
  const [streaming, setStreaming] = useState(false);
  const run = useRef(0);
  const answers = useRef(0);

  useEffect(
    () => () => {
      run.current = -1;
    },
    []
  );

  /** Writes the answer with this id from the start; `fail` breaks it off with an error */
  const answer = useCallback(async (id: string, fail = false) => {
    const current = ++run.current;
    const stopped = () => run.current !== current;
    const update = (change: (message: ChatMessage) => ChatMessage) =>
      setMessages((all) => all.map((item) => (item.id === id ? change(item) : item)));
    const setParts = (change: (parts: ChatMessagePart[]) => ChatMessagePart[]) =>
      update((item) => ({ ...item, parts: change(item.parts) }));
    const replaceLast = (part: ChatMessagePart) =>
      setParts((parts) => [...parts.slice(0, -1), part]);

    // Simulated stream: reasoning word by word, one tool call, then the answer word by word
    setStreaming(true);
    update((item) => ({
      ...item,
      status: 'streaming',
      parts: [{ type: 'reasoning', text: '', state: 'streaming' }],
    }));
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
    const words = ANSWERS[fail ? 0 : answers.current++ % ANSWERS.length].split(' ');
    const end = fail ? WORDS_BEFORE_FAILURE : words.length;
    for (let index = 1; index <= end; index += 1) {
      await sleep(WORD_MS);
      if (stopped()) {
        return;
      }
      replaceLast({ type: 'text', text: words.slice(0, index).join(' ') });
    }

    update((item) => ({ ...item, status: fail ? 'error' : 'sent' }));
    setStreaming(false);
  }, []);

  // Retry and Regenerate both write the answer again; a real app sends the prompt again
  const again = (message: ChatMessage) => answer(message.id);
  const newestId = messages.at(-1)?.id;
  const canRegenerate = useCallback((message: ChatMessage) => message.id === newestId, [newestId]);
  const chat = useMessageList({
    messages,
    onRetry: again,
    onRegenerate: again,
    canRegenerate,
  });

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
    answer(id, /\bfail/i.test(text));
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
        <MarkdownAdapterProvider adapter={markdown}>
          <MessageList
            className={classes.messages}
            classNames={{ list: classes.column }}
            store={chat}
            renderMessage={renderMessage}
            timeZone={DEMO_TIME_ZONE}
          />
        </MarkdownAdapterProvider>
        <Container size="sm" w="100%" pb="md">
          <Composer
            onSend={send}
            streaming={streaming}
            onStop={stop}
            placeholder="Ask anything"
            labels={{ input: 'Ask the assistant' }}
          />
          <Text size="xs" c="dimmed" ta="center" mt={6}>
            The answers are simulated, and a prompt with the word "fail" in it fails. A person
            should check anything an assistant writes.
          </Text>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}

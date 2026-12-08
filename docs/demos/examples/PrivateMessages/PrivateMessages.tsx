import { AppShell, Group, MantineThemeProvider, Text, Title } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { Lightbox } from '@mantine/lightbox';
import {
  type ChatUser,
  type ComposerSendPayload,
  MessageList,
  type MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useRef, useState } from 'react';
import { me, mediaSlides, replyTo, toggleReaction } from '../../data';
import { useListScreen } from '../../Messenger/use-list-screen';
import { PrivateBubble } from './PrivateBubble';
import { type Draft, emojiData, PrivateComposer } from './PrivateComposer';
import { PrivateHeader } from './PrivateHeader';
import classes from './PrivateMessages.module.css';
import { ANSWERS, createSample, type PrivateMessage, recordedClip } from './private-messages-data';
import { text } from './private-messages-text';
import { type ChatRow, previewOf, PrivateSidebar } from './PrivateSidebar';
import { privateTheme } from './private-theme';

interface PrivateMessagesProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

const SENT_AFTER_MS = 400;
const DELIVERED_AFTER_MS = 1000;
const READ_AFTER_MS = 1800;
const ANSWER_AFTER_MS = 3600;
const EMPTY: Draft = { text: '', files: [] };

export function PrivateMessages({ headerSection }: PrivateMessagesProps) {
  const { listOpen, listHidden, showThread, showList } = useListScreen();
  const [sample] = useState(() => createSample(Date.now()));
  const [threads, setThreads] = useState(sample.threads);
  const [unread, setUnread] = useState(sample.unread);
  const [unreadFrom, setUnreadFrom] = useState<string>();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(sample.conversations[0].id);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [typingIn, setTypingIn] = useState<string[]>([]);
  const sent = useRef(0);
  const open = useRef(active);
  const navbar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const scrollToMessage = useRef<(messageId: string) => void>(null);
  const announce = useRef<(text: string) => void>(null);
  open.current = active;

  // Back from a chat on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    } else {
      // Only now is the thread on screen: focus in the press that opened it found it hidden
      input.current?.focus();
    }
  }, [listOpen]);

  const chat = sample.conversations.find((item) => item.id === active)!;
  const messages = threads[active];
  const draft = drafts[active] ?? EMPTY;
  const setDraft = (change: Partial<Draft>) =>
    setDrafts((current) => ({
      ...current,
      [active]: { ...(current[active] ?? EMPTY), ...change },
    }));

  const rows: ChatRow[] = sample.conversations
    .map((item) => ({
      ...item,
      last: threads[item.id].at(-1),
      typing: typingIn.includes(item.id),
      unreadCount: unread[item.id],
    }))
    .filter((item) =>
      `${item.title} ${item.last ? previewOf(item, item.last).words : ''}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
    .sort((a, b) => Number(b.last?.createdAt ?? 0) - Number(a.last?.createdAt ?? 0));

  const change = useCallback(
    (chatId: string, id: string, to: (message: PrivateMessage) => Partial<PrivateMessage>) =>
      setThreads((current) => ({
        ...current,
        [chatId]: current[chatId].map((item) => (item.id === id ? { ...item, ...to(item) } : item)),
      })),
    []
  );

  const renderMessage = useCallback(
    (message: PrivateMessage, { own, continued }: MessageListItemContext<PrivateMessage>) => (
      <PrivateBubble
        message={message}
        own={own}
        continued={continued}
        group={!!chat.members}
        emojiData={emojiData}
        onReact={({ id }, emoji) =>
          change(active, id, ({ reactions }) => ({
            reactions: toggleReaction(reactions, emoji, me),
          }))
        }
        onReply={(item) => {
          setDrafts((current) => ({
            ...current,
            [active]: { ...(current[active] ?? EMPTY), replyTo: replyTo(item) },
          }));
          input.current?.focus();
        }}
        onQuoteClick={(id) => scrollToMessage.current?.(id)}
        onMediaClick={(part) => Lightbox.open(mediaSlides(threads[active], part))}
        onDelete={({ id }, scope) =>
          scope === 'everyone'
            ? // Taken back for everyone: a note stays where the message was
              change(active, id, () => ({ deleted: true }))
            : setThreads((current) => ({
                ...current,
                [active]: current[active].filter((item) => item.id !== id),
              }))
        }
      />
    ),
    [active, chat.members, change, threads]
  );

  const select = (id: string) => {
    const count = unread[id] ?? 0;
    setUnreadFrom(count > 0 ? threads[id].at(-count)?.id : undefined);
    setActive(id);
    setUnread((current) => ({ ...current, [id]: 0 }));
    showThread();
    input.current?.focus();
  };

  // In a real app the ticks, the typing signal and the answer come from the server
  const simulateAnswer = (id: string, messageId: string, person: ChatUser) => {
    setTimeout(() => change(id, messageId, () => ({ status: 'sent' })), SENT_AFTER_MS);
    setTimeout(() => change(id, messageId, () => ({ status: 'delivered' })), DELIVERED_AFTER_MS);
    setTimeout(() => {
      change(id, messageId, () => ({ status: 'read' }));
      setTypingIn((current) => [...current, id]);
    }, READ_AFTER_MS);
    setTimeout(() => {
      setTypingIn((current) => current.filter((item) => item !== id));
      setThreads((current) => ({
        ...current,
        [id]: [
          ...current[id],
          {
            id: `answer-${current[id].length}`,
            role: 'user',
            author: person,
            createdAt: new Date(),
            parts: [{ type: 'text', text: ANSWERS[current[id].length % ANSWERS.length] }],
          },
        ],
      }));
      setUnread((current) => ({
        ...current,
        [id]: open.current === id ? 0 : (current[id] ?? 0) + 1,
      }));
    }, ANSWER_AFTER_MS);
  };

  const post = (content: Pick<PrivateMessage, 'parts' | 'replyTo'>) => {
    const id = `sent-${++sent.current}`;
    const message: PrivateMessage = {
      id,
      role: 'user',
      author: me,
      createdAt: new Date(),
      status: 'sending',
      ...content,
    };

    setUnreadFrom(undefined);
    setThreads((current) => ({ ...current, [active]: [...current[active], message] }));
    simulateAnswer(active, id, chat.members?.[0] ?? { id: chat.id, name: chat.title });
  };

  const send = (payload: ComposerSendPayload) => {
    post({
      replyTo: payload.replyTo ?? undefined,
      parts: [
        ...payload.files.map(
          (file) =>
            ({
              type: 'file',
              name: file.name,
              size: file.size,
              mediaType: file.type,
              url: URL.createObjectURL(file),
            }) as const
        ),
        ...(payload.text ? [{ type: 'text', text: payload.text } as const] : []),
      ],
    });
    setDraft({ replyTo: null });
  };

  const typing = typingIn.includes(active);

  return (
    <MantineThemeProvider theme={privateTheme} inherit>
      <AppShell
        className={classes.vars}
        header={{ height: 52 }}
        navbar={{ width: 380, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
      >
        <AppShell.Header>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Title order={1} size="h5">
              {text.app}
            </Title>
            {headerSection}
          </Group>
        </AppShell.Header>

        <PrivateSidebar
          ref={navbar}
          inert={listHidden}
          chats={rows}
          value={active}
          onChange={select}
          query={query}
          onQueryChange={setQuery}
        />

        <AppShell.Main
          className={classes.main}
          // On a phone the list covers the chat: keep it away from the keyboard and screen readers
          display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        >
          <PrivateHeader chat={chat} typing={typing} onBack={showList} />

          <MessageList<PrivateMessage>
            key={active}
            className={classes.messages}
            messages={messages}
            renderMessage={renderMessage}
            currentUserId={me.id}
            unreadFrom={unreadFrom}
            scrollToMessageRef={scrollToMessage}
            announceRef={announce}
            typing={typing ? [chat.members?.[0] ?? { id: chat.id, name: chat.title }] : []}
            emptySection={<Text className={classes.notice}>{text.noMessages}</Text>}
          />

          <div className={classes.composerRow}>
            <PrivateComposer
              // A recording belongs to the chat it started in: another chat starts without one
              key={active}
              draft={draft}
              onDraftChange={setDraft}
              onSend={send}
              onSendVoice={() => post({ parts: [recordedClip] })}
              inputRef={input}
              announce={(words) => announce.current?.(words)}
            />
          </div>
        </AppShell.Main>
      </AppShell>
      <Lightbox.Provider withZoom />
    </MantineThemeProvider>
  );
}

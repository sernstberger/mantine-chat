import { AppShell, Group, MantineThemeProvider, Text, Title, VisuallyHidden } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { IconArrowUp, IconMicrophone, IconPlus } from '@tabler/icons-react';
import {
  type ChatConversationGroup,
  type ChatReply,
  Composer,
  type ComposerSendPayload,
  MessageList,
  type MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useRef, useState } from 'react';
import { editText, me, replyTo, toggleReaction } from '../../data';
import { useListScreen } from '../../Messenger/use-list-screen';
import { PhoneBubble } from './PhoneBubble';
import { ConversationHeader, NewMessageHeader } from './PhoneHeader';
import classes from './PhoneMessages.module.css';
import {
  ANSWERS,
  contacts,
  createSample,
  PINNED,
  type PhoneConversation,
  type PhoneMessage,
} from './phone-messages-data';
import { text } from './phone-messages-text';
import { PhoneSidebar } from './PhoneSidebar';
import { GROUP_GAP_MS, phoneTheme } from './phone-theme';

interface PhoneMessagesProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

interface Draft {
  text: string;
  files: File[];
  replyTo?: ChatReply | null;
}

const DELIVERED_AFTER_MS = 700;
const READ_AFTER_MS = 1500;
const ANSWER_AFTER_MS = 3400;
const EMPTY: Draft = { text: '', files: [] };

const sentAt = (message: PhoneMessage) => new Date(message.createdAt);

/** The next message is by someone else, or sits under a time of its own: the rule of the dividers of `MessageList` */
function endsGroup(message: PhoneMessage, next?: PhoneMessage) {
  return (
    next?.author?.id !== message.author?.id ||
    sentAt(next!).getTime() - sentAt(message).getTime() > GROUP_GAP_MS ||
    sentAt(next!).toDateString() !== sentAt(message).toDateString()
  );
}

function preview(conversation: PhoneConversation, last?: PhoneMessage) {
  const body = last?.parts.find((part) => part.type === 'text')?.text;
  const sender =
    last?.author?.id === me.id
      ? text.you
      : conversation.members
        ? `${last?.author?.name.split(' ')[0]}: `
        : '';
  return body ? `${sender}${body}` : undefined;
}

export function PhoneMessages({ headerSection }: PhoneMessagesProps) {
  const { listOpen, showThread, showList } = useListScreen();
  const [sample] = useState(() => createSample(Date.now()));
  const [conversations, setConversations] = useState(sample.conversations);
  const [threads, setThreads] = useState(sample.threads);
  const [unread, setUnread] = useState(sample.unread);
  const [pinned, setPinned] = useState(PINNED);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(conversations[0].id);
  const [addressing, setAddressing] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [typingIn, setTypingIn] = useState<string[]>([]);
  const [said, setSaid] = useState('');
  const sent = useRef(0);
  const open = useRef(active);
  const navbar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const scrollToMessage = useRef<(messageId: string) => void>(null);
  open.current = active;

  // Back from a conversation on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    }
  }, [listOpen]);

  // The person a new message goes to is picked: the text box is enabled by now
  useDidUpdate(() => {
    if (!addressing) {
      input.current?.focus();
    }
  }, [addressing]);

  const conversation = conversations.find((item) => item.id === active)!;
  const messages = threads[active];
  const group = !!conversation.members;
  const lastOwnId = messages.findLast((item) => item.author?.id === me.id)?.id;
  const draft = drafts[active] ?? EMPTY;
  const setDraft = (change: Partial<Draft>) =>
    setDrafts((current) => ({
      ...current,
      [active]: { ...(current[active] ?? EMPTY), ...change },
    }));
  const hasContent = draft.text.trim().length > 0 || draft.files.length > 0;

  const rows = conversations
    .map((item) => {
      const last = threads[item.id].at(-1);
      return {
        ...item,
        preview: preview(item, last),
        draft: item.id === active ? undefined : drafts[item.id]?.text || undefined,
        lastMessageAt: last?.createdAt,
        unreadCount: unread[item.id],
      };
    })
    .filter((item) =>
      `${item.title} ${item.preview}`.toLowerCase().includes(query.trim().toLowerCase())
    )
    .sort(
      (a, b) => Number(new Date(b.lastMessageAt ?? 0)) - Number(new Date(a.lastMessageAt ?? 0))
    );
  const sections: ChatConversationGroup[] = [
    { group: text.pinned, items: rows.filter((item) => pinned.includes(item.id)) },
    { group: text.others, items: rows.filter((item) => !pinned.includes(item.id)) },
  ];
  const otherUnread = conversations
    .filter((item) => item.id !== active && !item.muted)
    .reduce((total, item) => total + (unread[item.id] ?? 0), 0);

  const update = useCallback(
    (id: string, change: (message: PhoneMessage) => Partial<PhoneMessage>) =>
      setThreads((current) => ({
        ...current,
        [active]: current[active].map((item) =>
          item.id === id ? { ...item, ...change(item) } : item
        ),
      })),
    [active]
  );
  const remove = useCallback(
    (id: string) =>
      setThreads((current) => ({
        ...current,
        [active]: current[active].filter((item) => item.id !== id),
      })),
    [active]
  );

  const renderMessage = useCallback(
    (message: PhoneMessage, { own, continued, next }: MessageListItemContext<PhoneMessage>) => (
      <PhoneBubble
        message={message}
        own={own}
        continued={continued}
        lastInGroup={endsGroup(message, next)}
        group={group}
        withStatus={message.id === lastOwnId}
        onReact={({ id }, emoji) =>
          update(id, ({ reactions }) => ({ reactions: toggleReaction(reactions, emoji, me) }))
        }
        onReply={(item) => {
          setDrafts((current) => ({
            ...current,
            [active]: { ...(current[active] ?? EMPTY), replyTo: replyTo(item) },
          }));
          input.current?.focus();
        }}
        onQuoteClick={(id) => scrollToMessage.current?.(id)}
        onEdit={(item, value) => update(item.id, () => editText(item, value))}
        // Deleted for you only: the message leaves your copy of the conversation
        onDelete={({ id }) => remove(id)}
        onUndoSend={({ id }) => {
          remove(id);
          setSaid(text.unsent);
          input.current?.focus();
        }}
      />
    ),
    [active, group, lastOwnId, update, remove]
  );

  const select = (id: string) => {
    setAddressing(false);
    setActive(id);
    setUnread((current) => ({ ...current, [id]: 0 }));
    showThread();
    input.current?.focus();
  };

  const address = (id: string) => {
    if (!threads[id]) {
      const person = contacts.find((item) => item.id === id)!;
      setThreads((current) => ({ ...current, [id]: [] }));
      setConversations((current) => [{ id, title: person.name }, ...current]);
    }

    select(id);
  };

  // In a real app the receipts, the typing signal and the answer come from the server
  const simulateAnswer = (id: string, messageId: string) => {
    const person = conversation.members?.[0] ?? contacts.find((item) => item.id === id)!;
    const change = (status: Partial<PhoneMessage>) =>
      setThreads((current) => ({
        ...current,
        [id]: current[id].map((item) => (item.id === messageId ? { ...item, ...status } : item)),
      }));

    setTimeout(() => change({ status: 'delivered' }), DELIVERED_AFTER_MS);
    setTimeout(() => {
      change({ status: 'read', readAt: new Date() });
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

  const send = (payload: ComposerSendPayload) => {
    const id = `sent-${++sent.current}`;
    const message: PhoneMessage = {
      id,
      role: 'user',
      author: me,
      createdAt: new Date(),
      status: 'sent',
      replyTo: payload.replyTo,
      parts: [
        ...(payload.text ? [{ type: 'text', text: payload.text } as const] : []),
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
      ],
    };

    setThreads((current) => ({ ...current, [active]: [...current[active], message] }));
    setDraft({ replyTo: null });
    simulateAnswer(active, id);
  };

  const typist = conversation.members?.[0] ?? contacts.find((item) => item.id === active);

  return (
    <MantineThemeProvider theme={phoneTheme} inherit>
      <AppShell
        className={classes.shell}
        header={{ height: 52 }}
        navbar={{ width: 340, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
      >
        <AppShell.Header>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Title order={1} size="h5">
              {text.app}
            </Title>
            {headerSection}
          </Group>
        </AppShell.Header>

        <PhoneSidebar
          ref={navbar}
          conversations={sections}
          value={addressing ? null : active}
          onChange={select}
          pinned={pinned}
          onPin={(id, pin) =>
            setPinned((current) => (pin ? [...current, id] : current.filter((item) => item !== id)))
          }
          query={query}
          onQueryChange={setQuery}
          onNewMessage={() => {
            setAddressing(true);
            showThread();
          }}
        />

        <AppShell.Main
          className={classes.main}
          // On a phone the list covers the conversation: keep it away from the keyboard and screen readers
          display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        >
          {addressing ? (
            <NewMessageHeader
              people={contacts}
              onPick={address}
              onCancel={() => {
                setAddressing(false);
                showList();
              }}
            />
          ) : (
            <ConversationHeader
              conversation={conversation}
              otherUnread={otherUnread}
              onBack={showList}
            />
          )}

          <MessageList<PhoneMessage>
            key={active}
            className={classes.messages}
            messages={addressing ? [] : messages}
            renderMessage={renderMessage}
            currentUserId={me.id}
            scrollToMessageRef={scrollToMessage}
            typing={typist && typingIn.includes(active) && !addressing ? [typist] : []}
            emptySection={
              <>
                <Text fw={600}>{addressing ? text.newMessage : text.noMessages}</Text>
                <Text size="sm" c="dimmed">
                  {addressing ? text.pickSomeone : text.noMessagesHint(conversation.title)}
                </Text>
              </>
            }
          />

          <div className={classes.composerRow}>
            <Composer
              value={draft.text}
              onChange={(value) => setDraft({ text: value })}
              files={draft.files}
              onFilesChange={(files) => setDraft({ files })}
              replyTo={draft.replyTo}
              onCancelReply={() => setDraft({ replyTo: null })}
              onSend={send}
              inputRef={input}
              disabled={addressing}
              withAttachments
              withAttachButton={false}
              withSendButton={false}
              leftSection={
                <Composer.Attach>
                  <IconPlus size={18} />
                </Composer.Attach>
              }
              rightSection={
                hasContent ? (
                  <Composer.Send>
                    <IconArrowUp size={18} stroke={2.5} />
                  </Composer.Send>
                ) : (
                  <IconMicrophone size={20} className={classes.mic} aria-hidden />
                )
              }
            />
          </div>
          <VisuallyHidden role="status">{said}</VisuallyHidden>
        </AppShell.Main>
      </AppShell>
    </MantineThemeProvider>
  );
}

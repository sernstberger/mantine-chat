import {
  AppShell,
  Button,
  Group,
  MantineThemeProvider,
  Modal,
  Select,
  Text,
  Title,
} from '@mantine/core';
import { useClipboard, useDidUpdate } from '@mantine/hooks';
import {
  type ChatReply,
  type ComposerSendPayload,
  MessageList,
  type MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useRef, useState } from 'react';
import { me, replyTo, toggleReaction } from '../../data';
import { useListScreen } from '../../Messenger/use-list-screen';
import { MaterialBubble } from './MaterialBubble';
import { MaterialComposer } from './MaterialComposer';
import classes from './MaterialMessages.module.css';
import {
  ANSWERS,
  contacts,
  createSample,
  type MaterialConversation,
  type MaterialMessage,
  suggestionsOf,
} from './material-messages-data';
import { text } from './material-messages-text';
import { MaterialSidebar } from './MaterialSidebar';
import { materialTheme, QUICK_REACTIONS } from './material-theme';
import { ConversationBar, SelectionBar } from './MaterialTopBar';
import { useSelection } from './use-selection';

interface MaterialMessagesProps {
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

const textOf = (message?: MaterialMessage) =>
  message?.parts.find((part) => part.type === 'text')?.text;

function preview(conversation: MaterialConversation, last?: MaterialMessage) {
  const body = textOf(last);
  const sender =
    last?.author?.id === me.id
      ? text.you
      : conversation.members
        ? `${last?.author?.name.split(' ')[0]}: `
        : '';
  return body ? `${sender}${body}` : undefined;
}

export function MaterialMessages({ headerSection }: MaterialMessagesProps) {
  const { listOpen, listHidden, showThread, showList } = useListScreen();
  const [sample] = useState(() => createSample(Date.now()));
  const [conversations, setConversations] = useState(sample.conversations);
  const [threads, setThreads] = useState(sample.threads);
  const [unread, setUnread] = useState(sample.unread);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(conversations[0].id);
  const [starting, setStarting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [typingIn, setTypingIn] = useState<string[]>([]);
  const clipboard = useClipboard();
  const sent = useRef(0);
  const open = useRef(active);
  const navbar = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const scrollToMessage = useRef<(messageId: string) => void>(null);
  const announce = useRef<(text: string) => void>(null);
  open.current = active;

  const { selected, setSelected, selecting, add, handlers } = useSelection();

  // Back from a conversation on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    } else {
      // Only now is the thread on screen: focus in the press that opened it found it hidden
      input.current?.focus();
    }
  }, [listOpen]);

  const conversation = conversations.find((item) => item.id === active)!;
  const messages = threads[active];
  const group = !!conversation.members;
  const draft = drafts[active] ?? EMPTY;
  const picked = messages.filter((item) => selected.includes(item.id));
  const setDraft = (change: Partial<Draft>) =>
    setDrafts((current) => ({
      ...current,
      [active]: { ...(current[active] ?? EMPTY), ...change },
    }));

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

  const react = useCallback(
    (id: string, emoji: string) =>
      setThreads((current) => ({
        ...current,
        [active]: current[active].map((item) =>
          item.id === id ? { ...item, reactions: toggleReaction(item.reactions, emoji, me) } : item
        ),
      })),
    [active]
  );

  const renderMessage = useCallback(
    (message: MaterialMessage, context: MessageListItemContext<MaterialMessage>) => (
      <MaterialBubble
        message={message}
        own={context.own}
        continued={context.continued}
        lastInGroup={context.lastInGroup}
        group={group}
        selecting={selecting}
        selected={context.selected}
        onLongPress={({ id }) => add(id)}
        withStatus={context.lastOwn}
        onReact={({ id }, emoji) => react(id, emoji)}
        onQuoteClick={(id) => scrollToMessage.current?.(id)}
      />
    ),
    [group, selecting, add, react]
  );

  /** Ends the selection; the focus goes to the first message that was picked, or to the text box */
  const endSelection = (focus: 'message' | 'input') => {
    const first = main.current?.querySelector<HTMLElement>(`[data-message-id="${picked[0]?.id}"]`);
    setSelected([]);
    (focus === 'message' ? first : input.current)?.focus();
  };

  const select = (id: string) => {
    setSelected([]);
    setActive(id);
    setUnread((current) => ({ ...current, [id]: 0 }));
    showThread();
    input.current?.focus();
  };

  // The dialog gives focus back to Start chat as it closes: a chat it started takes it after that, if nothing else did
  const started = useRef(false);
  const opener = useRef<Element | null>(null);
  const start = (id: string) => {
    started.current = true;
    if (!threads[id]) {
      const person = contacts.find((item) => item.id === id)!;
      setThreads((current) => ({ ...current, [id]: [] }));
      setConversations((current) => [{ id, title: person.name }, ...current]);
    }

    setStarting(false);
    select(id);
  };

  // In a real app the receipts, the typing signal and the answer come from the server
  const simulateAnswer = (id: string, messageId: string) => {
    const person = conversation.members?.[0] ?? contacts.find((item) => item.id === id)!;
    const change = (status: Partial<MaterialMessage>) =>
      setThreads((current) => ({
        ...current,
        [id]: current[id].map((item) => (item.id === messageId ? { ...item, ...status } : item)),
      }));

    setTimeout(() => change({ status: 'delivered' }), DELIVERED_AFTER_MS);
    setTimeout(() => {
      change({ status: 'read' });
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
            parts: ANSWERS[(sent.current - 1) % ANSWERS.length],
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
    const message: MaterialMessage = {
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

  const copy = () => {
    clipboard.copy(picked.map(textOf).filter(Boolean).join('\n'));
    announce.current?.(text.copied(picked.length));
    endSelection('message');
  };

  const remove = () => {
    // A second press while the dialog fades out has nothing left to delete
    if (!confirming) {
      return;
    }

    setThreads((current) => ({
      ...current,
      [active]: current[active].filter((item) => !selected.includes(item.id)),
    }));
    announce.current?.(text.deleted(picked.length));
    setConfirming(false);
    endSelection('input');
  };

  const typist = conversation.members?.[0] ?? contacts.find((item) => item.id === active);

  return (
    <MantineThemeProvider theme={materialTheme} inherit>
      <AppShell
        className={`${classes.material} ${classes.shell}`}
        header={{ height: 52 }}
        navbar={{ width: 360, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
        withBorder={false}
      >
        <AppShell.Header>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Title order={1} size="h5">
              {text.app}
            </Title>
            {headerSection}
          </Group>
        </AppShell.Header>

        <MaterialSidebar
          ref={navbar}
          inert={listHidden}
          conversations={rows}
          value={active}
          onChange={select}
          query={query}
          onQueryChange={setQuery}
          onStartChat={() => {
            started.current = false;
            opener.current = document.activeElement;
            setStarting(true);
          }}
        />

        <AppShell.Main
          ref={main}
          className={classes.main}
          // On a phone the list covers the conversation: keep it away from the keyboard and screen readers
          display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        >
          <div className={classes.sheet}>
            {selecting ? (
              <SelectionBar
                count={picked.length}
                reactions={QUICK_REACTIONS}
                onClose={() => endSelection('message')}
                onReact={(emoji) => {
                  react(picked[0].id, emoji);
                  endSelection('message');
                }}
                onCopy={copy}
                onDelete={() => setConfirming(true)}
                onReply={() => {
                  setDraft({ replyTo: replyTo(picked[0]) });
                  endSelection('input');
                }}
                onSelectAll={() => setSelected(messages.map((item) => item.id))}
              />
            ) : (
              <ConversationBar conversation={conversation} onBack={showList} />
            )}

            <div className={classes.messages} {...handlers}>
              <MessageList<MaterialMessage>
                key={active}
                messages={messages}
                renderMessage={renderMessage}
                selectedIds={selected}
                onSelectionChange={setSelected}
                currentUserId={me.id}
                scrollToMessageRef={scrollToMessage}
                announceRef={announce}
                typing={typist && typingIn.includes(active) ? [typist] : []}
                emptySection={
                  <>
                    <Text fw={600}>{text.noMessages}</Text>
                    <Text size="sm" c="dimmed">
                      {text.noMessagesHint(conversation.title)}
                    </Text>
                  </>
                }
              />
            </div>

            <MaterialComposer
              input={input}
              value={draft.text}
              onChange={(value) => setDraft({ text: value })}
              files={draft.files}
              onFilesChange={(files) => setDraft({ files })}
              replyTo={draft.replyTo}
              onReplyCancel={() => setDraft({ replyTo: null })}
              onSend={send}
              onSendText={(value) => send({ text: value, files: [] })}
              suggestions={selecting ? undefined : suggestionsOf(messages.at(-1))}
            />
          </div>
        </AppShell.Main>

        <Modal
          opened={starting}
          onClose={() => setStarting(false)}
          onExitTransitionEnd={() => {
            const untouched = [opener.current, document.body].includes(document.activeElement);

            if (started.current && untouched) {
              input.current?.focus();
            }

            started.current = false;
          }}
          title={text.newConversation}
          closeButtonProps={{ 'aria-label': text.close }}
          radius={28}
        >
          <Select
            data-autofocus
            label={text.to}
            placeholder={text.toPlaceholder}
            nothingFoundMessage={text.nobodyFound}
            data={contacts.map((person) => ({ value: person.id, label: person.name }))}
            value={null}
            onChange={(id) => id && start(id)}
            searchable
          />
        </Modal>

        <Modal
          opened={confirming}
          onClose={() => setConfirming(false)}
          title={text.deleteTitle(picked.length)}
          withCloseButton={false}
          radius={28}
          size="sm"
          centered
        >
          <Text size="sm">{text.deleteDescription(picked.length)}</Text>
          <Group justify="flex-end" mt="lg" gap="xs">
            <Button variant="subtle" onClick={() => setConfirming(false)}>
              {text.cancel}
            </Button>
            <Button variant="subtle" data-autofocus onClick={remove}>
              {text.delete}
            </Button>
          </Group>
        </Modal>
      </AppShell>
    </MantineThemeProvider>
  );
}

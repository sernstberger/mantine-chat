import {
  ActionIcon,
  AppShell,
  Badge,
  Button,
  Group,
  Menu,
  MultiSelect,
  Persona,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { Lightbox } from '@mantine/lightbox';
import {
  IconChevronLeft,
  IconEdit,
  IconMail,
  IconMailOpened,
  IconSearch,
} from '@tabler/icons-react';
import {
  ChatConversation,
  ChatMessage,
  ChatReply,
  Composer,
  ComposerSendPayload,
  ConversationList,
  Message,
  MessageList,
  MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  contacts,
  conversations as initialConversations,
  DEMO_TIME_ZONE,
  me,
  mediaSlides,
  threads as initialThreads,
  toggleReaction,
  editText,
  replyTo,
  threadReplies,
  threadSummary,
} from '../data';
import classes from './Messenger.module.css';
import { ThreadPanel } from './ThreadPanel';
import { useListScreen } from './use-list-screen';
import { VoiceMessage } from './VoiceMessage';

interface MessengerProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

/** `id` of the row shown while a new message is written */
const DRAFT = 'draft';

const emojiData = emojiMartAdapter(data);
const DELIVERY_MS = 900;
const TYPING_AFTER_MS = 700;
const REPLY_AFTER_MS = 2600;
const REPLIES = ['Sounds good!', 'Got it, thanks.', 'Let me check and get back to you.'];

export function Messenger({ headerSection }: MessengerProps) {
  const { listOpen, showThread, showList } = useListScreen();
  const [active, setActive] = useState('maya');
  const [query, setQuery] = useState('');
  const [conversations, setConversations] = useState(initialConversations);
  const [threads, setThreads] = useState(initialThreads);
  // People picked in the To field while a new message is written; `null` when none is
  const [to, setTo] = useState<string[] | null>(null);
  const [toSearch, setToSearch] = useState('');
  const [unread, setUnread] = useState<Record<string, number>>(() =>
    Object.fromEntries(initialConversations.map((item) => [item.id, item.unreadCount ?? 0]))
  );
  // Conversations whose other person is typing a reply
  const [typingIn, setTypingIn] = useState<string[]>([]);
  const open = useRef<string | undefined>(undefined);
  // The messages on screen: the image viewer steps through their images
  const shownMessages = useRef<ChatMessage[]>([]);
  // `id` of the first message that was unread when the conversation was opened
  const [unreadFrom, setUnreadFrom] = useState<string>();
  // Unsent text and files of each conversation, kept while another one is open
  const [drafts, setDrafts] = useState<
    Record<string, { text: string; files: File[]; replyTo?: ChatReply | null }>
  >({});
  const input = useRef<HTMLTextAreaElement>(null);
  const scrollToMessage = useRef<(messageId: string) => void>(null);
  const [replies, setReplies] = useState(threadReplies);
  const [threadId, setThreadId] = useState<string | null>(null);
  // The row of each conversation follows its last message
  const list = conversations.map((item) => {
    const last = threads[item.id].at(-1)!;
    const body =
      (last.deleted ? 'Message deleted' : undefined) ??
      last.parts.find((part) => part.type === 'text')?.text ??
      last.parts.find((part) => part.type === 'file')?.name;
    const sender =
      last.author?.id === me.id
        ? 'You: '
        : item.participants
          ? `${last.author?.name.split(' ')[0]}: `
          : '';
    const unsent = item.id === active && !to ? undefined : drafts[item.id];
    return {
      ...item,
      draft: unsent?.text || unsent?.files[0]?.name,
      preview: `${sender}${body}`,
      lastMessageAt: last.createdAt,
      unreadCount: unread[item.id],
    };
  });
  const recipients = contacts.filter((person) => to?.includes(person.id));
  // The conversation these people already have: its history shows while the message is written
  const existing =
    recipients.length === 1
      ? list.find((item) => item.id === recipients[0].id)
      : list.find(
          (item) =>
            item.participants?.length === recipients.length + 1 &&
            recipients.every((person) => item.participants!.includes(person))
        );
  const conversation = to ? existing : list.find((item) => item.id === active)!;
  const stored = conversation ? threads[conversation.id] : [];
  // The summary under a message follows the replies in its thread
  const messages = useMemo(
    () =>
      stored.map((item) =>
        replies[item.id] ? { ...item, thread: threadSummary(replies[item.id]) } : item
      ),
    [stored, replies]
  );
  const threadParent = messages.find((item) => item.id === threadId);
  const draftId = conversation?.id ?? DRAFT;
  const draft = drafts[draftId] ?? { text: '', files: [] };
  const setDraft = (change: Partial<typeof draft>) =>
    setDrafts((current) => ({
      ...current,
      [draftId]: { ...(current[draftId] ?? { text: '', files: [] }), ...change },
    }));
  const otherUnread = list
    .filter((item) => item.id !== conversation?.id && !item.muted)
    .reduce((total, item) => total + (item.unreadCount ?? 0), 0);
  const people = conversation?.participants?.map((person) => person.name).join(', ');
  const firstNames = recipients.map((person) => person.name.split(' ')[0]).join(', ');
  const shown = list.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const updateMessage = (conversationId: string, id: string, change: Partial<ChatMessage>) =>
    setThreads((current) => ({
      ...current,
      [conversationId]: current[conversationId].map((item) =>
        item.id === id ? { ...item, ...change } : item
      ),
    }));
  const conversationId = conversation?.id;
  open.current = conversationId;
  shownMessages.current = messages;
  const typist = contacts.find((person) => person.id === conversationId);

  // In a real app the typing signal and the reply come from the server
  const simulateReply = (id: string) => {
    const person = contacts.find((item) => item.id === id);

    if (!person) {
      return;
    }

    setTimeout(() => setTypingIn((current) => [...current, id]), TYPING_AFTER_MS);
    setTimeout(() => {
      setTypingIn((current) => current.filter((item) => item !== id));
      setThreads((current) => ({
        ...current,
        [id]: [
          ...current[id],
          {
            id: `reply-${current[id].length}`,
            role: 'user',
            author: person,
            createdAt: new Date(),
            parts: [{ type: 'text', text: REPLIES[current[id].length % REPLIES.length] }],
          },
        ],
      }));
      setUnread((current) => ({ ...current, [id]: open.current === id ? 0 : current[id] + 1 }));
    }, REPLY_AFTER_MS);
  };

  const renderMessage = useCallback(
    (message: ChatMessage, { previous, afterDivider }: MessageListItemContext) => (
      <Message
        message={message}
        own={message.author?.id === me.id}
        continued={!afterDivider && previous?.author?.id === message.author?.id}
        withTime={false}
        timeZone={DEMO_TIME_ZONE}
        // A real app sends the message again; here the second try always arrives
        onRetry={({ id }) => {
          updateMessage(conversationId!, id, { status: 'sending' });
          setTimeout(
            () => updateMessage(conversationId!, id, { status: 'delivered' }),
            DELIVERY_MS
          );
        }}
        onQuoteClick={(id) => scrollToMessage.current?.(id)}
        // An audio file shows as a voice message with a waveform; other parts keep their default
        renderPart={(part) =>
          part.type === 'file' && part.mediaType?.startsWith('audio/') ? (
            <VoiceMessage part={part} />
          ) : undefined
        }
        onMediaClick={(part) => Lightbox.open(mediaSlides(shownMessages.current, part))}
        currentUserId={me.id}
        emojiData={emojiData}
        onReact={({ id, reactions }, emoji) =>
          updateMessage(conversationId!, id, { reactions: toggleReaction(reactions, emoji, me) })
        }
        withCopyButton
        onOpenThread={({ id }) => setThreadId(id)}
        onReply={(item) => setDraft({ replyTo: replyTo(item) })}
        onEdit={(item, text) => updateMessage(conversationId!, item.id, editText(item, text))}
        // A real app may ask first; a deleted message stays in the thread as a note
        onDelete={({ id }) => updateMessage(conversationId!, id, { deleted: true })}
      />
    ),
    [conversationId]
  );

  const select = (id: string) => {
    if (id !== DRAFT) {
      const count = unread[id] ?? 0;
      const firstUnread = threads[id]?.at(-count);
      setTo(null);
      setActive(id);
      // A conversation marked as unread by hand may end with a message of your own: no line above that
      setUnreadFrom(count > 0 && firstUnread?.author?.id !== me.id ? firstUnread?.id : undefined);
      setUnread((current) => ({ ...current, [id]: 0 }));
    }

    showThread();
    input.current?.focus();
  };

  const startDraft = () => {
    setTo((current) => current ?? []);
    setToSearch('');
    showThread();
  };

  const send = ({ text, files, replyTo: answered }: ComposerSendPayload) => {
    const target: ChatConversation =
      conversation ??
      (recipients.length === 1
        ? { id: recipients[0].id, title: recipients[0].name }
        : {
            id: `group-${conversations.length}`,
            title: firstNames,
            participants: [...recipients, me],
          });

    if (!conversation) {
      setConversations((current) => [target, ...current]);
    }

    setThreads((current) => ({
      ...current,
      [target.id]: [
        ...(current[target.id] ?? []),
        {
          id: `new-${(current[target.id] ?? []).length}`,
          role: 'user',
          author: me,
          createdAt: new Date(),
          status: 'sent',
          replyTo: answered,
          // A real app uploads each file and uses the url the server returns
          parts: [
            ...(text ? [{ type: 'text', text } as const] : []),
            ...files.map(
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
        },
      ],
    }));
    setDraft({ replyTo: null });
    select(target.id);
    simulateReply(target.id);
  };

  const sendReply = ({ text }: ComposerSendPayload, alsoToConversation: boolean) => {
    const parent = threadParent!;
    const reply: ChatMessage = {
      id: `${parent.id}-reply-${replies[parent.id].length}`,
      role: 'user',
      author: me,
      createdAt: new Date(),
      parts: [{ type: 'text', text }],
    };
    setReplies((current) => ({ ...current, [parent.id]: [...current[parent.id], reply] }));

    if (alsoToConversation) {
      setThreads((current) => ({
        ...current,
        [conversationId!]: [
          ...current[conversationId!],
          { ...reply, status: 'sent', replyTo: replyTo(parent) },
        ],
      }));
    }
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 320, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
      aside={{
        width: 360,
        breakpoint: 'sm',
        collapsed: { mobile: !threadParent, desktop: !threadParent },
      }}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={1} size="h4">
            Messenger
          </Title>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar>
        <AppShell.Section grow component={ScrollArea}>
          <ConversationList
            conversations={
              to
                ? [{ id: DRAFT, title: 'New message', preview: firstNames || undefined }, ...shown]
                : shown
            }
            value={to ? DRAFT : active}
            onChange={select}
            timeZone={DEMO_TIME_ZONE}
            labels={{ empty: 'No conversations match' }}
            // As in iOS Messages, an open conversation that is marked as unread stays open, and is read when it is opened again
            renderMenu={({ id, unreadCount }) =>
              id === DRAFT ? null : unreadCount ? (
                <Menu.Item
                  leftSection={<IconMailOpened size={16} />}
                  onClick={() => setUnread((current) => ({ ...current, [id]: 0 }))}
                >
                  Mark as read
                </Menu.Item>
              ) : (
                <Menu.Item
                  leftSection={<IconMail size={16} />}
                  onClick={() => setUnread((current) => ({ ...current, [id]: 1 }))}
                >
                  Mark as unread
                </Menu.Item>
              )
            }
            searchSection={
              <Group gap="xs" wrap="nowrap">
                <TextInput
                  flex={1}
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  leftSection={<IconSearch size={16} />}
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
                <Tooltip label="New message">
                  <ActionIcon
                    variant="default"
                    size="input-sm"
                    aria-label="New message"
                    onClick={startDraft}
                  >
                    <IconEdit size={18} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            }
          />
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main
        className={classes.main}
        // On a phone the list covers the thread: keep the thread away from the keyboard and screen readers
        display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        // The first Escape closes the suggestions, the next one drops the new message
        onKeyDown={(event) => {
          if (to && event.key === 'Escape') {
            toSearch ? setToSearch('') : setTo(null);
          }
        }}
      >
        {to ? (
          <div className={classes.contact}>
            <Group px="md" h={56} justify="space-between">
              <Text component="h2" size="sm" fw={600}>
                New message
              </Text>
              <Button
                variant="subtle"
                size="compact-sm"
                onClick={() => {
                  setTo(null);
                  showList();
                }}
              >
                Cancel
              </Button>
            </Group>
            <MultiSelect
              autoFocus
              variant="unstyled"
              px="md"
              pb={6}
              aria-label="To"
              leftSection={<Text c="dimmed">To:</Text>}
              leftSectionWidth={36}
              leftSectionPointerEvents="none"
              data={contacts.map((person) => ({ value: person.id, label: person.name }))}
              value={to}
              onChange={setTo}
              searchable
              searchValue={toSearch}
              onSearchChange={setToSearch}
              // As in iOS Messages, suggestions show only while a name is typed
              dropdownOpened={toSearch.trim().length > 0}
              rightSection={<span />}
              placeholder={to.length > 0 ? undefined : 'Type a name'}
              hidePickedOptions
              nothingFoundMessage="Nobody found"
            />
          </div>
        ) : (
          <Group px="md" h={56} gap="xs" wrap="nowrap" className={classes.contact}>
            <Button
              hiddenFrom="sm"
              variant="subtle"
              size="compact-md"
              px={4}
              leftSection={<IconChevronLeft size={20} />}
              aria-label={
                otherUnread > 0 ? `Conversations, ${otherUnread} unread` : 'Conversations'
              }
              onClick={showList}
            >
              {otherUnread > 0 && (
                <Badge size="sm" circle={otherUnread < 10}>
                  {otherUnread}
                </Badge>
              )}
            </Button>
            <Persona size="sm" name={conversation!.title}>
              <Persona.Avatar src={conversation!.avatar} />
              <Persona.Presence presence={conversation!.presence} />
              <Persona.Text component="h2" m={0}>
                {conversation!.title}
              </Persona.Text>
              {people && <Persona.Text level={2}>{people}</Persona.Text>}
            </Persona>
          </Group>
        )}

        {messages.length > 0 ? (
          <MessageList
            key={conversation!.id}
            className={classes.messages}
            messages={messages}
            renderMessage={renderMessage}
            currentUserId={me.id}
            timeZone={DEMO_TIME_ZONE}
            withTimeDividers
            unreadFrom={unreadFrom}
            scrollToMessageRef={scrollToMessage}
            typing={typist && typingIn.includes(typist.id) ? [typist] : []}
          />
        ) : (
          <Stack className={classes.messages} align="center" justify="center" gap={4} p="md">
            <Text fw={600}>No messages yet</Text>
            <Text size="sm" c="dimmed" ta="center">
              {recipients.length > 0
                ? `Write the first message to ${firstNames}.`
                : 'Add the people to write to.'}
            </Text>
          </Stack>
        )}

        <div className={classes.composer}>
          <Composer
            value={draft.text}
            onChange={(text) => setDraft({ text })}
            files={draft.files}
            onFilesChange={(files) => setDraft({ files })}
            replyTo={draft.replyTo}
            onCancelReply={() => setDraft({ replyTo: null })}
            onSend={send}
            inputRef={input}
            disabled={to?.length === 0}
            withAttachments
            maxSize={10 * 1024 ** 2}
            maxFiles={5}
          />
        </div>
      </AppShell.Main>

      <ThreadPanel
        parent={threadParent}
        replies={threadId ? (replies[threadId] ?? []) : []}
        conversation={conversation?.title ?? ''}
        onSend={sendReply}
        onClose={() => setThreadId(null)}
      />
      <Lightbox.Provider withZoom withThumbnails />
    </AppShell>
  );
}

import { AppShell, Group, Stack, Text, Title } from '@mantine/core';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { useDidUpdate } from '@mantine/hooks';
import { Lightbox } from '@mantine/lightbox';
import {
  ChatConversation,
  ChatMessage,
  ChatReply,
  Composer,
  ComposerSendPayload,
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
import { conversationRows, conversationSections, newMessage } from './messenger-data';
import classes from './Messenger.module.css';
import { ConversationHeader, NewMessageHeader } from './MessengerHeader';
import { DRAFT, MessengerNavbar } from './MessengerNavbar';
import { ThreadPanel } from './ThreadPanel';
import { useListScreen } from './use-list-screen';
import { VoiceMessage } from './VoiceMessage';

interface MessengerProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

const emojiData = emojiMartAdapter(data);
const DELIVERY_MS = 900;
const TYPING_AFTER_MS = 700;
const REPLY_AFTER_MS = 2600;
const REPLIES = ['Sounds good!', 'Got it, thanks.', 'Let me check and get back to you.'];

export function Messenger({ headerSection }: MessengerProps) {
  const { listOpen, listHidden, showThread, showList } = useListScreen();
  const navbar = useRef<HTMLDivElement>(null);
  // The text box when a search hides the row
  // A search can hide the open row; on a phone the text box hides with the thread: the search box is left
  const focusOpenRow = () =>
    (
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"]') ??
      (input.current?.checkVisibility() ? input.current : navbar.current?.querySelector('input'))
    )?.focus();
  // Back from a conversation on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      focusOpenRow();
    } else if (to?.length !== 0) {
      // Only now is the thread on screen: focus in the press that opened it found it hidden; a new message starts in To
      input.current?.focus();
    }
  }, [listOpen]);
  // Set while a new message is dropped: its fields go away, and focus goes to the open conversation
  const dropping = useRef(false);
  const [active, setActive] = useState('maya');
  const [query, setQuery] = useState('');
  const [pinned, setPinned] = useState(['maya']);
  const [conversations, setConversations] = useState(initialConversations);
  const [threads, setThreads] = useState(initialThreads);
  // People picked in the To field while a new message is written; `null` when none is
  const [to, setTo] = useState<string[] | null>(null);
  const [toSearch, setToSearch] = useState('');
  const dropDraft = () => {
    dropping.current = true;
    setTo(null);
  };
  useDidUpdate(() => {
    if (dropping.current) {
      dropping.current = false;
      focusOpenRow();
    }
  }, [to]);
  const [unread, setUnread] = useState<Record<string, number>>(() =>
    Object.fromEntries(initialConversations.map((item) => [item.id, Number(item.unread ?? 0)]))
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
  const list = conversationRows(conversations, threads, unread, (id) =>
    id === active && !to ? undefined : drafts[id]
  );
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
    .reduce((total, item) => total + Number(item.unread ?? 0), 0);
  const firstNames = recipients.map((person) => person.name.split(' ')[0]).join(', ');
  const sections = conversationSections(
    list.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase())),
    pinned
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
        timeDisplay="never"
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
        onThreadOpen={({ id }) => setThreadId(id)}
        onReply={(item) => setDraft({ replyTo: replyTo(item) })}
        onEdit={(item, text) => updateMessage(conversationId!, item.id, editText(item, text))}
        // A deleted message stays in the thread as a note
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

  const send = (payload: ComposerSendPayload) => {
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
        newMessage(`new-${(current[target.id] ?? []).length}`, payload),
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
      className={classes.shell}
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

      <MessengerNavbar
        ref={navbar}
        inert={listHidden}
        conversations={
          to
            ? [{ id: DRAFT, title: 'New message', preview: firstNames || undefined }, ...sections]
            : sections
        }
        pinned={pinned}
        onPin={(id, pin) =>
          setPinned((current) => (pin ? [...current, id] : current.filter((item) => item !== id)))
        }
        value={to ? DRAFT : active}
        onChange={select}
        query={query}
        onQueryChange={setQuery}
        onNewMessage={startDraft}
        onMarkUnread={(id, count) => setUnread((current) => ({ ...current, [id]: count }))}
      />

      <AppShell.Main
        className={classes.main}
        // On a phone the list covers the thread: keep the thread away from the keyboard and screen readers
        display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        // The first Escape closes the suggestions, the next one drops the new message
        onKeyDown={(event) => {
          if (to && event.key === 'Escape') {
            toSearch ? setToSearch('') : dropDraft();
          }
        }}
      >
        {to ? (
          <NewMessageHeader
            to={to}
            onChange={setTo}
            search={toSearch}
            onSearchChange={setToSearch}
            onCancel={() => {
              dropDraft();
              showList();
            }}
          />
        ) : (
          <ConversationHeader
            conversation={conversation!}
            otherUnread={otherUnread}
            onBack={showList}
          />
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
            onReplyCancel={() => setDraft({ replyTo: null })}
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

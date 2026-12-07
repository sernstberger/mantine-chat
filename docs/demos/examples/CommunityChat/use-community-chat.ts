import type { ChatMessage, ChatReply, ComposerSendPayload } from 'mantine-chat';
import { useEffect, useMemo, useRef, useState } from 'react';
import { editText, toggleReaction } from '../../data';
import {
  answers,
  chatter,
  initialChannels,
  initialMessages,
  initialReplies,
  initialThreadUnread,
  me,
  Member,
  mentionsMe,
  quoteOf,
  threadSummary,
} from './community-chat-data';

type Store = Record<string, ChatMessage[]>;

/** What a message of the community chat can do; the functions stay the same between renders */
export interface CommunityChatActions {
  react: (message: ChatMessage, emoji: string) => void;
  edit: (message: ChatMessage, text: string) => void;
  remove: (message: ChatMessage) => void;
  reply: (message: ChatMessage) => void;
  openThread: (message: ChatMessage) => void;
}

const TYPING_AFTER_MS = 700;
const ANSWER_AFTER_MS = 2600;
const CHATTER_EVERY_MS = 900;

let sequence = 0;

const newMessage = (author: Member, body: string, files: File[] = []): ChatMessage => ({
  id: `new-${++sequence}`,
  role: 'user',
  author,
  createdAt: new Date(),
  parts: [
    ...(body ? [{ type: 'text', text: body } as const] : []),
    ...files.map(
      (file) =>
        ({
          type: 'file',
          name: file.name,
          url: URL.createObjectURL(file),
          mediaType: file.type,
          size: file.size,
        }) as const
    ),
  ],
});

/** Changes one message wherever it is kept, in a channel or in a thread; `null` removes it */
const change =
  (id: string, to: (message: ChatMessage) => ChatMessage | null) =>
  (store: Store): Store =>
    Object.fromEntries(
      Object.entries(store).map(([key, list]) => [
        key,
        list.flatMap((item) => (item.id === id ? (to(item) ?? []) : item)),
      ])
    );

const append = (key: string, message: ChatMessage) => (store: Store) => ({
  ...store,
  [key]: [...(store[key] ?? []), message],
});

/** The state of the community chat. A real app keeps it on a server; here it lives in the page */
export function useCommunityChat() {
  const [channels, setChannels] = useState(initialChannels);
  const [messages, setMessages] = useState<Store>(initialMessages);
  const [replies, setReplies] = useState<Store>(initialReplies);
  const [threadUnread, setThreadUnread] = useState(initialThreadUnread);
  const [active, setActive] = useState('general');
  // `id` of the first message that was unread when the channel was opened
  const [unreadFrom, setUnreadFrom] = useState<string>();
  const [threadId, setThreadId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<ChatReply | null>(null);
  // Who is typing, by channel
  const [typing, setTyping] = useState<Record<string, Member | undefined>>({});
  const open = useRef(active);
  open.current = active;
  const answered = useRef<Record<string, number>>({});
  const chatterStarted = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const channel = channels.find((item) => item.id === active)!;
  const stored = messages[active];
  // The summary under a message follows the replies in its thread
  const shown = useMemo(
    () =>
      stored.map((item) =>
        replies[item.id]?.length
          ? { ...item, thread: threadSummary(replies[item.id], threadUnread[item.id]) }
          : item
      ),
    [stored, replies, threadUnread]
  );
  const threadParent = stored.find((item) => item.id === threadId);

  const actions = useMemo<CommunityChatActions>(() => {
    const update = (id: string, to: (message: ChatMessage) => ChatMessage | null) => {
      setMessages(change(id, to));
      setReplies(change(id, to));
    };

    return {
      react: ({ id }, emoji) =>
        update(id, (item) => ({ ...item, reactions: toggleReaction(item.reactions, emoji, me) })),
      edit: ({ id }, body) => update(id, (item) => ({ ...item, ...editText(item, body) })),
      remove: ({ id }) => {
        update(id, () => null);
        setThreadId((current) => (current === id ? null : current));
        setReplyTo((current) => (current?.id === id ? null : current));
      },
      reply: (message) => setReplyTo(quoteOf(message)),
      openThread: ({ id }) => {
        setThreadId(id);
        setThreadUnread((current) => ({ ...current, [id]: 0 }));
      },
    };
  }, []);

  /** A message of someone else arrives: a channel that is not open turns unread */
  const receive = (channelId: string, author: Member, body: string) => {
    const message = newMessage(author, body);
    setMessages(append(channelId, message));

    if (open.current !== channelId) {
      setChannels((current) =>
        current.map((item) =>
          item.id === channelId
            ? {
                ...item,
                unread: (item.unread ?? 0) + 1,
                mentions: (item.mentions ?? 0) + (mentionsMe(message) ? 1 : 0),
              }
            : item
        )
      );
    }
  };

  const select = (id: string) => {
    const next = channels.find((item) => item.id === id)!;
    setUnreadFrom(next.unread ? messages[id].at(-next.unread)?.id : undefined);
    setChannels((current) =>
      current.map((item) => (item.id === id ? { ...item, unread: 0, mentions: 0 } : item))
    );
    setActive(id);
    setThreadId(null);
    setReplyTo(null);

    if (next.busy && !chatterStarted.current) {
      chatterStarted.current = true;
      chatter.forEach((line, index) => {
        const at = CHATTER_EVERY_MS * (index + 1);
        later(() => setTyping((current) => ({ ...current, [id]: line.author })), at - 500);
        later(() => {
          setTyping((current) => ({ ...current, [id]: undefined }));
          receive(id, line.author, line.text);
        }, at);
      });
    }
  };

  const send = ({ text: body, files }: ComposerSendPayload) => {
    const channelId = active;
    setMessages(
      append(channelId, { ...newMessage(me, body, files), replyTo: replyTo ?? undefined })
    );
    setReplyTo(null);
    setUnreadFrom(undefined);
    const index = answered.current[channelId] ?? 0;
    const answer = answers[channelId]?.[index];

    if (answer) {
      answered.current[channelId] = index + 1;
      later(
        () => setTyping((current) => ({ ...current, [channelId]: answer.author })),
        TYPING_AFTER_MS
      );
      later(() => {
        setTyping((current) => ({ ...current, [channelId]: undefined }));
        receive(channelId, answer.author, answer.text);
      }, ANSWER_AFTER_MS);
    }
  };

  const sendReply = ({ text: body, files }: ComposerSendPayload) =>
    setReplies(append(threadParent!.id, newMessage(me, body, files)));

  return {
    channels,
    channel,
    messages: shown,
    unreadFrom,
    typing: typing[active],
    replyTo,
    cancelReply: () => setReplyTo(null),
    threadParent,
    threadReplies: threadId ? (replies[threadId] ?? []) : [],
    closeThread: () => setThreadId(null),
    actions,
    select,
    send,
    sendReply,
  };
}

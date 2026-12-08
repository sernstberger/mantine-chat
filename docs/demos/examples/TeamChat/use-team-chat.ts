import type { ChatUser, ComposerSendPayload } from 'mantine-chat';
import { useEffect, useMemo, useRef, useState } from 'react';
import { editText, toggleReaction } from '../../data';
import {
  answers,
  channelLabel,
  chatter,
  initialChannels,
  initialMessages,
  initialReplies,
  initialThreadUnread,
  me,
  mentionsMe,
  quoteOf,
  TeamMessage,
  threadSummary,
} from './team-chat-data';
import { text } from './team-chat-text';

type Store = Record<string, TeamMessage[]>;

/** What a message of the team chat can do; the functions stay the same between renders */
export interface TeamChatActions {
  react: (message: TeamMessage, emoji: string) => void;
  edit: (message: TeamMessage, text: string) => void;
  remove: (message: TeamMessage) => void;
  openThread: (message: TeamMessage) => void;
  share: (message: TeamMessage) => void;
  togglePin: (message: TeamMessage) => void;
  copyLink: (message: TeamMessage) => void;
}

const TYPING_AFTER_MS = 700;
const ANSWER_AFTER_MS = 2600;
const CHATTER_EVERY_MS = 1500;
const TOAST_MS = 3000;

let sequence = 0;

const newMessage = (author: ChatUser, body: string, files: File[] = []): TeamMessage => ({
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
  (id: string, to: (message: TeamMessage) => TeamMessage | null) =>
  (store: Store): Store =>
    Object.fromEntries(
      Object.entries(store).map(([key, list]) => [
        key,
        list.flatMap((item) => (item.id === id ? (to(item) ?? []) : item)),
      ])
    );

const append = (key: string, message: TeamMessage) => (store: Store) => ({
  ...store,
  [key]: [...(store[key] ?? []), message],
});

/** The state of the team chat. A real app keeps it on a server; here it lives in the page */
export function useTeamChat() {
  const [channels, setChannels] = useState(initialChannels);
  const [messages, setMessages] = useState<Store>(initialMessages);
  const [replies, setReplies] = useState<Store>(initialReplies);
  const [threadUnread, setThreadUnread] = useState(initialThreadUnread);
  const [active, setActive] = useState('launch');
  // `id` of the first message that was unread when the channel was opened
  const [unreadFrom, setUnreadFrom] = useState<string>();
  const [threadId, setThreadId] = useState<string | null>(null);
  const [sharing, setSharing] = useState<TeamMessage | null>(null);
  const [toast, setToast] = useState('');
  // Who is typing, by channel
  const [typing, setTyping] = useState<Record<string, ChatUser | undefined>>({});
  const open = useRef(active);
  open.current = active;
  const answered = useRef<Record<string, number>>({});
  const chatterStarted = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const timer = setTimeout(() => setToast(''), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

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

  const update = (id: string, to: (message: TeamMessage) => TeamMessage | null) => {
    setMessages(change(id, to));
    setReplies(change(id, to));
  };

  const actions = useMemo<TeamChatActions>(
    () => ({
      react: ({ id }, emoji) =>
        update(id, (item) => ({ ...item, reactions: toggleReaction(item.reactions, emoji, me) })),
      edit: ({ id }, body) =>
        update(id, (item) => {
          const { parts, edited } = editText(item, body);
          return { ...item, parts: parts!, edited };
        }),
      remove: ({ id }) => {
        update(id, () => null);
        setThreadId((current) => (current === id ? null : current));
      },
      openThread: ({ id }) => {
        setThreadId(id);
        setThreadUnread((current) => ({ ...current, [id]: 0 }));
      },
      share: setSharing,
      togglePin: ({ id }) =>
        update(id, (item) => ({ ...item, payload: { pinned: !item.payload?.pinned } })),
      copyLink: ({ id }) => {
        const { origin, pathname } = window.location;
        navigator.clipboard?.writeText(`${origin}${pathname}?message=${id}`);
        setToast(text.linkCopied);
      },
    }),
    []
  );

  /** A message of someone else arrives: a channel that is not open turns unread */
  const receive = (channelId: string, author: ChatUser, body: string) => {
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

    if (next.busy && !chatterStarted.current) {
      chatterStarted.current = true;
      chatter.forEach((line, index) =>
        later(() => receive(id, line.author, line.text), CHATTER_EVERY_MS * (index + 1))
      );
    }
  };

  const send = ({ text: body, files }: ComposerSendPayload) => {
    const channelId = active;
    setMessages(append(channelId, newMessage(me, body, files)));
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

  const sendReply = ({ text: body, files }: ComposerSendPayload, alsoToChannel: boolean) => {
    const parent = threadParent!;
    const reply = newMessage(me, body, files);
    setReplies(append(parent.id, reply));

    if (alsoToChannel) {
      setMessages(
        append(active, { ...reply, id: `${reply.id}-channel`, replyTo: quoteOf(parent) })
      );
    }
  };

  const shareTo = (channelId: string, note: string) => {
    const target = channels.find((item) => item.id === channelId)!;
    setMessages(
      append(channelId, {
        ...newMessage(me, note || text.sharedFrom(channelLabel(channel))),
        replyTo: quoteOf(sharing!),
      })
    );
    setSharing(null);
    setToast(text.shared(channelLabel(target)));
  };

  const toggleStar = () =>
    setChannels((current) =>
      current.map((item) => (item.id === active ? { ...item, starred: !item.starred } : item))
    );

  return {
    channels,
    channel,
    messages: shown,
    unreadFrom,
    typing: typing[active],
    threadParent,
    threadReplies: threadId ? (replies[threadId] ?? []) : [],
    closeThread: () => setThreadId(null),
    sharing,
    cancelShare: () => setSharing(null),
    shareTo,
    toast,
    actions,
    select,
    send,
    sendReply,
    toggleStar,
  };
}

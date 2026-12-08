import { useInterval, useTimeout } from '@mantine/hooks';
import type { ChatMessage, ComposerSendPayload } from 'mantine-chat';
import { useMemo, useRef, useState } from 'react';
import { toggleReaction } from '../../data';
import { feedMessage, HISTORY_SIZE, historyPage, me } from './live-chat.data';

export interface UseLiveChatOptions {
  /** Milliseconds between two messages of the simulated room */
  feedInterval: number;

  /** The room starts paused, so it can be read */
  defaultPaused: boolean;
}

/** A page of earlier messages takes this long to come from the simulated server */
const LOAD_OLDER_MS = 600;

const indexOf = (message: ChatMessage) => Number(message.id.slice(1));

/** The state of the room. A real app gets messages from a server; here a timer brings them */
export function useLiveChat({ feedInterval, defaultPaused }: UseLiveChatOptions) {
  const [messages, setMessages] = useState(() => historyPage(HISTORY_SIZE));
  const [loadingOlder, setLoadingOlder] = useState(false);
  const fed = useRef(0);
  const sent = useRef(0);

  const feed = useInterval(
    () => {
      fed.current += 1;
      setMessages((current) => [...current, feedMessage(fed.current)]);
    },
    feedInterval,
    { autoInvoke: !defaultPaused }
  );

  const older = useTimeout(() => {
    setMessages((current) => [...historyPage(indexOf(current[0])), ...current]);
    setLoadingOlder(false);
  }, LOAD_OLDER_MS);

  const react = useMemo(
    () => (message: ChatMessage, emoji: string) =>
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id
            ? { ...item, reactions: toggleReaction(item.reactions, emoji, me) }
            : item
        )
      ),
    []
  );

  const send = ({ text }: ComposerSendPayload) => {
    sent.current += 1;
    setMessages((current) => [
      ...current,
      {
        id: `me${sent.current}`,
        role: 'user',
        author: me,
        createdAt: new Date(),
        parts: [{ type: 'text', text }],
      },
    ]);
  };

  return {
    messages,
    hasOlder: messages[0].id !== 'h0',
    loadingOlder,
    loadOlder: () => {
      setLoadingOlder(true);
      older.start();
    },
    paused: !feed.active,
    togglePaused: feed.toggle,
    react,
    send,
  };
}

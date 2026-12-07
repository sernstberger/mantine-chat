import type { ChatConversation, ChatMessage, ChatUser } from 'mantine-chat';
import { useEffect, useRef, useState } from 'react';
import {
  bot,
  INVOICE,
  invoiceThread,
  me,
  NEW,
  ownMessage,
  sam,
  script,
} from './support-widget.data';
import { TEXT } from './support-widget.text';

/** Where the new conversation is: with the bot until the email is given, then with a person */
type Step = 'idle' | 'topic' | 'email' | 'agent' | 'closed';

const TYPING_AFTER_MS = 500;
const REPLY_AFTER_MS = 1900;

const withoutStatus = (messages: ChatMessage[]) =>
  messages.map((item) => (item.status ? { ...item, status: undefined } : item));

const lastOwnRead = (messages: ChatMessage[]) =>
  messages.map((item) =>
    item.status === 'delivered' ? { ...item, status: 'read' as const } : item
  );

function row(id: string, title: string, messages: ChatMessage[], unread: number): ChatConversation {
  const last = messages.findLast((item) => item.role !== 'system')!;
  const words = last.parts.find((part) => part.type === 'text')?.text;
  const sender = last.author?.id === me.id ? TEXT.you : last.author?.name.split(' ')[0];

  return {
    id,
    title,
    preview: `${sender}: ${words ?? last.parts.find((part) => part.type === 'file')?.name}`,
    lastMessageAt: last.createdAt,
    unreadCount: unread,
  };
}

/**
 * The state of the example and its script. In a real app the messages, the typing signal and the
 * handoff come from the server. `isWatching` says whether the reader has a conversation in view
 */
export function useSupportChat(isWatching: (id: string) => boolean) {
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>({
    [INVOICE]: invoiceThread,
  });
  const [unread, setUnread] = useState<Record<string, number>>({ [INVOICE]: 1 });
  const [typingIn, setTypingIn] = useState<string | null>(null);
  const [step, setStep] = useState<Step>('idle');
  const [topic, setTopic] = useState<string>(TEXT.newConversation);
  const watching = useRef(isWatching);
  watching.current = isWatching;
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const change = (id: string, update: (messages: ChatMessage[]) => ChatMessage[]) =>
    setThreads((current) => ({ ...current, [id]: update(current[id] ?? []) }));

  const respond = (id: string, messages: () => ChatMessage[]) => {
    timers.current.push(
      window.setTimeout(() => {
        change(id, lastOwnRead);
        setTypingIn(id);
      }, TYPING_AFTER_MS),
      window.setTimeout(() => {
        const arrived = messages();
        setTypingIn(null);
        change(id, (current) => [...current, ...arrived]);

        if (!watching.current(id)) {
          const people = arrived.filter((item) => item.role !== 'system').length;
          setUnread((current) => ({ ...current, [id]: (current[id] ?? 0) + people }));
        }
      }, REPLY_AFTER_MS)
    );
  };

  const setPartData = (type: string, data: object) =>
    change(NEW, (current) =>
      current.map((item) => ({
        ...item,
        parts: item.parts.map((part) => (part.type === type ? { ...part, data } : part)),
      }))
    );

  const handler = (id: string): ChatUser =>
    id === INVOICE || step === 'agent' || step === 'closed' ? sam : bot;

  return {
    threads,
    typingIn,
    handler,
    unreadTotal: Object.values(unread).reduce((total, value) => total + value, 0),
    rows: [
      ...(threads[NEW] ? [row(NEW, topic, threads[NEW], unread[NEW] ?? 0)] : []),
      row(INVOICE, TEXT.invoiceTitle, threads[INVOICE], unread[INVOICE]),
    ],

    /** Starts the new conversation with the greeting of the bot, once */
    start: () => {
      if (step === 'idle') {
        change(NEW, () => [script.greeting()]);
        setStep('topic');
      }
    },

    markRead: (id: string) => setUnread((current) => ({ ...current, [id]: 0 })),

    send: (id: string, text: string, files: File[] = []) => {
      const sent = ownMessage(text, files);
      change(id, (current) => [
        ...withoutStatus(current).map((item) =>
          // The suggested replies go away once the reader has answered, by a button or in words
          step === 'topic'
            ? { ...item, parts: item.parts.filter((part) => part.type !== 'data-quick-replies') }
            : item
        ),
        sent,
      ]);

      if (id === INVOICE || step === 'closed') {
        respond(id, () => [script.reopened()]);
      } else if (step === 'topic') {
        setTopic(text || files[0].name);
        setStep('email');
        respond(id, () => [script.askEmail()]);
      } else if (step === 'agent') {
        setStep('closed');
        respond(id, () => [script.answer(), script.closed(), script.rating()]);
      }
    },

    saveEmail: (email: string) => {
      setPartData('data-email', { email });
      change(NEW, (current) => [...current, script.joined()]);
      setStep('agent');
      respond(NEW, () => [script.hello(topic), script.ask()]);
    },

    rate: (value: number) => setPartData('data-rating', { value }),
  };
}

export type SupportChat = ReturnType<typeof useSupportChat>;

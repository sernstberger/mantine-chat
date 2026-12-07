import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import React, { useRef } from 'react';
import { DEMO_TIME_ZONE, me, replyTo, threads } from './data';

const quoteCode = `
import { useRef } from 'react';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import { messages } from './data';

// The last message answers the first one
const thread: ChatMessage[] = [
  ...messages,
  {
    id: 'answer',
    role: 'user',
    createdAt: '2026-11-13T09:50:00Z',
    parts: [{ type: 'text', text: 'It is. I moved QA up by a day.' }],
    replyTo: { id: messages[0].id, author: messages[0].author, text: 'Did you get a chance...' },
  },
];

function Demo() {
  const scrollToMessage = useRef<(messageId: string) => void>(null);

  return (
    <MessageList
      h={280}
      messages={thread}
      scrollToMessageRef={scrollToMessage}
      renderMessage={(message) => (
        <Message message={message} onQuoteClick={(id) => scrollToMessage.current?.(id)} />
      )}
    />
  );
}
`;

const quoteThread: ChatMessage[] = [
  ...threads.maya,
  {
    id: 'answer',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:50:00Z',
    parts: [{ type: 'text', text: 'It is. I moved QA up by a day.' }],
    replyTo: replyTo(threads.maya[0]),
  },
];

function QuoteDemo() {
  const scrollToMessage = useRef<(messageId: string) => void>(null);

  return (
    <MessageList
      h={280}
      messages={quoteThread}
      timeZone={DEMO_TIME_ZONE}
      currentUserId={me.id}
      scrollToMessageRef={scrollToMessage}
      renderMessage={(message) => (
        <Message
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
          onQuoteClick={(id) => scrollToMessage.current?.(id)}
        />
      )}
    />
  );
}

export const messageQuote: MantineDemo = {
  type: 'code',
  component: QuoteDemo,
  code: quoteCode,
};

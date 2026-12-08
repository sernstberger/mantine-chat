import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, MessageList, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, me, replyTo, threads } from './data';

const quoteCode = `
import { ChatMessage, MessageList } from 'mantine-chat';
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

// A press on the quote scrolls to the quoted message
function Demo() {
  return <MessageList h={280} messages={thread} />;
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
  const chat = useMessageList({ messages: quoteThread, currentUserId: me.id });
  return <MessageList h={280} store={chat} timeZone={DEMO_TIME_ZONE} />;
}

export const messageQuote: MantineDemo = {
  type: 'code',
  component: QuoteDemo,
  code: quoteCode,
};

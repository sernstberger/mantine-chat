import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { ChatMessage, Message } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    {
      type: 'reasoning',
      text: 'The user wants the refund policy. Search the docs first.',
      state: 'done',
      duration: 12,
    },
    {
      type: 'tool',
      name: 'search_docs',
      title: 'Searched the docs',
      state: 'done',
      input: { query: 'refund policy' },
      output: { pages: ['Refunds', 'Billing FAQ'] },
    },
    { type: 'text', text: 'Refunds are possible within 30 days of the purchase.' },
  ],
};

function Demo() {
  return <Message message={message} variant="row" />;
}
`;

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    {
      type: 'reasoning',
      text: 'The user wants the refund policy. Search the docs first.',
      state: 'done',
      duration: 12,
    },
    {
      type: 'tool',
      name: 'search_docs',
      title: 'Searched the docs',
      state: 'done',
      input: { query: 'refund policy' },
      output: { pages: ['Refunds', 'Billing FAQ'] },
    },
    { type: 'text', text: 'Refunds are possible within 30 days of the purchase.' },
  ],
};

function Demo() {
  return <Message timeZone={DEMO_TIME_ZONE} message={message} variant="row" />;
}

export const messageReasoning: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

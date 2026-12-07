import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';
import { mockupImages } from './media';

const photo = mockupImages[1].url;

const code = `
import { ChatMessage, Message } from 'mantine-chat';
import { photo } from './data';

const message: ChatMessage = {
  id: '2',
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-13T09:44:00Z',
  parts: [{ type: 'text', text: 'The second one, with the lighter header.' }],
  replyTo: { id: '1', author: { id: 'lena', name: 'Lena Vogel' }, text: 'Photo', image: photo },
};

function Demo() {
  return <Message message={message} />;
}
`;

const message: ChatMessage = {
  id: '2',
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-13T09:44:00Z',
  parts: [{ type: 'text', text: 'The second one, with the lighter header.' }],
  replyTo: { id: '1', author: { id: 'lena', name: 'Lena Vogel' }, text: 'Photo', image: photo },
};

function Demo() {
  return <Message timeZone={DEMO_TIME_ZONE} message={message} />;
}

export const messageQuoteImage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

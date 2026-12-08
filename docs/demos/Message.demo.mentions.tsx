import { MantineDemo } from '@mantinex/demo';
import { Mark } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Mark } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:19:00Z',
  parts: [{ type: 'text', text: '@omar the results are on https://mantine.dev, thanks @priya!' }],
};

const renderMentions = (text: string) =>
  text.split(/(@\\w+)/).map((piece, index) =>
    piece.startsWith('@') ? (
      <Mark key={index} fw={600}>
        {piece}
      </Mark>
    ) : (
      piece
    )
  );

function Demo() {
  return (
    <Message message={message} own={false}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body>
        <Message.Parts renderText={renderMentions} />
      </Message.Body>
      <Message.Meta />
    </Message>
  );
}
`;

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:19:00Z',
  parts: [{ type: 'text', text: '@omar the results are on https://mantine.dev, thanks @priya!' }],
};

const renderMentions = (text: string) =>
  text.split(/(@\w+)/).map((piece, index) =>
    piece.startsWith('@') ? (
      <Mark key={index} fw={600}>
        {piece}
      </Mark>
    ) : (
      piece
    )
  );

function Demo() {
  return (
    <Message message={message} own={false} timeZone={DEMO_TIME_ZONE}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body>
        <Message.Parts renderText={renderMentions} />
      </Message.Body>
      <Message.Meta />
    </Message>
  );
}

export const messageMentions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

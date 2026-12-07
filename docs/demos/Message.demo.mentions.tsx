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

function Demo() {
  return (
    <Message
      message={message}
      own={false}
      renderText={(text) =>
        text.split(/(@\\w+)/).map((piece, index) =>
          piece.startsWith('@') ? (
            <Mark key={index} fw={600}>
              {piece}
            </Mark>
          ) : (
            piece
          )
        )
      }
    />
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

function Demo() {
  return (
    <Message
      timeZone={DEMO_TIME_ZONE}
      message={message}
      own={false}
      renderText={(text) =>
        text.split(/(@\w+)/).map((piece, index) =>
          piece.startsWith('@') ? (
            <Mark key={index} fw={600}>
              {piece}
            </Mark>
          ) : (
            piece
          )
        )
      }
    />
  );
}

export const messageMentions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

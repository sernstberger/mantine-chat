import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { assistantMessages, DEMO_TIME_ZONE } from './data';

const [, answer] = assistantMessages;

const partsCode = `
import { Code } from '@mantine/core';
import { ChatMessage, Message, MessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:40:05Z',
  parts: [
    { type: 'reasoning', text: 'The user asks about Button width...', state: 'done' },
    { type: 'tool', name: 'search_docs', title: 'Search docs: "Button fullWidth"', state: 'done' },
    { type: 'text', text: 'Set the fullWidth prop...' },
  ],
};

function Demo() {
  return (
    <Message
      message={message}
      variant="row"
      // Return undefined to keep the default rendering of a part
      renderPart={(part) =>
        part.type === 'text' ? <Code block>{part.text}</Code> : undefined
      }
    />
  );
}
`;

function PartsDemo() {
  return <Message message={answer as ChatMessage} variant="row" timeZone={DEMO_TIME_ZONE} />;
}

export const messageParts: MantineDemo = {
  type: 'code',
  component: PartsDemo,
  code: partsCode,
};

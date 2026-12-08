import { MantineDemo } from '@mantinex/demo';
import { Button, Group } from '@mantine/core';
import { ChatDataPart, ChatMessage, Message } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Group } from '@mantine/core';
import { ChatDataPart, ChatMessage, Message } from 'mantine-chat';

type QuickReplies = ChatDataPart<'quick-replies', { options: string[] }>;

const question: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'bot', name: 'Help desk' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'text', text: 'Did that answer your question?' },
    { type: 'data-quick-replies', data: { options: ['Yes, thanks', 'No', 'Talk to a person'] } },
  ],
};

function Demo() {
  const [picked, setPicked] = useState<string>();
  // The buttons go away once one is picked
  const message = picked ? { ...question, parts: question.parts.slice(0, 1) } : question;

  return (
    <>
      <Message
        message={message}
        renderPart={({ part }) =>
          part.type === 'data-quick-replies' ? (
            <Group gap="xs">
              {(part as QuickReplies).data.options.map((option) => (
                <Button key={option} size="xs" variant="default" onClick={() => setPicked(option)}>
                  {option}
                </Button>
              ))}
            </Group>
          ) : undefined
        }
      />
      {picked && (
        <Message
          message={{
            id: '2',
            role: 'user',
            createdAt: '2026-11-13T09:42:00Z',
            parts: [{ type: 'text', text: picked }],
          }}
        />
      )}
    </>
  );
}
`;

type QuickReplies = ChatDataPart<'quick-replies', { options: string[] }>;

const question: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'bot', name: 'Help desk' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'text', text: 'Did that answer your question?' },
    { type: 'data-quick-replies', data: { options: ['Yes, thanks', 'No', 'Talk to a person'] } },
  ],
};

function Demo() {
  const [picked, setPicked] = useState<string>();
  // The buttons go away once one is picked
  const message = picked ? { ...question, parts: question.parts.slice(0, 1) } : question;

  return (
    <>
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={message}
        renderPart={({ part }) =>
          part.type === 'data-quick-replies' ? (
            <Group gap="xs">
              {(part as QuickReplies).data.options.map((option) => (
                <Button key={option} size="xs" variant="default" onClick={() => setPicked(option)}>
                  {option}
                </Button>
              ))}
            </Group>
          ) : undefined
        }
      />
      {picked && (
        <Message
          timeZone={DEMO_TIME_ZONE}
          message={{
            id: '2',
            role: 'user',
            createdAt: '2026-11-13T09:42:00Z',
            parts: [{ type: 'text', text: picked }],
          }}
        />
      )}
    </>
  );
}

export const messageDataParts: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

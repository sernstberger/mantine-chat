import { MantineDemo } from '@mantinex/demo';
import { Text } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Text } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const versions = ['Refunds are possible within 30 days.', 'You can get a refund for 30 days.'];

// Every version has the same id: it is one message whose parts change
const answer = (text: string): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

function Demo() {
  const [index, setIndex] = useState(1);

  const chat = useMessageList({
    messages: [answer(versions[index])],
    onRegenerate: () => {},
  });

  return (
    <Message message={answer(versions[index])} variant="row" store={chat}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body />
      <Message.Actions>
        <Message.Action
          label="Previous version"
          aria-disabled={index === 0}
          data-disabled={index === 0 || undefined}
          onClick={() => index > 0 && setIndex(index - 1)}
        >
          <IconChevronLeft size={16} />
        </Message.Action>
        <Text size="xs" aria-live="polite">
          {index + 1}/{versions.length}
        </Text>
        <Message.Action
          label="Next version"
          aria-disabled={index === versions.length - 1}
          data-disabled={index === versions.length - 1 || undefined}
          onClick={() => index < versions.length - 1 && setIndex(index + 1)}
        >
          <IconChevronRight size={16} />
        </Message.Action>
        <Message.CopyAction />
        <Message.RegenerateAction />
      </Message.Actions>
    </Message>
  );
}
`;

const versions = ['Refunds are possible within 30 days.', 'You can get a refund for 30 days.'];

// Every version has the same id: it is one message whose parts change
const answer = (text: string): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'ai', name: 'Assistant' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

function Demo() {
  const [index, setIndex] = useState(1);

  const chat = useMessageList({
    messages: [answer(versions[index])],
    onRegenerate: () => {},
  });

  return (
    <Message timeZone={DEMO_TIME_ZONE} message={answer(versions[index])} variant="row" store={chat}>
      <Message.Avatar />
      <Message.Author />
      <Message.Body />
      <Message.Actions>
        <Message.Action
          label="Previous version"
          aria-disabled={index === 0}
          data-disabled={index === 0 || undefined}
          onClick={() => index > 0 && setIndex(index - 1)}
        >
          <IconChevronLeft size={16} />
        </Message.Action>
        <Text size="xs" aria-live="polite">
          {index + 1}/{versions.length}
        </Text>
        <Message.Action
          label="Next version"
          aria-disabled={index === versions.length - 1}
          data-disabled={index === versions.length - 1 || undefined}
          onClick={() => index < versions.length - 1 && setIndex(index + 1)}
        >
          <IconChevronRight size={16} />
        </Message.Action>
        <Message.CopyAction />
        <Message.RegenerateAction />
      </Message.Actions>
    </Message>
  );
}

export const messageVersions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

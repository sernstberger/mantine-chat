import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE, threadReplies, threads, threadSummary } from './data';

const threadCode = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:02:00Z',
  parts: [{ type: 'text', text: 'Quick poll: does the new header feel too dark to anyone?' }],
  thread: {
    count: 3,
    lastReplyAt: '2026-11-12T14:15:00Z',
    participants: [
      { id: 'priya', name: 'Priya Nair' },
      { id: 'lena', name: 'Lena Vogel' },
    ],
  },
};

function Demo() {
  const [opened, setOpened] = useState(false);

  const chat = useMessageList({
    messages: [message],
    onThreadOpen: () => setOpened(true),
  });

  return (
    <Stack>
      <Message message={message} own={false} store={chat} />
      <Text size="sm">{opened ? 'Your app opens the thread here.' : 'Press the summary.'}</Text>
    </Stack>
  );
}
`;

const [poll] = threads.design;

function ThreadDemo() {
  const [opened, setOpened] = useState(false);

  const chat = useMessageList({
    messages: [{ ...poll, thread: threadSummary(threadReplies[poll.id]) }],
    onThreadOpen: () => setOpened(true),
  });

  return (
    <Stack>
      <Message
        message={{ ...poll, thread: threadSummary(threadReplies[poll.id]) }}
        own={false}
        timeZone={DEMO_TIME_ZONE}
        store={chat}
      />
      <Text size="sm">{opened ? 'Your app opens the thread here.' : 'Press the summary.'}</Text>
    </Stack>
  );
}

export const messageThread: MantineDemo = {
  type: 'code',
  component: ThreadDemo,
  code: threadCode,
};

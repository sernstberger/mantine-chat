import { Avatar, Stack, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, ChatUser, MessageList, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { Avatar, Stack, Text, Title } from '@mantine/core';
import { ChatMessage, ChatUser, MessageList, useMessageList } from 'mantine-chat';

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  'Welcome to the launch channel!',
  'Plans and the timeline go here.',
  'Thanks for setting this up.',
  'The first draft of the plan is in the folder.',
  'Reading it now.',
  'Looks good. Two notes on the timeline.',
  'Send them over.',
].map((text, index) => ({
  id: String(index),
  role: 'user',
  author: index % 3 === 2 ? omar : maya,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9, index * 4)),
  parts: [{ type: 'text', text }],
}));

function Demo() {
  const chat = useMessageList({ messages, currentUserId: 'omar' });

  return (
    <MessageList
      h={320}
      store={chat}
      topSection={
        <Stack gap={4}>
          <Avatar color="blue" radius="md">#</Avatar>
          <Title order={3} size="h4">launch</Title>
          <Text size="sm">
            This is the start of the launch channel. Maya Chen created it on November 13.
          </Text>
        </Stack>
      }
    />
  );
}
`;

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const messages: ChatMessage[] = [
  'Welcome to the launch channel!',
  'Plans and the timeline go here.',
  'Thanks for setting this up.',
  'The first draft of the plan is in the folder.',
  'Reading it now.',
  'Looks good. Two notes on the timeline.',
  'Send them over.',
].map((text, index) => ({
  id: String(index),
  role: 'user',
  author: index % 3 === 2 ? omar : maya,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9, index * 4)),
  parts: [{ type: 'text', text }],
}));

function Demo() {
  const chat = useMessageList({ messages, currentUserId: 'omar' });

  return (
    <MessageList
      h={320}
      store={chat}
      timeZone={DEMO_TIME_ZONE}
      topSection={
        <Stack gap={4}>
          <Avatar color="blue" radius="md">
            #
          </Avatar>
          <Title order={3} size="h4">
            launch
          </Title>
          <Text size="sm">
            This is the start of the launch channel. Maya Chen created it on November 13.
          </Text>
        </Stack>
      }
    />
  );
}

export const messageListTopSection: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

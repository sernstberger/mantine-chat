import { Avatar, Badge, Text, VisuallyHidden } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconHash } from '@tabler/icons-react';
import { ChatConversation, ConversationList } from 'mantine-chat';
import React from 'react';

const code = `
import { Avatar, Badge, Text, VisuallyHidden } from '@mantine/core';
import { IconHash } from '@tabler/icons-react';
import { ChatConversation, ConversationList } from 'mantine-chat';

const channels: ChatConversation[] = [
  { id: 'general', title: 'general' },
  { id: 'design', title: 'design', unread: 4 },
  { id: 'launch', title: 'launch-plan', unread: 1 },
  { id: 'random', title: 'random' },
];

const people: ChatConversation[] = [
  { id: 'maya', title: 'Maya Chen', unread: 2 },
  { id: 'sam', title: 'Sam Rivera' },
];

function Row({ conversation }: { conversation: ChatConversation }) {
  const unread = Number(conversation.unread ?? 0);
  const person = people.includes(conversation);

  return (
    <>
      {person ? (
        <Avatar name={conversation.title} color="initials" size="sm" alt="" />
      ) : (
        <IconHash size={16} aria-hidden />
      )}
      <Text span size="sm" truncate flex={1} fw={unread ? 700 : undefined}>
        {conversation.title}
      </Text>
      {unread > 0 && (
        <>
          <Badge size="sm" circle aria-hidden>
            {unread}
          </Badge>
          <VisuallyHidden>{unread} unread</VisuallyHidden>
        </>
      )}
    </>
  );
}

function Demo() {
  return (
    <ConversationList
      conversations={[
        { id: 'channels', group: 'Channels', items: channels },
        { id: 'people', group: 'Direct messages', items: people },
      ]}
      defaultValue="general"
      labels={{ list: 'Channels and direct messages' }}
      renderConversation={({ conversation }) => <Row conversation={conversation} />}
    />
  );
}
`;

const channels: ChatConversation[] = [
  { id: 'general', title: 'general' },
  { id: 'design', title: 'design', unread: 4 },
  { id: 'launch', title: 'launch-plan', unread: 1 },
  { id: 'random', title: 'random' },
];

const people: ChatConversation[] = [
  { id: 'maya', title: 'Maya Chen', unread: 2 },
  { id: 'sam', title: 'Sam Rivera' },
];

function Row({ conversation }: { conversation: ChatConversation }) {
  const unread = Number(conversation.unread ?? 0);
  const person = people.includes(conversation);

  return (
    <>
      {person ? (
        <Avatar name={conversation.title} color="initials" size="sm" alt="" />
      ) : (
        <IconHash size={16} aria-hidden />
      )}
      <Text span size="sm" truncate flex={1} fw={unread ? 700 : undefined}>
        {conversation.title}
      </Text>
      {unread > 0 && (
        <>
          <Badge size="sm" circle aria-hidden>
            {unread}
          </Badge>
          <VisuallyHidden>{unread} unread</VisuallyHidden>
        </>
      )}
    </>
  );
}

function Demo() {
  return (
    <ConversationList
      conversations={[
        { id: 'channels', group: 'Channels', items: channels },
        { id: 'people', group: 'Direct messages', items: people },
      ]}
      defaultValue="general"
      labels={{ list: 'Channels and direct messages' }}
      renderConversation={({ conversation }) => <Row conversation={conversation} />}
    />
  );
}

export const conversationListChannels: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 360,
  centered: true,
};

import { ActionIcon, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import React from 'react';
import classes from './PrivateMessages.module.css';
import type { PrivateConversation } from './private-messages-data';
import { text } from './private-messages-text';
import { ChatAvatar } from './PrivateSidebar';

interface PrivateHeaderProps {
  chat: PrivateConversation;
  typing: boolean;
  onBack: () => void;
}

function presence({ members, online, lastSeen }: PrivateConversation) {
  if (members) {
    return text.members([...members.map((person) => person.name.split(' ')[0]), text.you]);
  }

  return online ? text.online : lastSeen && text.lastSeen(lastSeen);
}

/** Who the chat is with and whether they are there, and the way back to the chats on a phone */
export function PrivateHeader({ chat, typing, onBack }: PrivateHeaderProps) {
  return (
    <div className={classes.header}>
      <ActionIcon
        hiddenFrom="sm"
        variant="subtle"
        color="gray"
        size="lg"
        radius="xl"
        aria-label={text.back}
        onClick={onBack}
      >
        <IconArrowLeft size={22} />
      </ActionIcon>
      <ChatAvatar chat={chat} size={40} />
      <div className={classes.headerText}>
        <Text component="h2" fw={600} truncate>
          {chat.title}
        </Text>
        {/* The list of messages announces who is typing: here it is for the eye */}
        <Text size="xs" c="dimmed" truncate aria-hidden={typing || undefined}>
          {typing ? text.typing : presence(chat)}
        </Text>
      </div>
    </div>
  );
}

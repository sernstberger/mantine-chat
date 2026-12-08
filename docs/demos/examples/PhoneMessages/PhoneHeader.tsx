import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Group,
  Select,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';
import { type ChatUser, INITIALS_COLORS } from 'mantine-chat';
import React from 'react';
import classes from './PhoneMessages.module.css';
import type { PhoneConversation } from './phone-messages-data';
import { text } from './phone-messages-text';

interface ConversationHeaderProps {
  conversation: PhoneConversation;

  /** Unread messages in the other conversations, shown next to the back arrow on a phone */
  otherUnread: number;
  onBack: () => void;
}

/** Who the conversation is with, centered, and the way back to the list on a phone */
export function ConversationHeader({ conversation, otherUnread, onBack }: ConversationHeaderProps) {
  const people = conversation.members ?? [{ id: conversation.id, name: conversation.title }];

  return (
    <div className={classes.header}>
      <Group gap={4} wrap="nowrap" hiddenFrom="sm" className={classes.back}>
        <ActionIcon variant="subtle" size="lg" radius="xl" aria-label={text.back} onClick={onBack}>
          <IconChevronLeft size={24} />
        </ActionIcon>
        {otherUnread > 0 && (
          <>
            <Badge circle={otherUnread < 10} aria-hidden>
              {otherUnread}
            </Badge>
            <VisuallyHidden>{text.otherUnread(otherUnread)}</VisuallyHidden>
          </>
        )}
      </Group>
      <Avatar.Group aria-hidden>
        {people.map((person) => (
          <Avatar
            key={person.id}
            name={person.name}
            color="initials"
            allowedInitialsColors={INITIALS_COLORS}
          />
        ))}
      </Avatar.Group>
      <Text component="h2" size="xs" fw={500}>
        {conversation.title}
      </Text>
    </div>
  );
}

interface NewMessageHeaderProps {
  people: ChatUser[];
  onPick: (id: string) => void;
  onCancel: () => void;
}

/** The header while a new message is addressed: picking a person opens the conversation with them */
export function NewMessageHeader({ people, onPick, onCancel }: NewMessageHeaderProps) {
  return (
    <div className={classes.header}>
      <Group justify="space-between" w="100%" px="md">
        <Text component="h2" size="sm" fw={600}>
          {text.newMessage}
        </Text>
        <Button variant="subtle" size="compact-sm" onClick={onCancel}>
          {text.cancel}
        </Button>
      </Group>
      <Select
        autoFocus
        variant="unstyled"
        w="100%"
        px="md"
        aria-label={text.to}
        leftSection={<Text c="dimmed">{text.to}</Text>}
        leftSectionWidth={36}
        leftSectionPointerEvents="none"
        rightSection={<span />}
        placeholder={text.toPlaceholder}
        nothingFoundMessage={text.nobodyFound}
        data={people.map((person) => ({ value: person.id, label: person.name }))}
        value={null}
        onChange={(id) => id && onPick(id)}
        searchable
      />
    </div>
  );
}

import { Badge, Button, Group, MultiSelect, Persona, Text, type AvatarProps } from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';
import type { ChatConversation } from 'mantine-chat';
import React from 'react';
import { contacts } from '../data';
import classes from './Messenger.module.css';

/** Initials in the text color: Avatar's light variant colors them below 4.5:1 on its tint */
const readableInitials: AvatarProps['vars'] = () => ({
  root: { '--avatar-color': 'var(--mantine-color-text)' },
});

interface NewMessageHeaderProps {
  /** `id`s of the people picked so far */
  to: string[];
  onChange: (to: string[]) => void;
  search: string;
  onSearchChange: (search: string) => void;
  onCancel: () => void;
}

/** The header while a new message is written: the To field and Cancel */
export function NewMessageHeader(props: NewMessageHeaderProps) {
  const { to, onChange, search, onSearchChange, onCancel } = props;

  return (
    <div className={classes.contact}>
      <Group px="md" h={56} justify="space-between">
        <Text component="h2" size="sm" fw={600}>
          New message
        </Text>
        <Button variant="subtle" size="compact-sm" onClick={onCancel}>
          Cancel
        </Button>
      </Group>
      <MultiSelect
        autoFocus
        variant="unstyled"
        px="md"
        pb={6}
        aria-label="To"
        leftSection={<Text c="dimmed">To:</Text>}
        leftSectionWidth={36}
        leftSectionPointerEvents="none"
        data={contacts.map((person) => ({ value: person.id, label: person.name }))}
        value={to}
        onChange={onChange}
        searchable
        searchValue={search}
        onSearchChange={onSearchChange}
        // As in iOS Messages, suggestions show only while a name is typed
        dropdownOpened={search.trim().length > 0}
        rightSection={<span />}
        placeholder={to.length > 0 ? undefined : 'Type a name'}
        hidePickedOptions
        nothingFoundMessage="Nobody found"
      />
    </div>
  );
}

interface ConversationHeaderProps {
  conversation: ChatConversation;

  /** Unread messages in the other conversations, shown on the back button of a phone */
  otherUnread: number;
  onBack: () => void;
}

/** The header of an open conversation: who it is with, and the back button on a phone */
export function ConversationHeader({ conversation, otherUnread, onBack }: ConversationHeaderProps) {
  const people = conversation.participants?.map((person) => person.name).join(', ');

  return (
    <Group px="md" h={56} gap="xs" wrap="nowrap" className={classes.contact}>
      <Button
        hiddenFrom="sm"
        variant="subtle"
        size="compact-md"
        px={4}
        mih={44}
        miw={44}
        leftSection={<IconChevronLeft size={20} />}
        aria-label={otherUnread > 0 ? `Conversations, ${otherUnread} unread` : 'Conversations'}
        onClick={onBack}
      >
        {otherUnread > 0 && (
          <Badge size="sm" circle={otherUnread < 10} color="var(--mantine-primary-color-8)">
            {otherUnread}
          </Badge>
        )}
      </Button>
      <Persona size="sm" name={conversation.title} flex={1} miw={0}>
        <Persona.Avatar src={conversation.avatar} vars={readableInitials} />
        <Persona.Presence presence={conversation.presence} />
        <Persona.Text component="h2" m={0}>
          {conversation.title}
        </Persona.Text>
        {people && (
          <Persona.Text level={2} className={classes.people} title={people}>
            {people}
          </Persona.Text>
        )}
      </Persona>
    </Group>
  );
}

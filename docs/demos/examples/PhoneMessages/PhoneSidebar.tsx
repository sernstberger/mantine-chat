import { ActionIcon, AppShell, Group, Menu, ScrollArea, TextInput, Title } from '@mantine/core';
import { IconEdit, IconPin, IconPinnedOff, IconSearch } from '@tabler/icons-react';
import { ConversationList, type ConversationListProps } from 'mantine-chat';
import React from 'react';
import classes from './PhoneMessages.module.css';
import { text } from './phone-messages-text';

interface PhoneSidebarProps {
  ref: React.Ref<HTMLDivElement>;

  /** The list is off screen: AppShell collapsed it */
  inert: boolean;
  conversations: ConversationListProps['conversations'];
  value: string | null;
  onChange: (id: string) => void;

  /** `id` of each pinned conversation */
  pinned: string[];
  onPin: (id: string, pinned: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onNewMessage: () => void;
}

/** The first screen: a title with the compose button, the search box and the conversations */
export function PhoneSidebar(props: PhoneSidebarProps) {
  const { pinned, onPin } = props;

  return (
    <AppShell.Navbar ref={props.ref} aria-label={text.conversations} inert={props.inert}>
      <Group justify="space-between" px="md" pt="sm">
        <Title order={2} size="h3">
          {text.conversations}
        </Title>
        <ActionIcon
          variant="subtle"
          size="lg"
          radius="xl"
          aria-label={text.newMessage}
          onClick={props.onNewMessage}
        >
          <IconEdit size={20} />
        </ActionIcon>
      </Group>
      <AppShell.Section grow component={ScrollArea}>
        <ConversationList
          conversations={props.conversations}
          value={props.value}
          onChange={props.onChange}
          renderMenu={({ conversation: { id } }) =>
            pinned.includes(id) ? (
              <Menu.Item leftSection={<IconPinnedOff size={16} />} onClick={() => onPin(id, false)}>
                {text.unpin}
              </Menu.Item>
            ) : (
              <Menu.Item leftSection={<IconPin size={16} />} onClick={() => onPin(id, true)}>
                {text.pin}
              </Menu.Item>
            )
          }
          topSection={
            <TextInput
              variant="filled"
              radius="md"
              placeholder={text.search}
              aria-label={text.search}
              leftSection={<IconSearch size={16} />}
              classNames={{ input: classes.searchInput }}
              value={props.query}
              onChange={(event) => props.onQueryChange(event.currentTarget.value)}
            />
          }
        />
      </AppShell.Section>
    </AppShell.Navbar>
  );
}

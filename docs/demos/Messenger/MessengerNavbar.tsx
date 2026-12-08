import { ActionIcon, AppShell, Group, Menu, ScrollArea, TextInput, Tooltip } from '@mantine/core';
import {
  IconEdit,
  IconMail,
  IconMailOpened,
  IconPin,
  IconPinnedOff,
  IconSearch,
} from '@tabler/icons-react';
import { ConversationList, ConversationListProps } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../data';

/** `id` of the row shown while a new message is written */
export const DRAFT = 'draft';

interface MessengerNavbarProps {
  ref: React.Ref<HTMLDivElement>;

  /** The list is off screen: AppShell collapsed it */
  inert: boolean;
  conversations: ConversationListProps['conversations'];

  /** `id` of each pinned conversation */
  pinned: string[];
  onPin: (id: string, pinned: boolean) => void;
  value: string;
  onChange: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onNewMessage: () => void;

  /** Called with the unread count a conversation gets from the menu of its row: 0 or 1 */
  onMarkUnread: (id: string, count: number) => void;
}

/** The conversations in the navbar, with a search box and the button that starts a new message */
export function MessengerNavbar(props: MessengerNavbarProps) {
  const { conversations, value, onChange, query, onQueryChange, onNewMessage, onMarkUnread } =
    props;
  const { pinned, onPin } = props;

  return (
    <AppShell.Navbar ref={props.ref} aria-label="Conversations" inert={props.inert}>
      <AppShell.Section grow component={ScrollArea}>
        <ConversationList
          conversations={conversations}
          value={value}
          onChange={onChange}
          timeZone={DEMO_TIME_ZONE}
          labels={{ empty: 'No conversations match' }}
          // As in iOS Messages, an open conversation that is marked as unread stays open, and is read when it is opened again
          renderMenu={({ conversation: { id, unread } }) =>
            id === DRAFT ? null : (
              <>
                {unread ? (
                  <Menu.Item
                    leftSection={<IconMailOpened size={16} />}
                    onClick={() => onMarkUnread(id, 0)}
                  >
                    Mark as read
                  </Menu.Item>
                ) : (
                  <Menu.Item
                    leftSection={<IconMail size={16} />}
                    onClick={() => onMarkUnread(id, 1)}
                  >
                    Mark as unread
                  </Menu.Item>
                )}
                {pinned.includes(id) ? (
                  <Menu.Item
                    leftSection={<IconPinnedOff size={16} />}
                    onClick={() => onPin(id, false)}
                  >
                    Unpin
                  </Menu.Item>
                ) : (
                  <Menu.Item leftSection={<IconPin size={16} />} onClick={() => onPin(id, true)}>
                    Pin
                  </Menu.Item>
                )}
              </>
            )
          }
          topSection={
            <Group gap="xs" wrap="nowrap">
              <TextInput
                flex={1}
                placeholder="Search conversations"
                aria-label="Search conversations"
                leftSection={<IconSearch size={16} />}
                value={query}
                onChange={(event) => onQueryChange(event.currentTarget.value)}
              />
              <Tooltip label="New message">
                <ActionIcon
                  variant="default"
                  size="input-sm"
                  aria-label="New message"
                  onClick={onNewMessage}
                >
                  <IconEdit size={18} />
                </ActionIcon>
              </Tooltip>
            </Group>
          }
        />
      </AppShell.Section>
    </AppShell.Navbar>
  );
}

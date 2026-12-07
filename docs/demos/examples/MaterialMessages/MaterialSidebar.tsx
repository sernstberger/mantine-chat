import { AppShell, Avatar, Button, ScrollArea, TextInput } from '@mantine/core';
import { IconMessagePlus, IconSearch } from '@tabler/icons-react';
import { ConversationList, type ConversationListProps, readableInitials } from 'mantine-chat';
import React from 'react';
import { me } from '../../data';
import classes from './MaterialMessages.module.css';
import { text } from './material-messages-text';

interface MaterialSidebarProps {
  ref: React.Ref<HTMLDivElement>;
  conversations: ConversationListProps['conversations'];
  value: string | null;
  onChange: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onStartChat: () => void;
}

/** The list screen: a search bar at the top, the conversations, and the button that starts a chat */
export function MaterialSidebar(props: MaterialSidebarProps) {
  return (
    <AppShell.Navbar ref={props.ref} aria-label={text.conversations} className={classes.sidebar}>
      <AppShell.Section grow component={ScrollArea}>
        <ConversationList
          conversations={props.conversations}
          value={props.value}
          onChange={props.onChange}
          searchSection={
            <TextInput
              variant="filled"
              size="lg"
              placeholder={text.search}
              aria-label={text.search}
              leftSection={<IconSearch size={22} />}
              rightSection={
                <Avatar
                  size={32}
                  name={me.name}
                  color="initials"
                  vars={readableInitials}
                  aria-hidden
                />
              }
              rightSectionPointerEvents="none"
              classNames={{ input: classes.searchInput }}
              value={props.query}
              onChange={(event) => props.onQueryChange(event.currentTarget.value)}
            />
          }
        />
      </AppShell.Section>
      <Button
        className={classes.fab}
        leftSection={<IconMessagePlus size={24} />}
        onClick={props.onStartChat}
      >
        {text.startChat}
      </Button>
    </AppShell.Navbar>
  );
}

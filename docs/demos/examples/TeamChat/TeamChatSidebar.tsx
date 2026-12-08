import {
  AppShell,
  Persona,
  ScrollArea,
  Title,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { IconHash } from '@tabler/icons-react';
import { ChatConversation, ConversationList } from 'mantine-chat';
import React from 'react';
import { Channel, workspaces } from './team-chat-data';
import { text } from './team-chat-text';
import classes from './TeamChat.module.css';

interface TeamChatSidebarProps {
  ref: React.Ref<HTMLDivElement>;

  /** The list is off screen: AppShell collapsed it */
  inert: boolean;
  channels: Channel[];

  /** `id` of the open channel */
  value: string;
  onChange: (id: string) => void;
}

/** What stands before the name: a hash for a channel, the person and their presence for a direct message */
function ChannelIcon({ channel }: { channel: Channel }) {
  return (
    <span className={classes.channelIcon}>
      {channel.person ? (
        <Persona
          component="span"
          size="xs"
          className={classes.person}
          avatar={{ name: channel.person.name, color: channel.color, variant: 'filled' }}
          presence={channel.presence}
          labels={text.presence}
        />
      ) : (
        <IconHash size={16} aria-hidden />
      )}
    </span>
  );
}

/** The workspace rail and the channels of the open workspace */
export function TeamChatSidebar({ ref, inert, channels, value, onChange }: TeamChatSidebarProps) {
  const open = channels.find((item) => item.id === value)!;
  const workspace = workspaces.find((item) => item.id === open.workspace)!;
  const own = channels.filter((item) => item.workspace === workspace.id);
  // Bold while unread, and the count of mentions on the badge
  const rows = (items: Channel[]): ChatConversation[] =>
    items.map((item) => ({
      id: item.id,
      title: item.name,
      unread: (item.unread ?? 0) > 0,
      mentions: item.mentions,
      leftSection: <ChannelIcon channel={item} />,
    }));
  const sections = [
    { id: 'starred', group: text.starred, items: rows(own.filter((item) => item.starred)) },
    {
      id: 'channels',
      group: text.channels,
      items: rows(own.filter((item) => !item.starred && !item.person)),
    },
    {
      id: 'direct',
      group: text.directMessages,
      items: rows(own.filter((item) => !item.starred && item.person)),
    },
  ].filter((section) => section.items.length > 0);

  return (
    <AppShell.Navbar ref={ref} className={classes.navbar} aria-label={text.sidebar} inert={inert}>
      <div role="group" className={classes.rail} aria-label={text.workspaces}>
        {workspaces.map((item) => (
          <Tooltip key={item.id} label={item.name} position="right">
            <UnstyledButton
              className={classes.workspace}
              aria-current={item.id === workspace.id ? 'true' : undefined}
              onClick={() => onChange(channels.find((other) => other.workspace === item.id)!.id)}
            >
              <span aria-hidden>{item.initials}</span>
              <VisuallyHidden>{item.name}</VisuallyHidden>
            </UnstyledButton>
          </Tooltip>
        ))}
      </div>
      <div className={classes.sidebar}>
        <Title order={2} size="h5" className={classes.workspaceName}>
          {workspace.name}
        </Title>
        <AppShell.Section grow component={ScrollArea}>
          <ConversationList
            conversations={sections}
            value={value}
            onChange={onChange}
            labels={{ list: text.sidebar, hasUnread: text.unread, mentions: text.mentions }}
            withPreview={false}
          />
        </AppShell.Section>
      </div>
    </AppShell.Navbar>
  );
}

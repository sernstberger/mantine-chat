import {
  AppShell,
  Badge,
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
  channels: Channel[];

  /** `id` of the open channel */
  value: string;
  onChange: (id: string) => void;
}

/** The row of a channel or a direct message: bold while unread, with the count of mentions */
function ChannelRow({ channel }: { channel: Channel }) {
  const { person, mentions = 0, unread = 0 } = channel;

  return (
    <>
      <span className={classes.channelIcon} aria-hidden>
        {person ? (
          <Persona
            component="span"
            size="xs"
            className={classes.person}
            avatar={{ name: person.name, color: channel.color, variant: 'filled', alt: '' }}
            presence={channel.presence}
          />
        ) : (
          <IconHash size={16} />
        )}
      </span>
      <span className={classes.channelName}>{channel.name}</span>
      {channel.presence && <VisuallyHidden>{text.presence[channel.presence]}</VisuallyHidden>}
      {mentions > 0 && (
        <Badge size="sm" circle className={classes.mentions} aria-hidden>
          {mentions}
        </Badge>
      )}
      {unread > 0 && (
        <VisuallyHidden>{mentions > 0 ? text.mentions(mentions) : text.unread}</VisuallyHidden>
      )}
    </>
  );
}

/** The workspace rail and the channels of the open workspace */
export function TeamChatSidebar({ ref, channels, value, onChange }: TeamChatSidebarProps) {
  const open = channels.find((item) => item.id === value)!;
  const workspace = workspaces.find((item) => item.id === open.workspace)!;
  const own = channels.filter((item) => item.workspace === workspace.id);
  const byId = new Map(own.map((item) => [item.id, item]));
  const rows = (items: Channel[]): ChatConversation[] =>
    items.map(({ id, name, unread }) => ({ id, title: name, unreadCount: unread }));
  const sections = [
    { group: text.starred, items: rows(own.filter((item) => item.starred)) },
    { group: text.channels, items: rows(own.filter((item) => !item.starred && !item.person)) },
    { group: text.directMessages, items: rows(own.filter((item) => !item.starred && item.person)) },
  ].filter((section) => section.items.length > 0);

  return (
    <AppShell.Navbar ref={ref} className={classes.navbar} aria-label={text.sidebar}>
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
            labels={{ list: text.sidebar }}
            renderConversation={({ id }) => <ChannelRow channel={byId.get(id)!} />}
          />
        </AppShell.Section>
      </div>
    </AppShell.Navbar>
  );
}

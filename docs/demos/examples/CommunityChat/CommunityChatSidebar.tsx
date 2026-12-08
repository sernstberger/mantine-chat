import {
  AppShell,
  Persona,
  ScrollArea,
  Title,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { IconHash, IconVolume } from '@tabler/icons-react';
import { ChatConversation, ConversationList } from 'mantine-chat';
import React, { useState } from 'react';
import { Channel, me, servers, voiceChannels } from './community-chat-data';
import { text } from './community-chat-text';
import classes from './CommunityChat.module.css';

interface CommunityChatSidebarProps {
  ref: React.Ref<HTMLDivElement>;

  /** The list is off screen: AppShell collapsed it */
  inert: boolean;
  channels: Channel[];

  /** `id` of the open channel */
  value: string;
  onChange: (id: string) => void;
}

/** The server rail, the channels of the open server and your own status */
export function CommunityChatSidebar({
  ref,
  inert,
  channels,
  value,
  onChange,
}: CommunityChatSidebarProps) {
  const open = channels.find((item) => item.id === value)!;
  const server = servers.find((item) => item.id === open.server)!;
  // The categories that are folded: the open channel stays in view in a folded one
  const [folded, setFolded] = useState<string[]>([]);
  const category = (name: string, items: ChatConversation[]) => ({
    group: name,
    items,
    collapsed: folded.includes(name),
    onCollapsedChange: (collapsed: boolean) =>
      setFolded(collapsed ? [...folded, name] : folded.filter((item) => item !== name)),
  });
  const textChannels = channels
    .filter((item) => item.server === server.id)
    .map((item) => ({
      id: item.id,
      title: item.name,
      // Bold while unread, and the count of mentions on the badge
      unread: (item.unread ?? 0) > 0,
      mentionCount: item.mentions,
      leftSection: <IconHash size={18} aria-hidden />,
    }));
  // Listed only: a row that cannot be opened, with the people in it at its end
  const voice = voiceChannels
    .filter((item) => item.server === server.id)
    .map((item) => ({
      id: item.id,
      title: item.name,
      disabled: true,
      leftSection: <IconVolume size={18} aria-hidden />,
      rightSection: item.connected > 0 && text.inVoice(item.connected),
    }));

  return (
    <AppShell.Navbar ref={ref} className={classes.navbar} aria-label={text.sidebar} inert={inert}>
      <div role="group" className={classes.rail} aria-label={text.servers}>
        {servers.map((item) => (
          <Tooltip key={item.id} label={item.name} position="right">
            <UnstyledButton
              className={classes.server}
              aria-current={item.id === server.id ? 'true' : undefined}
              onClick={() => onChange(channels.find((other) => other.server === item.id)!.id)}
            >
              <span aria-hidden>{item.initials}</span>
              <VisuallyHidden>{item.name}</VisuallyHidden>
            </UnstyledButton>
          </Tooltip>
        ))}
      </div>
      <div className={classes.sidebar}>
        <Title order={2} size="h5" className={classes.serverName}>
          {server.name}
        </Title>
        <AppShell.Section grow component={ScrollArea}>
          <ConversationList
            conversations={[
              category(text.textChannels, textChannels),
              category(text.voiceChannels, voice),
            ]}
            value={value}
            onChange={onChange}
            labels={{ list: text.sidebar, hasUnread: text.unread, mentions: text.mentions }}
          />
        </AppShell.Section>
        <Persona
          className={classes.user}
          size="sm"
          name={me.name}
          secondaryText={text.presence[me.presence]}
          avatar={{ name: me.name, color: 'violet.8', variant: 'filled' }}
          presence={me.presence}
          labels={text.presence}
        />
      </div>
    </AppShell.Navbar>
  );
}

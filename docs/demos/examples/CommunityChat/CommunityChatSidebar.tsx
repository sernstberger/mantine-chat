import {
  AppShell,
  Persona,
  ScrollArea,
  Text,
  Title,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { IconChevronDown, IconHash, IconVolume } from '@tabler/icons-react';
import { ConversationList } from 'mantine-chat';
import React from 'react';
import { Channel, me, servers, voiceChannels } from './community-chat-data';
import { text } from './community-chat-text';
import classes from './CommunityChat.module.css';

interface CommunityChatSidebarProps {
  ref: React.Ref<HTMLDivElement>;
  channels: Channel[];

  /** `id` of the open channel */
  value: string;
  onChange: (id: string) => void;
}

/** A category heading as community chats draw it: small capitals after a chevron */
function Category({ children }: { children: string }) {
  return (
    <>
      <IconChevronDown size={12} stroke={2.5} aria-hidden />
      {children}
    </>
  );
}

/** The server rail, the channels of the open server and your own status */
export function CommunityChatSidebar({
  ref,
  channels,
  value,
  onChange,
}: CommunityChatSidebarProps) {
  const open = channels.find((item) => item.id === value)!;
  const server = servers.find((item) => item.id === open.server)!;
  const voice = voiceChannels.filter((item) => item.server === server.id);
  const textChannels = {
    group: <Category>{text.textChannels}</Category>,
    items: channels
      .filter((item) => item.server === server.id)
      .map((item) => ({
        id: item.id,
        title: item.name,
        // Bold while unread, and the count of mentions on the badge
        unread: (item.unread ?? 0) > 0,
        mentionCount: item.mentions,
        leftSection: <IconHash size={18} aria-hidden />,
      })),
  };

  return (
    <AppShell.Navbar ref={ref} className={classes.navbar} aria-label={text.sidebar}>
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
            conversations={[textChannels]}
            value={value}
            onChange={onChange}
            labels={{ list: text.textChannels, hasUnread: text.unread, mentions: text.mentions }}
          />
          <section aria-labelledby="community-chat-voice" className={classes.voice}>
            <h3 id="community-chat-voice" className={classes.category}>
              <Category>{text.voiceChannels}</Category>
            </h3>
            <ul className={classes.voiceList}>
              {voice.map((item) => (
                <li key={item.id} className={classes.voiceChannel}>
                  <IconVolume size={18} aria-hidden />
                  <span className={classes.voiceName}>{item.name}</span>
                  {item.connected > 0 && (
                    <Text span size="xs" c="dimmed">
                      {text.inVoice(item.connected)}
                    </Text>
                  )}
                </li>
              ))}
            </ul>
          </section>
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

import {
  ActionIcon,
  Affix,
  AppShell,
  Avatar,
  Badge,
  Group,
  MantineThemeProvider,
  Notification,
  Stack,
  Text,
  Title,
  Tooltip,
  Transition,
  VisuallyHidden,
} from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { IconChevronLeft, IconPin, IconStar, IconStarFilled, IconUsers } from '@tabler/icons-react';
import { Composer, MessageList, MessageListItemContext } from 'mantine-chat';
import React, { useCallback, useRef } from 'react';
import { useListScreen } from '../../Messenger/use-list-screen';
import { Channel, channelLabel, me, mentionsMe, TeamMessage } from './team-chat-data';
import { text } from './team-chat-text';
import { teamChatTheme } from './team-chat-theme';
import classes from './TeamChat.module.css';
import { TeamChatMessage } from './TeamChatMessage';
import { TeamChatShare } from './TeamChatShare';
import { TeamChatSidebar } from './TeamChatSidebar';
import { TeamChatThread } from './TeamChatThread';
import { useTeamChat } from './use-team-chat';

interface TeamChatProps {
  /** Controls at the end of the top bar, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

interface ChannelHeaderProps {
  channel: Channel;
  pinned: number;
  onBack: () => void;
  onStar: () => void;
}

/** Name, topic, pinned messages and members of the open channel; a back arrow on a phone */
function ChannelHeader({ channel, pinned, onBack, onStar }: ChannelHeaderProps) {
  const star = channel.starred ? text.unstar : text.star;

  return (
    <Group className={classes.header} h={56} px="md" gap="xs" wrap="nowrap">
      <ActionIcon
        hiddenFrom="sm"
        variant="subtle"
        color="gray"
        size="lg"
        aria-label={text.back}
        onClick={onBack}
      >
        <IconChevronLeft size={20} />
      </ActionIcon>
      <Stack gap={0} flex={1} miw={0}>
        <Group gap={4} wrap="nowrap">
          <Title order={2} size="sm" lineClamp={1}>
            {channelLabel(channel)}
          </Title>
          <Tooltip label={star}>
            <ActionIcon
              className={classes.star}
              variant="subtle"
              color="gray"
              size="sm"
              aria-label={text.star}
              aria-pressed={Boolean(channel.starred)}
              onClick={onStar}
            >
              {channel.starred ? <IconStarFilled size={14} /> : <IconStar size={14} />}
            </ActionIcon>
          </Tooltip>
        </Group>
        {channel.topic && (
          <Text size="xs" c="dimmed" truncate>
            {channel.topic}
          </Text>
        )}
      </Stack>
      {pinned > 0 && (
        <Badge variant="default" leftSection={<IconPin size={12} />} visibleFrom="xs" tt="none">
          {text.pinned(pinned)}
        </Badge>
      )}
      {channel.members && (
        <Badge variant="default" leftSection={<IconUsers size={12} />} tt="none">
          {channel.members}
          <VisuallyHidden> {text.members(channel.members).replace(/^\d+ /, '')}</VisuallyHidden>
        </Badge>
      )}
    </Group>
  );
}

/** The start of a channel: it scrolls away with the first messages */
function ChannelIntro({ channel }: { channel: Channel }) {
  return (
    <Stack gap={4} px="md" pb="xs">
      <Avatar radius="md" color="indigo" name={channel.person?.name} alt="">
        {channel.person ? undefined : '#'}
      </Avatar>
      <Title order={3} size="h4">
        {text.introTitle(channelLabel(channel))}
      </Title>
      <Text size="sm" c="dimmed">
        {channel.person ? text.introPerson(channel.person.name) : text.introChannel}
      </Text>
    </Stack>
  );
}

/** A workplace chat: channels, a row layout and threads in a side panel */
export function TeamChat({ headerSection }: TeamChatProps) {
  const chat = useTeamChat();
  const { channel, actions } = chat;
  const { listOpen, listHidden, showThread, showList } = useListScreen();
  const navbar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  // Back from a channel on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"][data-active]')?.focus();
    }
  }, [listOpen]);
  // Each channel has a composer of its own: focus goes to the one of the channel that opens
  useDidUpdate(() => input.current?.focus(), [channel.id]);
  const renderMessage = useCallback(
    (message: TeamMessage, { continued }: MessageListItemContext<TeamMessage>) => (
      <TeamChatMessage message={message} continued={continued} actions={actions} />
    ),
    [actions]
  );
  const name = channelLabel(channel);
  // The words stay while the toast leaves
  const toast = useRef('');
  toast.current = chat.toast || toast.current;

  return (
    <MantineThemeProvider theme={teamChatTheme}>
      <AppShell
        className={`${classes.vars} ${classes.shell}`}
        header={{ height: 48 }}
        navbar={{ width: 320, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
        aside={{
          width: 400,
          breakpoint: 'sm',
          collapsed: { mobile: !chat.threadParent, desktop: !chat.threadParent },
        }}
      >
        <AppShell.Header className={classes.topbar}>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Title order={1} size="h5">
              {text.app}
            </Title>
            {headerSection}
          </Group>
        </AppShell.Header>

        <TeamChatSidebar
          ref={navbar}
          inert={listHidden}
          channels={chat.channels}
          value={channel.id}
          onChange={(id) => {
            chat.select(id);
            showThread();
            // The open channel keeps its composer: no effect runs for it
            input.current?.focus();
          }}
        />

        <AppShell.Main
          className={classes.main}
          // On a phone the sidebar covers the channel: keep the channel away from the keyboard and screen readers
          display={listOpen ? { base: 'none', sm: 'flex' } : 'flex'}
        >
          <ChannelHeader
            channel={channel}
            pinned={chat.messages.filter((item) => item.pinned).length}
            onBack={showList}
            onStar={chat.toggleStar}
          />
          <MessageList<TeamMessage>
            key={channel.id}
            className={classes.messages}
            messages={chat.messages}
            renderMessage={renderMessage}
            currentUserId={me.id}
            unreadFrom={chat.unreadFrom}
            typing={chat.typing ? [chat.typing] : []}
            // Next to the composer, in a line that is always there: the messages do not move
            typingPosition="below"
            // A busy channel: screen readers hear only the messages that mention you
            shouldAnnounce={channel.busy ? mentionsMe : undefined}
            topSection={<ChannelIntro channel={channel} />}
          />
          <div className={classes.composer}>
            <Composer
              key={channel.id}
              inputRef={input}
              placeholder={text.placeholder(name)}
              onSend={chat.send}
              bottomSection={
                <>
                  <Composer.Attach />
                  <Composer.Send />
                </>
              }
            />
          </div>
        </AppShell.Main>

        <TeamChatThread
          parent={chat.threadParent}
          replies={chat.threadReplies}
          channel={name}
          actions={actions}
          onSend={chat.sendReply}
          onClose={chat.closeThread}
        />
        <TeamChatShare
          message={chat.sharing}
          channels={chat.channels.filter(
            (item) => item.workspace === channel.workspace && item.id !== channel.id
          )}
          onShare={chat.shareTo}
          onClose={chat.cancelShare}
        />
        <Affix position={{ bottom: 20, right: 20 }}>
          <Transition mounted={chat.toast !== ''} transition="slide-up">
            {(styles) => (
              <Notification style={styles} role="status" withCloseButton={false} withBorder>
                {toast.current}
              </Notification>
            )}
          </Transition>
        </Affix>
      </AppShell>
    </MantineThemeProvider>
  );
}

import {
  ActionIcon,
  AppShell,
  CloseButton,
  Group,
  MantineThemeProvider,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { EmojiPickerPopover } from '@mantine/emoji';
import { useDidUpdate, useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconChevronLeft, IconHash, IconMoodSmile, IconUsers } from '@tabler/icons-react';
import { ChatMessage, Composer, MessageList, MessageListItemContext } from 'mantine-chat';
import React, { useCallback, useRef } from 'react';
import { useListScreen } from '../../Messenger/use-list-screen';
import { Channel, me, mentionsMe } from './community-chat-data';
import { text } from './community-chat-text';
import { attachButton, communityChatTheme, emojiData } from './community-chat-theme';
import classes from './CommunityChat.module.css';
import { CommunityChatMembers } from './CommunityChatMembers';
import { CommunityChatMessage } from './CommunityChatMessage';
import { CommunityChatSidebar } from './CommunityChatSidebar';
import { CommunityChatThread } from './CommunityChatThread';
import { useCommunityChat } from './use-community-chat';

interface CommunityChatProps {
  /** Controls at the end of the top bar, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

interface ChannelHeaderProps {
  channel: Channel;
  /** The member list shows beside the channel on a wide screen */
  membersOpen: boolean;

  /** The member list covers the channel on a narrow screen */
  narrowOpen: boolean;
  onBack: () => void;
  onToggleMembers: () => void;
  onToggleNarrow: () => void;
}

/** Name and topic of the open channel and the switch of the member list; a back arrow on a phone */
function ChannelHeader(props: ChannelHeaderProps) {
  const { channel, membersOpen, narrowOpen, onBack, onToggleMembers, onToggleNarrow } = props;

  return (
    <Group className={classes.header} h={48} px="md" gap="xs" wrap="nowrap">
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
      <IconHash size={20} aria-hidden className={classes.hash} />
      <Title order={2} size="sm" lineClamp={1}>
        {channel.name}
      </Title>
      <Text size="sm" c="dimmed" truncate flex={1} className={classes.topic} visibleFrom="xs">
        {channel.topic}
      </Text>
      {(['wide', 'narrow'] as const).map((screen) => {
        const open = screen === 'wide' ? membersOpen : narrowOpen;
        const label = open ? text.hideMembers : text.showMembers;

        return (
          <Tooltip key={screen} label={label} floatingStrategy="fixed">
            <ActionIcon
              className={classes.membersToggle}
              variant="subtle"
              color="gray"
              size="lg"
              ml="auto"
              aria-label={text.members}
              aria-pressed={open}
              onClick={screen === 'wide' ? onToggleMembers : onToggleNarrow}
              {...(screen === 'wide' ? { visibleFrom: 'md' } : { hiddenFrom: 'md' })}
            >
              <IconUsers size={20} />
            </ActionIcon>
          </Tooltip>
        );
      })}
    </Group>
  );
}

/** The start of a channel: it scrolls away with the first messages */
function ChannelIntro({ channel }: { channel: Channel }) {
  return (
    <Stack gap={4} px="md" pb="xs">
      <ThemeIcon size={56} radius="xl" variant="light" color="gray">
        <IconHash size={32} aria-hidden />
      </ThemeIcon>
      <Title order={3} size="h3">
        {text.introTitle(channel.name)}
      </Title>
      <Text size="sm" c="dimmed">
        {text.introText(channel.name)} {channel.topic}
      </Text>
    </Stack>
  );
}

/** A community chat: servers, channels, a dense row layout and a member list */
export function CommunityChat({ headerSection }: CommunityChatProps) {
  const chat = useCommunityChat();
  const { channel, actions } = chat;
  const { listOpen, listHidden, showThread: showChannel, showList } = useListScreen();
  // The member list is open on a wide screen and closed on a narrow one, each with its own switch
  const [wideMembers, wide] = useDisclosure(true);
  const [narrowMembers, narrow] = useDisclosure(false);
  const theme = useMantineTheme();
  const wideScreen = useMediaQuery(`(min-width: ${theme.breakpoints.md})`, true);
  const navbar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const insert = useRef<(text: string) => void>(null);
  const scrollToMessage = useRef<(id: string) => void>(null);
  // Back from a channel on a phone: focus goes to its row, not to the page
  useDidUpdate(() => {
    if (listOpen) {
      navbar.current?.querySelector<HTMLElement>('[aria-current="true"][data-active]')?.focus();
    }
  }, [listOpen]);
  // Each channel has a composer of its own, and Reply names a message in it
  useDidUpdate(() => input.current?.focus(), [channel.id, chat.replyTo?.id]);
  const jumpTo = useCallback((id: string) => scrollToMessage.current?.(id), []);
  const renderMessage = useCallback(
    (message: ChatMessage, { continued }: MessageListItemContext) => (
      <CommunityChatMessage
        message={message}
        continued={continued}
        actions={actions}
        onQuoteClick={jumpTo}
      />
    ),
    [actions, jumpTo]
  );
  const thread = chat.threadParent !== undefined;

  return (
    <MantineThemeProvider theme={communityChatTheme}>
      <AppShell
        className={`${classes.vars} ${classes.shell}`}
        header={{ height: 48 }}
        navbar={{ width: 312, breakpoint: 'sm', collapsed: { mobile: !listOpen } }}
        aside={{
          width: thread ? 400 : 240,
          breakpoint: 'md',
          collapsed: { mobile: !thread && !narrowMembers, desktop: !thread && !wideMembers },
        }}
      >
        <AppShell.Header className={classes.topbar}>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Title order={1} size="h6">
              {text.app}
            </Title>
            {headerSection}
          </Group>
        </AppShell.Header>

        <CommunityChatSidebar
          ref={navbar}
          inert={listHidden}
          channels={chat.channels}
          value={channel.id}
          onChange={(id) => {
            chat.select(id);
            showChannel();
            // The open channel keeps its composer: no effect runs for it
            input.current?.focus();
          }}
        />

        <AppShell.Main
          className={classes.main}
          // On a phone the sidebar covers the channel: keep the channel away from the keyboard and screen readers
          display={listOpen ? { base: 'none', sm: 'grid' } : 'grid'}
        >
          <ChannelHeader
            channel={channel}
            membersOpen={wideMembers}
            onBack={showList}
            narrowOpen={narrowMembers}
            onToggleMembers={wide.toggle}
            onToggleNarrow={narrow.toggle}
          />
          <MessageList
            key={channel.id}
            className={classes.messages}
            messages={chat.messages}
            renderMessage={renderMessage}
            currentUserId={me.id}
            unreadFrom={chat.unreadFrom}
            scrollToMessageRef={scrollToMessage}
            jumpProps={{ fullWidth: true, variant: 'filled', radius: 'md' }}
            // A busy channel: screen readers hear only the messages that mention you
            shouldAnnounce={channel.busy ? mentionsMe : undefined}
            topSection={<ChannelIntro channel={channel} />}
          />
          <div className={classes.composer}>
            <Composer
              key={channel.id}
              inputRef={input}
              insertRef={insert}
              placeholder={text.placeholder(channel.name)}
              labels={{ attach: text.attach }}
              replyTo={chat.replyTo}
              onReplyCancel={chat.cancelReply}
              onSend={chat.send}
              leftSection={attachButton}
              rightSection={
                <EmojiPickerPopover
                  data={emojiData}
                  onEmojiSelect={({ emoji }) => insert.current?.(emoji)}
                  popoverProps={{ onExitTransitionEnd: () => input.current?.focus() }}
                >
                  <ActionIcon variant="subtle" color="gray" aria-label={text.emoji}>
                    <IconMoodSmile size={20} />
                  </ActionIcon>
                </EmojiPickerPopover>
              }
            />
          </div>
          <MessageList.Typing
            className={classes.typing}
            typing={chat.typing ? [chat.typing] : []}
          />
        </AppShell.Main>

        <AppShell.Aside
          className={classes.aside}
          aria-label={thread ? text.thread : text.members}
          inert={!thread && !(wideScreen ? wideMembers : narrowMembers)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !event.defaultPrevented && thread) {
              chat.closeThread();
            }
          }}
        >
          <CommunityChatThread
            parent={chat.threadParent}
            replies={chat.threadReplies}
            actions={actions}
            onSend={chat.sendReply}
            onClose={chat.closeThread}
          />
          {!thread && (
            <>
              <Group
                px="md"
                h={48}
                justify="space-between"
                className={classes.header}
                hiddenFrom="md"
              >
                <Title order={2} size="sm">
                  {text.members}
                </Title>
                <CloseButton aria-label={text.hideMembers} onClick={narrow.close} />
              </Group>
              <CommunityChatMembers />
            </>
          )}
        </AppShell.Aside>
      </AppShell>
    </MantineThemeProvider>
  );
}

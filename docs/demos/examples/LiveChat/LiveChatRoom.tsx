import { Button, Group, Paper, Text, Title } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { IconClockHour4, IconPin, IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';
import { ChatMessage, Composer, MessageList } from 'mantine-chat';
import React, { useCallback, useRef } from 'react';
import { isStaff, me, pinnedMessage } from './live-chat.data';
import { text } from './live-chat.text';
import classes from './LiveChat.module.css';
import { LiveChatMessage } from './LiveChatMessage';
import { useLiveChat, type UseLiveChatOptions } from './use-live-chat';
import { useSlowMode } from './use-slow-mode';

export interface LiveChatRoomProps extends UseLiveChatOptions {
  /** Seconds a viewer waits between two messages */
  slowModeSeconds: number;
}

const LABELS = {
  list: text.messages,
  jumpToLatest: text.jumpToLatest,
  newMessages: text.newMessages,
  loadingOlder: text.loadingOlder,
};
const CLASS_NAMES = { list: classes.list, virtualRow: classes.row };
const JUMP_PROPS = { variant: 'filled', color: 'blue.8', radius: 'xl', size: 'xs' } as const;

/** The chat of the event: a pinned message, the busy room and a composer in slow mode */
export function LiveChatRoom({ slowModeSeconds, ...options }: LiveChatRoomProps) {
  const chat = useLiveChat(options);
  const slow = useSlowMode(slowModeSeconds);
  const input = useRef<HTMLTextAreaElement>(null);
  const announce = useRef<(text: string) => void>(null);
  const { react } = chat;
  const renderMessage = useCallback(
    (message: ChatMessage) => <LiveChatMessage message={message} onReact={react} inline />,
    [react]
  );

  // A disabled text box loses focus: it comes back once the wait is over
  useDidUpdate(() => {
    if (slow.waiting) {
      announce.current?.(text.slowModeWait(slowModeSeconds));
      return;
    }

    announce.current?.(text.slowModeReady);

    if (document.activeElement === document.body) {
      input.current?.focus();
    }
  }, [slow.waiting]);

  return (
    <Paper component="section" className={classes.room} aria-labelledby="live-chat-title">
      <Group className={classes.roomHeader} justify="space-between" wrap="nowrap">
        <Title id="live-chat-title" order={2} size="h5">
          {text.chat}
        </Title>
        <Button
          size="compact-sm"
          variant="subtle"
          color="gray"
          aria-pressed={chat.paused}
          leftSection={chat.paused ? <IconPlayerPlay size={16} /> : <IconPlayerPause size={16} />}
          onClick={chat.togglePaused}
        >
          {chat.paused ? text.resume : text.pause}
        </Button>
      </Group>

      <Paper
        component="section"
        className={classes.pinned}
        withBorder
        radius="md"
        aria-label={text.pinned}
      >
        <Group gap={6} className={classes.pinnedLabel}>
          <IconPin size={14} aria-hidden />
          <Text size="xs" fw={600}>
            {text.pinned}
          </Text>
        </Group>
        <LiveChatMessage message={pinnedMessage} />
      </Paper>

      <Text role="status" size="xs" className={classes.paused}>
        {chat.paused ? text.paused : ''}
      </Text>

      <MessageList
        className={classes.messages}
        classNames={CLASS_NAMES}
        messages={chat.messages}
        renderMessage={renderMessage}
        currentUserId={me.id}
        virtualize
        hasOlder={chat.hasOlder}
        loadingOlder={chat.loadingOlder}
        onLoadOlder={chat.loadOlder}
        withDateDividers={false}
        shouldAnnounce={isStaff}
        announceRef={announce}
        jumpProps={JUMP_PROPS}
        labels={LABELS}
      />

      <div className={classes.composer}>
        <Composer
          inputRef={input}
          disabled={slow.waiting}
          placeholder={text.placeholder}
          withAttachButton={false}
          maxRows={3}
          radius="xl"
          onSend={(payload) => {
            chat.send(payload);
            slow.start();
          }}
        />
        <Group gap={6} className={classes.slowMode} data-waiting={slow.waiting || undefined}>
          <IconClockHour4 size={14} aria-hidden />
          <Text size="xs">
            {slow.waiting ? text.slowModeWait(slow.left) : text.slowModeOn(slowModeSeconds)}
          </Text>
        </Group>
      </div>
    </Paper>
  );
}

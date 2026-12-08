import { AppShell, Checkbox, CloseButton, Divider, Group, Text, Title } from '@mantine/core';
import { Composer, ComposerSendPayload, MessageList, type MessageListItem } from 'mantine-chat';
import React, { useCallback, useState } from 'react';
import { useThreadFocus } from '../../Messenger/use-thread-focus';
import type { TeamMessage } from './team-chat-data';
import { text } from './team-chat-text';
import classes from './TeamChat.module.css';
import { TeamChatMessage, useTeamMessages } from './TeamChatMessage';
import type { TeamChatActions } from './use-team-chat';

interface TeamChatThreadProps {
  /** The message the thread hangs on; the panel is closed without one */
  parent: TeamMessage | undefined;
  replies: TeamMessage[];

  /** `#launch`, for "Also send to" */
  channel: string;
  actions: TeamChatActions;
  onSend: (payload: ComposerSendPayload, alsoToChannel: boolean) => void;
  onClose: () => void;
}

/** A thread beside the channel, and over it on a phone: the first message, its replies and a composer */
export function TeamChatThread(props: TeamChatThreadProps) {
  const { parent, replies, channel, actions, onSend, onClose } = props;
  const [alsoSend, setAlsoSend] = useState(false);
  const input = useThreadFocus(parent?.id);
  const store = useTeamMessages(replies, actions, true);
  const renderReply = useCallback(
    ({ message, continued }: MessageListItem<TeamMessage>) => (
      <TeamChatMessage message={message} continued={continued} actions={actions} inThread />
    ),
    [actions]
  );

  if (!parent) {
    return null;
  }

  return (
    <AppShell.Aside
      aria-label={text.thread}
      className={classes.thread}
      onKeyDown={(event) => event.key === 'Escape' && !event.defaultPrevented && onClose()}
    >
      <Group px="md" h={56} justify="space-between" className={classes.header}>
        <Title order={2} size="sm">
          {text.thread}
        </Title>
        <CloseButton aria-label={text.closeThread} onClick={onClose} />
      </Group>
      <MessageList
        key={parent.id}
        className={classes.messages}
        store={store}
        renderMessage={renderReply}
        labels={{ list: text.replies }}
        dividers="none"
        emptyState={
          <Text size="sm" c="dimmed">
            {text.noReplies}
          </Text>
        }
        // The first message scrolls away with the replies
        topSection={
          <>
            <TeamChatMessage message={parent} store={store} actions={actions} inThread />
            {replies.length > 0 && (
              <Divider
                mt="xs"
                mx="md"
                labelPosition="left"
                label={text.replyCount(replies.length)}
              />
            )}
          </>
        }
      />
      <div className={classes.composer}>
        <Composer
          key={parent.id}
          inputRef={input}
          placeholder={text.replyPlaceholder}
          labels={{ input: text.replyInThread }}
          onSend={(payload) => {
            onSend(payload, alsoSend);
            setAlsoSend(false);
          }}
          bottomSection={
            <>
              <Composer.Attach />
              <Group gap="sm" wrap="nowrap">
                <Checkbox
                  size="xs"
                  label={text.alsoSend(channel)}
                  checked={alsoSend}
                  onChange={(event) => setAlsoSend(event.currentTarget.checked)}
                />
                <Composer.Send />
              </Group>
            </>
          }
        />
      </div>
    </AppShell.Aside>
  );
}

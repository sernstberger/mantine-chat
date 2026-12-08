import { CloseButton, Group, Text, Title } from '@mantine/core';
import {
  ChatMessage,
  Composer,
  ComposerSendPayload,
  MessageList,
  type MessageListItem,
} from 'mantine-chat';
import React, { useCallback } from 'react';
import { useThreadFocus } from '../../Messenger/use-thread-focus';
import { text } from './community-chat-text';
import { attachButton } from './community-chat-theme';
import classes from './CommunityChat.module.css';
import { CommunityChatMessage, useCommunityMessages } from './CommunityChatMessage';
import type { CommunityChatActions } from './use-community-chat';

interface CommunityChatThreadProps {
  /** The message the thread hangs on; the panel shows nothing without */
  parent: ChatMessage | undefined;
  replies: ChatMessage[];
  actions: CommunityChatActions;
  onSend: (payload: ComposerSendPayload) => void;
  onClose: () => void;
}

/** A thread in the side panel: the first message scrolls with its replies */
export function CommunityChatThread(props: CommunityChatThreadProps) {
  const { parent, replies, actions, onSend, onClose } = props;
  const input = useThreadFocus(parent?.id);
  const store = useCommunityMessages(replies, actions, true);
  const renderReply = useCallback(
    ({ message, continued }: MessageListItem) => (
      <CommunityChatMessage message={message} continued={continued} actions={actions} inThread />
    ),
    [actions]
  );

  if (!parent) {
    return null;
  }

  return (
    <>
      <Group px="md" h={48} justify="space-between" className={classes.header}>
        <Title order={2} size="sm">
          {text.thread}
        </Title>
        <CloseButton aria-label={text.closeThread} onClick={onClose} />
      </Group>
      <MessageList
        key={parent.id}
        className={classes.threadMessages}
        store={store}
        renderMessage={renderReply}
        labels={{ list: text.thread }}
        dividers="none"
        emptyState={
          <Text size="sm" c="dimmed">
            {text.threadStart}
          </Text>
        }
        topSection={
          <CommunityChatMessage message={parent} store={store} actions={actions} inThread />
        }
      />
      <div className={classes.composer}>
        <Composer
          key={parent.id}
          inputRef={input}
          placeholder={text.threadPlaceholder}
          labels={{ input: text.threadPlaceholder, attach: text.attach }}
          onSend={onSend}
          leftSection={attachButton}
        />
      </div>
    </>
  );
}

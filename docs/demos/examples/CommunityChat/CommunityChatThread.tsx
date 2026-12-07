import { CloseButton, Group, Text, Title } from '@mantine/core';
import { useFocusReturn } from '@mantine/hooks';
import { ChatMessage, Composer, ComposerSendPayload, MessageList } from 'mantine-chat';
import type { MessageListItemContext } from 'mantine-chat';
import React, { useCallback, useEffect, useRef } from 'react';
import { me } from './community-chat-data';
import { text } from './community-chat-text';
import { attachButton } from './community-chat-theme';
import classes from './CommunityChat.module.css';
import { CommunityChatMessage } from './CommunityChatMessage';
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
  // Closing puts focus back on what opened the panel
  useFocusReturn({ opened: parent !== undefined });
  const input = useRef<HTMLTextAreaElement>(null);
  // After the hook above has noted where focus was
  const parentId = parent?.id;
  useEffect(() => input.current?.focus(), [parentId]);
  const renderReply = useCallback(
    (message: ChatMessage, { continued }: MessageListItemContext) => (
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
        messages={replies}
        renderMessage={renderReply}
        currentUserId={me.id}
        labels={{ list: text.thread }}
        withDateDividers={false}
        emptySection={
          <Text size="sm" c="dimmed">
            {text.threadStart}
          </Text>
        }
        topSection={<CommunityChatMessage message={parent} actions={actions} inThread />}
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

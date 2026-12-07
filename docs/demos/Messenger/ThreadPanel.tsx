import { AppShell, Checkbox, CloseButton, Divider, Group, Title } from '@mantine/core';
import { useFocusReturn } from '@mantine/hooks';
import { ChatMessage, Composer, ComposerSendPayload, Message, MessageList } from 'mantine-chat';
import React, { useEffect, useRef, useState } from 'react';
import { DEMO_TIME_ZONE, me } from '../data';
import classes from './Messenger.module.css';

interface ThreadPanelProps {
  /** The message the thread hangs on; the panel is closed without one */
  parent: ChatMessage | undefined;
  replies: ChatMessage[];

  /** Name of the conversation, for "Also send to" */
  conversation: string;
  onSend: (payload: ComposerSendPayload, alsoToConversation: boolean) => void;
  onClose: () => void;
}

const replyProps = { timeDisplay: 'never' } as const;

/** A thread beside the conversation: the first message, its replies and a composer of its own */
export function ThreadPanel({ parent, replies, conversation, onSend, onClose }: ThreadPanelProps) {
  const [alsoSend, setAlsoSend] = useState(false);
  // Closing puts focus back on the thread summary that opened the panel
  useFocusReturn({ opened: parent !== undefined });
  const input = useRef<HTMLTextAreaElement>(null);
  const parentId = parent?.id;
  // After the hook above has noted where focus was
  useEffect(() => input.current?.focus(), [parentId]);

  if (!parent) {
    return null;
  }

  return (
    <AppShell.Aside
      aria-label="Thread"
      className={classes.thread}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <Group px="md" h={56} justify="space-between" className={classes.contact}>
        <Title order={2} size="sm">
          Thread
        </Title>
        <CloseButton aria-label="Close thread" onClick={onClose} />
      </Group>
      <MessageList
        key={parent.id}
        className={classes.messages}
        messages={replies}
        messageProps={replyProps}
        currentUserId={me.id}
        timeZone={DEMO_TIME_ZONE}
        labels={{ list: 'Replies' }}
        // The first message scrolls away with the replies, as the start of a channel does
        topSection={
          <>
            {/* The divider below counts the replies: no summary on the message here */}
            <Message
              message={{ ...parent, thread: undefined }}
              own={false}
              timeZone={DEMO_TIME_ZONE}
            />
            <Divider
              mt="sm"
              labelPosition="left"
              label={replies.length === 1 ? '1 reply' : `${replies.length} replies`}
            />
          </>
        }
      />
      <div className={classes.composer}>
        <Composer
          key={parent.id}
          inputRef={input}
          labels={{ input: 'Reply in thread' }}
          onSend={(payload) => {
            onSend(payload, alsoSend);
            setAlsoSend(false);
          }}
          bottomSection={
            <Checkbox
              size="xs"
              label={`Also send to ${conversation}`}
              checked={alsoSend}
              onChange={(event) => setAlsoSend(event.currentTarget.checked)}
            />
          }
        />
      </div>
    </AppShell.Aside>
  );
}

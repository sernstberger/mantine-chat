import { Badge } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import { roleOf } from './live-chat.data';
import { text } from './live-chat.text';
import classes from './LiveChat.module.css';

const INLINE = { root: classes.inline, author: classes.author };

interface LiveChatMessageProps {
  message: ChatMessage;

  /** A row of the room: the name and the text on one line, and a reaction button; the pinned message has the text under the name */
  inline?: boolean;
}

/** The badge after the name of the host and of a moderator */
function RoleBadge({ message }: { message: ChatMessage }) {
  const role = roleOf(message.author);

  if (role === 'host') {
    return (
      <Badge size="xs" color="red.8" radius="sm" className={classes.badge}>
        {text.host}
      </Badge>
    );
  }

  return role === 'moderator' ? (
    <Badge size="xs" color="green" variant="light" radius="sm" className={classes.badge}>
      {text.moderator}
    </Badge>
  ) : null;
}

/** One compact row of the room: a colored name with its badge, the text and the reactions */
export function LiveChatMessage({ message, inline }: LiveChatMessageProps) {
  const author = <Message.Author rightSection={<RoleBadge message={message} />} />;

  return (
    <Message
      message={message}
      variant="row"
      className={classes.message}
      classNames={inline ? INLINE : undefined}
      timeZone={DEMO_TIME_ZONE}
      data-role={roleOf(message.author)}
    >
      {!inline && author}
      <Message.Body>
        {inline && author}
        <Message.Parts />
      </Message.Body>
      {inline && (
        <Message.Actions position="floating">
          <Message.ReactAction />
        </Message.Actions>
      )}
      <Message.Reactions />
    </Message>
  );
}

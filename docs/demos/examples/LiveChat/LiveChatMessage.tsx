import data from '@emoji-mart/data';
import { Badge } from '@mantine/core';
import { emojiMartAdapter } from '@mantine/emoji';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import { colorOf, roleOf } from './live-chat.data';
import { text } from './live-chat.text';
import classes from './LiveChat.module.css';

const emojiData = emojiMartAdapter(data);
const INLINE = { root: classes.inline, author: classes.author, body: classes.body };

interface LiveChatMessageProps {
  message: ChatMessage;

  /** The name and the text on one line, as in the room; the pinned message has the text under the name */
  inline?: boolean;
  onReact?: (message: ChatMessage, emoji: string) => void;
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
export function LiveChatMessage({ message, inline, onReact }: LiveChatMessageProps) {
  return (
    <Message
      message={message}
      variant="row"
      className={classes.message}
      classNames={inline ? INLINE : undefined}
      getAuthorColor={colorOf}
      timeZone={DEMO_TIME_ZONE}
      onReact={onReact}
      emojiData={emojiData}
      actionsPosition="floating"
      data-role={roleOf(message.author)}
    >
      <Message.Author rightSection={<RoleBadge message={message} />} />
      <Message.Body>
        <Message.Parts />
      </Message.Body>
      {onReact && (
        <Message.Actions>
          <Message.ReactAction />
        </Message.Actions>
      )}
      <Message.Reactions />
    </Message>
  );
}

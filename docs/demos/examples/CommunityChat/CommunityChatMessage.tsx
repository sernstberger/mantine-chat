import { Anchor, Badge, Paper, Text } from '@mantine/core';
import { IconMessageCirclePlus } from '@tabler/icons-react';
import { ChatMessage, ChatMessagePart, Message } from 'mantine-chat';
import React from 'react';
import { EmbedPart, roleOf } from './community-chat-data';
import { text } from './community-chat-text';
import classes from './CommunityChat.module.css';
import type { CommunityChatActions } from './use-community-chat';

interface CommunityChatMessageProps {
  message: ChatMessage;

  /** Follows a message of the same author: no avatar or name, and the time shows in the gutter */
  continued?: boolean;
  actions: CommunityChatActions;

  /** A message of the thread panel: no reply and no thread of its own */
  inThread?: boolean;

  /** Called with the `id` of the message that the line above an answer names */
  onQuoteClick?: (id: string) => void;
}

/** The preview card of a link: a part of the app's own, rendered by `renderPart` */
function renderEmbed(part: ChatMessagePart) {
  if (part.type !== 'data-embed') {
    return undefined;
  }

  const { url, site, title, description } = (part as EmbedPart).data;

  return (
    <Paper className={classes.embed} withBorder p="sm" maw={440}>
      <Text size="xs" c="dimmed">
        {site}
      </Text>
      <Anchor href={url} target="_blank" rel="noreferrer" fw={600} size="sm">
        {title}
      </Anchor>
      <Text size="sm">{description}</Text>
    </Paper>
  );
}

/** One row of the community chat; its look and app-wide settings come from the theme */
export function CommunityChatMessage(props: CommunityChatMessageProps) {
  const { message, actions, inThread, onQuoteClick } = props;
  // An answer starts a group of its own, under the line that names what it answers
  const continued = props.continued && !message.replyTo;
  const role = roleOf(message);

  return (
    <Message
      message={message}
      continued={continued}
      onReact={actions.react}
      onReply={inThread ? undefined : actions.reply}
      onEdit={actions.edit}
      onDelete={actions.remove}
      onThreadOpen={inThread ? undefined : actions.openThread}
      onQuoteClick={onQuoteClick}
      renderPart={renderEmbed}
      renderMenu={() => (
        <>
          <Message.CopyAction />
          <Message.EditAction />
          <Message.DeleteAction />
        </>
      )}
    >
      <Message.Quote />
      {!continued && <Message.Avatar />}
      {!continued && (
        <Message.Author
          mod={{ role }}
          rightSection={
            role === 'moderator' ? (
              <Badge className={classes.roleBadge} size="xs" variant="light" radius="sm">
                {text.moderator}
              </Badge>
            ) : undefined
          }
        />
      )}
      <Message.Time />
      <Message.Body>
        <Message.Parts />
        <Message.Edited />
      </Message.Body>
      <Message.Actions>
        <Message.ReactAction />
        <Message.ReplyAction />
        {!inThread && !message.thread && (
          <Message.Action label={text.createThread} onClick={() => actions.openThread(message)}>
            <IconMessageCirclePlus size={16} />
          </Message.Action>
        )}
        <Message.MoreAction />
      </Message.Actions>
      <Message.Reactions />
      <Message.Thread />
      <Message.Meta>
        <Message.Status />
      </Message.Meta>
    </Message>
  );
}

import {
  IconLink,
  IconMessageCircle,
  IconPin,
  IconPinnedOff,
  IconShare3,
} from '@tabler/icons-react';
import { Message } from 'mantine-chat';
import React from 'react';
import type { TeamMessage } from './team-chat-data';
import { text } from './team-chat-text';
import classes from './TeamChat.module.css';
import type { TeamChatActions } from './use-team-chat';

interface TeamChatMessageProps {
  message: TeamMessage;

  /** Follows a message of the same author: no avatar or name, and the time shows in the gutter */
  continued?: boolean;
  actions: TeamChatActions;

  /** A message of the thread panel: no thread of its own */
  inThread?: boolean;
}

/** One row of the team chat; its look and app-wide settings come from the theme */
export function TeamChatMessage({ message, continued, actions, inThread }: TeamChatMessageProps) {
  return (
    <Message
      message={message}
      continued={continued}
      mod={{ pinned: message.pinned }}
      onReact={actions.react}
      onEdit={actions.edit}
      onDelete={actions.remove}
      onOpenThread={inThread ? undefined : actions.openThread}
      renderMenu={() => (
        <>
          <Message.Action label={text.copyLink} onClick={() => actions.copyLink(message)}>
            <IconLink size={16} />
          </Message.Action>
          <Message.Action
            label={message.pinned ? text.unpin : text.pin}
            onClick={() => actions.togglePin(message)}
          >
            {message.pinned ? <IconPinnedOff size={16} /> : <IconPin size={16} />}
          </Message.Action>
          <Message.EditAction />
          <Message.DeleteAction />
        </>
      )}
    >
      {message.pinned && (
        <span className={classes.pinnedNote}>
          <IconPin size={12} aria-hidden />
          {text.pinnedByYou}
        </span>
      )}
      {!continued && <Message.Avatar />}
      {!continued && <Message.Author />}
      <Message.Time />
      <Message.Quote />
      <Message.Body>
        <Message.Parts />
        <Message.Edited />
      </Message.Body>
      <Message.Actions>
        <Message.ReactAction />
        {!inThread && (
          <Message.Action label={text.replyInThread} onClick={() => actions.openThread(message)}>
            <IconMessageCircle size={16} />
          </Message.Action>
        )}
        <Message.Action label={text.share} onClick={() => actions.share(message)}>
          <IconShare3 size={16} />
        </Message.Action>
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

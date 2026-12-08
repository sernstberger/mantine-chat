import {
  IconLink,
  IconMessageCircle,
  IconPin,
  IconPinnedOff,
  IconShare3,
} from '@tabler/icons-react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { Message, MessageListStore, useMessageList } from 'mantine-chat';
import React, { useCallback } from 'react';
import { me, type TeamMessage } from './team-chat-data';
import { text } from './team-chat-text';
import classes from './TeamChat.module.css';
import type { TeamChatActions } from './use-team-chat';

const emojiData = emojiMartAdapter(data);

// You are an admin: Delete shows on the messages of others too
const anyMessage = () => true;

/** The store of a list of the team chat: the channel, or the replies of a thread, which open no thread of their own */
export function useTeamMessages(
  messages: TeamMessage[],
  actions: TeamChatActions,
  inThread = false
) {
  const renderMenu = useCallback(
    ({ message }: { message: TeamMessage }) => (
      <>
        <Message.Action label={text.copyLink} onClick={() => actions.copyLink(message)}>
          <IconLink size={16} />
        </Message.Action>
        <Message.Action
          label={message.payload?.pinned ? text.unpin : text.pin}
          onClick={() => actions.togglePin(message)}
        >
          {message.payload?.pinned ? <IconPinnedOff size={16} /> : <IconPin size={16} />}
        </Message.Action>
        <Message.EditAction />
        <Message.DeleteAction />
      </>
    ),
    [actions]
  );

  return useMessageList<TeamMessage>({
    messages,
    currentUserId: me.id,
    emojiData,
    canDelete: anyMessage,
    onReact: actions.react,
    onEdit: actions.edit,
    onDelete: actions.remove,
    onThreadOpen: inThread ? undefined : actions.openThread,
    renderMenu,
  });
}

interface TeamChatMessageProps {
  message: TeamMessage;

  /** The store of the thread, for its first message above the replies */
  store?: MessageListStore<TeamMessage>;

  /** Follows a message of the same author: no avatar or name, and the time shows in the gutter */
  continued?: boolean;
  actions: TeamChatActions;

  /** A message of the thread panel: no thread of its own */
  inThread?: boolean;
}

/** One row of the team chat; its look and app-wide settings come from the theme */
export function TeamChatMessage(props: TeamChatMessageProps) {
  const { message, store, continued, actions, inThread } = props;
  const pinned = message.payload?.pinned;

  return (
    <Message message={message} store={store} continued={continued} mod={{ pinned }}>
      {pinned && (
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

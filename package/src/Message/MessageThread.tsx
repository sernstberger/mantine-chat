import {
  Avatar,
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useProps,
} from '@mantine/core';
import React from 'react';
import { readableInitials } from '../utils/colors';
import { formatShort, toDate } from '../utils/format';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageThreadProps
  extends BoxProps, CompoundStylesApiProps<MessageThreadFactory>, ElementProps<'div'> {}

export type MessageThreadFactory = Factory<{
  props: MessageThreadProps;
  ref: HTMLDivElement;
  stylesNames: 'thread';
  compound: true;
}>;

/** Summary of the thread under the message: who replied last, how many replies and when the last one came. A button when `onOpenThread` is set */
export const MessageThread = factory<MessageThreadFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageThread',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { message, getStyles, unstyled, labels, onOpenThread } = ctx;
  const { thread } = message;

  if (!thread || thread.count === 0) {
    return null;
  }

  const time = thread.lastReplyAt === undefined ? '' : formatShort(thread.lastReplyAt, ctx);
  const root = {
    id: ctx.ids.thread,
    'data-unread': Boolean(thread.unread) || undefined,
    ...(onOpenThread && {
      component: UnstyledButton,
      unstyled,
      onClick: () => onOpenThread(message),
    }),
  };

  return (
    <Box {...root} {...getStyles('thread', { className, style, classNames, styles })} {...others}>
      {thread.participants && (
        <Avatar.Group aria-hidden unstyled={unstyled} {...getStyles('threadAvatars')}>
          {thread.participants.map((user) => (
            <Avatar
              key={user.id}
              src={user.avatar}
              name={user.name}
              color="initials"
              vars={readableInitials}
              size="sm"
              unstyled={unstyled}
            />
          ))}
        </Avatar.Group>
      )}
      <span {...getStyles('threadCount')}>{labels.replies(thread.count)}</span>
      {time && (
        <time dateTime={toDate(thread.lastReplyAt!).toISOString()} {...getStyles('threadTime')}>
          {labels.lastReply(time)}
        </time>
      )}
      {Boolean(thread.unread) && (
        <span {...getStyles('threadUnread')}>
          {thread.unread === true
            ? labels.newReplies
            : labels.unreadReplies(thread.unread as number)}
        </span>
      )}
    </Box>
  );
});

MessageThread.displayName = 'mantine-chat/MessageThread';
MessageThread.classes = classes;

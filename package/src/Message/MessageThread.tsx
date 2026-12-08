import {
  AvatarProps,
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
import { INITIALS_COLORS } from '../utils/colors';
import { formatShort, toDate } from '../utils/format';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageThreadProps
  extends BoxProps, CompoundStylesApiProps<MessageThreadFactory>, ElementProps<'div'> {
  /** Props passed down to each avatar of the people who replied, for example `allowedInitialsColors` */
  avatarProps?: Partial<AvatarProps>;
}

export type MessageThreadStylesNames =
  | 'thread'
  | 'threadAvatars'
  | 'threadCount'
  | 'threadTime'
  | 'threadUnread';

export type MessageThreadFactory = Factory<{
  props: MessageThreadProps;
  ref: HTMLDivElement;
  stylesNames: MessageThreadStylesNames;
  compound: true;
}>;

/** Summary of the thread under the message: who replied last, how many replies and when the last one came. A button when `onThreadOpen` is set */
export const MessageThread = factory<MessageThreadFactory>((_props) => {
  const { classNames, className, style, styles, vars, avatarProps, ...others } = useProps(
    'MessageThread',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { message, getStyles, unstyled, labels, onThreadOpen } = ctx;
  const { thread } = message;

  if (!thread || thread.count === 0) {
    return null;
  }

  const time = thread.lastReplyAt === undefined ? '' : formatShort(thread.lastReplyAt, ctx);
  const own = { classNames, styles };
  const root = {
    id: ctx.ids.thread,
    'data-unread': Boolean(thread.unread) || undefined,
    ...(onThreadOpen && {
      component: UnstyledButton,
      unstyled,
      onClick: () => onThreadOpen(message),
    }),
  };

  return (
    <Box {...root} {...getStyles('thread', { className, style, ...own })} {...others}>
      {thread.participants && (
        <Avatar.Group aria-hidden unstyled={unstyled} {...getStyles('threadAvatars', own)}>
          {thread.participants.map((user) => (
            <Avatar
              key={user.id}
              src={user.avatar}
              name={user.name}
              color="initials"
              allowedInitialsColors={INITIALS_COLORS}
              size="sm"
              unstyled={unstyled}
              {...avatarProps}
            />
          ))}
        </Avatar.Group>
      )}
      <span {...getStyles('threadCount', own)}>{labels.replies(thread.count)}</span>
      {time && (
        <time
          dateTime={toDate(thread.lastReplyAt!).toISOString()}
          {...getStyles('threadTime', own)}
        >
          {labels.lastReply(time)}
        </time>
      )}
      {Boolean(thread.unread) && (
        <span {...getStyles('threadUnread', own)}>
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

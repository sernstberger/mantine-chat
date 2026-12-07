import {
  Box,
  Button,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import type { ChatMessage, ChatMessageStatus } from '../types';
import { formatTime, toDate } from '../utils/format';
import { isFailedAnswer } from '../utils/message';
import type { MessageLabels } from './Message.labels';

export interface MessageMetaProps
  extends BoxProps, CompoundStylesApiProps<MessageMetaFactory>, ElementProps<'div'> {}

export type MessageMetaFactory = Factory<{
  props: MessageMetaProps;
  ref: HTMLDivElement;
  stylesNames: 'meta';
  compound: true;
}>;

const STATUS_LABELS = {
  sending: 'sending',
  delivered: 'delivered',
  read: 'read',
  error: 'error',
  cancelled: 'cancelled',
  sent: undefined,
  streaming: undefined,
} satisfies Record<ChatMessageStatus, keyof MessageLabels | undefined>;

/** A deleted message has no status, and a failed answer says so in its alert */
function getStatusLabel(message: ChatMessage) {
  const hidden = message.deleted || isFailedAnswer(message);
  return hidden ? undefined : message.status && STATUS_LABELS[message.status];
}

/** Time of the message and its status in words, or its children; without `withTime` only a status shows, with its time */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { createdAt, status, deleted, edited } = ctx.message;
  const statusLabel = getStatusLabel(ctx.message);
  const text = formatTime(createdAt, ctx);
  const time = text && <time dateTime={toDate(createdAt).toISOString()}>{text}</time>;

  return (
    <Box
      mod={{ hidden: !ctx.withTime && !statusLabel && !edited && children === undefined }}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? (
        <>
          {ctx.withTime && time}
          {edited && !deleted && <span>{ctx.labels.edited}</span>}
          {statusLabel && <span data-status={status}>{ctx.labels[statusLabel]}</span>}
          {!ctx.withTime && time}
          {statusLabel === 'error' && ctx.onRetry && (
            <Button
              size="compact-xs"
              variant="subtle"
              unstyled={ctx.unstyled}
              onClick={() => ctx.onRetry!(ctx.message)}
              {...ctx.getStyles('retry')}
            >
              {ctx.labels.retry}
            </Button>
          )}
        </>
      )}
    </Box>
  );
});

MessageMeta.displayName = 'MessageMeta';
MessageMeta.classes = classes;

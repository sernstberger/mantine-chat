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
import classes from './Message.module.css';
import { useMessageContext } from './Message.context';
import type { ChatMessageStatus } from '../types';
import { formatTime, toDate } from '../utils/format';
import type { MessageLabels } from './Message.labels';

export interface MessageMetaProps
  extends BoxProps, CompoundStylesApiProps<MessageMetaFactory>, ElementProps<'div'> {}

export type MessageMetaFactory = Factory<{
  props: MessageMetaProps;
  ref: HTMLDivElement;
  stylesNames: 'meta';
  compound: true;
}>;

const STATUS_LABELS: Partial<Record<ChatMessageStatus, keyof MessageLabels>> = {
  sending: 'sending',
  delivered: 'delivered',
  read: 'read',
  error: 'error',
  cancelled: 'cancelled',
};

/** Time of the message and its status in words, or its children; without `withTime` only a status shows, with its time */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { createdAt, role } = ctx.message;
  // A failed answer says so in the alert of Message.AnswerActions
  const status =
    role === 'assistant' && ctx.message.status === 'error' ? undefined : ctx.message.status;
  const statusLabel = status && STATUS_LABELS[status];
  const text = formatTime(createdAt, ctx);
  const time = text && <time dateTime={toDate(createdAt).toISOString()}>{text}</time>;

  return (
    <Box
      mod={{ hidden: !ctx.withTime && !statusLabel && children === undefined }}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? (
        <>
          {ctx.withTime && time}
          {statusLabel && <span data-status={status}>{ctx.labels[statusLabel]}</span>}
          {!ctx.withTime && time}
          {status === 'error' && ctx.onRetry && (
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

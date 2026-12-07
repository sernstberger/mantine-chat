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
import { formatTime, toDate } from '../utils/format';
import { getStatusLabel } from './Message.words';

export interface MessageMetaProps
  extends BoxProps, CompoundStylesApiProps<MessageMetaFactory>, ElementProps<'div'> {}

export type MessageMetaFactory = Factory<{
  props: MessageMetaProps;
  ref: HTMLDivElement;
  stylesNames: 'meta';
  compound: true;
}>;

/** The time, whether the message was edited, its status in words and Retry after a send that failed */
function DefaultMeta({ statusLabel }: { statusLabel: ReturnType<typeof getStatusLabel> }) {
  const ctx = useMessageContext();
  const { createdAt, status, deleted, edited } = ctx.message;
  const wasEdited = edited && !deleted;
  const text = formatTime(createdAt, ctx);
  const time = text && (
    <time id={ctx.ids.time} dateTime={toDate(createdAt).toISOString()}>
      {text}
    </time>
  );

  return (
    <>
      {ctx.withTime && time}
      {(wasEdited || statusLabel) && (
        <span id={ctx.ids.state} {...ctx.getStyles('state')}>
          {wasEdited && <span>{ctx.labels.edited}</span>}
          {statusLabel && <span data-status={status}>{ctx.labels[statusLabel]}</span>}
        </span>
      )}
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
  );
}

/** Time of the message and its status in words, or its children; without `withTime` only a status shows, with its time */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const statusLabel = getStatusLabel(ctx.message);
  const shown = ctx.withTime || statusLabel || ctx.message.edited || children !== undefined;

  return (
    <Box
      mod={{ hidden: !shown }}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? <DefaultMeta statusLabel={statusLabel} />}
    </Box>
  );
});

MessageMeta.displayName = 'MessageMeta';
MessageMeta.classes = classes;

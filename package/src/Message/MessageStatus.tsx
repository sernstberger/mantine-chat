import {
  Box,
  BoxProps,
  Button,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Tooltip,
  useProps,
} from '@mantine/core';
import React from 'react';
import type { ChatMessageStatus } from '../types';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { STATUS_ICONS } from './Message.icons';
import { getStatusLabel, getStatusWord } from './Message.words';

export type MessageStatusIcons = Partial<Record<ChatMessageStatus, React.ReactNode>>;

export interface MessageStatusProps
  extends BoxProps, CompoundStylesApiProps<MessageStatusFactory>, ElementProps<'span'> {
  /** Shows the status as an icon named by its word: a clock, one tick, two ticks, two bold ticks, an alert; `withStatusIcons` of `Message` by default */
  withIcons?: boolean;

  /** Your own icon for a status, with `withIcons`; a status without an icon stays in words */
  icons?: MessageStatusIcons;
}

export type MessageStatusFactory = Factory<{
  props: MessageStatusProps;
  ref: HTMLSpanElement;
  stylesNames: 'status' | 'state' | 'statusIcon' | 'retry';
  compound: true;
}>;

/** Whether the message was edited, its status in words or as an icon, and Retry after a send that failed; nothing without any of them */
export const MessageStatus = factory<MessageStatusFactory>((_props) => {
  const { classNames, className, style, styles, vars, withIcons, icons, ...others } = useProps(
    'MessageStatus',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { labels, unstyled, getStyles } = ctx;
  const { status, deleted, edited } = ctx.message;
  const iconsOn = withIcons ?? ctx.withStatusIcons;
  const label = getStatusLabel(ctx.message, { ...ctx, withStatusIcons: iconsOn });
  const word = label && getStatusWord(label, ctx.message, ctx);
  const icon = iconsOn && label && { ...STATUS_ICONS, ...icons }[status!];
  const wasEdited = edited && !deleted && ctx.editedPosition !== 'text';

  if (!wasEdited && !label) {
    return null;
  }

  return (
    <Box
      component="span"
      {...getStyles('status', { className, style, classNames, styles })}
      {...others}
    >
      <span id={ctx.ids.state} {...getStyles('state')}>
        {wasEdited && <span>{labels.edited}</span>}
        {icon ? (
          <Tooltip
            label={word}
            events={{ hover: true, focus: true, touch: true }}
            unstyled={unstyled}
          >
            <span role="img" aria-label={word} data-status={status} {...getStyles('statusIcon')}>
              {icon}
            </span>
          </Tooltip>
        ) : (
          word && <span data-status={status}>{word}</span>
        )}
      </span>
      {label === 'error' && ctx.onRetry && (
        <Button
          size="compact-sm"
          variant="subtle"
          unstyled={unstyled}
          onClick={() => ctx.onRetry!(ctx.message)}
          {...getStyles('retry')}
        >
          {labels.retry}
        </Button>
      )}
    </Box>
  );
});

MessageStatus.displayName = 'mantine-chat/MessageStatus';
MessageStatus.classes = classes;

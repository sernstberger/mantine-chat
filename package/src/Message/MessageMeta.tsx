import {
  Box,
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
import { getStatusLabel } from './Message.words';
import { MessageStatus } from './MessageStatus';
import { MessageTime } from './MessageTime';

export interface MessageMetaProps
  extends BoxProps, CompoundStylesApiProps<MessageMetaFactory>, ElementProps<'div'> {}

export type MessageMetaFactory = Factory<{
  props: MessageMetaProps;
  ref: HTMLDivElement;
  stylesNames: 'meta';
  compound: true;
}>;

/** `Message.Time` and `Message.Status`, or its children; without `withTime` only a status shows, with its time after it */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const statusLabel = getStatusLabel(ctx.message, ctx.withStatusIcons);
  const shown = ctx.withTime || statusLabel || ctx.message.edited || children !== undefined;

  return (
    <Box
      mod={{ hidden: !shown }}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? (
        <>
          {ctx.withTime && <MessageTime />}
          <MessageStatus />
          {!ctx.withTime && <MessageTime />}
        </>
      )}
    </Box>
  );
});

MessageMeta.displayName = 'mantine-chat/MessageMeta';
MessageMeta.classes = classes;

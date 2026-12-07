import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import React, { use } from 'react';
import { classes } from './Message.classes';
import { MessageBodyContext, useMessageContext } from './Message.context';
import { getStatusLabel } from './Message.words';
import { MessageEdited } from './MessageEdited';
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

/** `Message.Time`, `Message.Edited` and `Message.Status`, or its children: under the message, or in `Message.Body` after `Message.Parts`, where it shares the last line of the text */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, mod, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const inBody = use(MessageBodyContext);
  const statusLabel = getStatusLabel(ctx.message, ctx);
  const edited = ctx.message.edited && !ctx.message.deleted;
  const shown = ctx.withTime || statusLabel || edited || children !== undefined;

  return (
    <Box
      mod={[{ hidden: !shown, 'in-body': inBody }, mod]}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? (
        <>
          <MessageTime />
          <MessageEdited />
          <MessageStatus />
        </>
      )}
    </Box>
  );
});

MessageMeta.displayName = 'mantine-chat/MessageMeta';
MessageMeta.classes = classes;

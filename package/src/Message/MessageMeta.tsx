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

/** `Message.Time` and `Message.Status`, or its children; without `withTime`, and with `timePosition="top"`, only a status shows */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, mod, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const inBody = use(MessageBodyContext);
  const statusLabel = getStatusLabel(ctx.message, ctx);
  const timeHere = ctx.timePosition !== 'top';
  const edited = ctx.message.edited && ctx.editedPosition !== 'text';
  const shown = (ctx.withTime && timeHere) || statusLabel || edited || children !== undefined;

  return (
    <Box
      mod={[{ hidden: !shown, 'in-body': inBody }, mod]}
      {...ctx.getStyles('meta', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? (
        <>
          {timeHere && <MessageTime />}
          <MessageStatus />
        </>
      )}
    </Box>
  );
});

MessageMeta.displayName = 'mantine-chat/MessageMeta';
MessageMeta.classes = classes;

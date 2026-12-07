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
import { formatTime } from '../utils/format';
import { MessageParts } from './MessageParts';

export interface MessageBodyProps
  extends BoxProps, CompoundStylesApiProps<MessageBodyFactory>, ElementProps<'div'> {}

export type MessageBodyFactory = Factory<{
  props: MessageBodyProps;
  ref: HTMLDivElement;
  stylesNames: 'body';
  compound: true;
}>;

/** The bubble or row that holds `Message.Parts`, or its children */
export const MessageBody = factory<MessageBodyFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageBody',
    null,
    _props
  );
  const ctx = useMessageContext();

  return (
    <Box
      id={ctx.ids.body}
      title={ctx.withTime ? undefined : formatTime(ctx.message.createdAt, ctx) || undefined}
      {...ctx.getStyles('body', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? <MessageParts />}
    </Box>
  );
});

MessageBody.displayName = 'mantine-chat/MessageBody';
MessageBody.classes = classes;

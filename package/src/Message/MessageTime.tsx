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
import { formatTime, toDate } from '../utils/format';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageTimeProps
  extends BoxProps, CompoundStylesApiProps<MessageTimeFactory>, ElementProps<'time'> {}

export type MessageTimeFactory = Factory<{
  props: MessageTimeProps;
  ref: HTMLTimeElement;
  stylesNames: 'time';
  compound: true;
}>;

/** When the message was sent, 9:41 AM, or its children; nothing for a date that cannot be read. With `timeDisplay="never"` it stays in the page for screen readers only. In `Message.Meta` by default; on its own after `Message.Author` it shares the line of the author in a row */
export const MessageTime = factory<MessageTimeFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, mod, ...others } = useProps(
    'MessageTime',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { createdAt } = ctx.message;
  const text = formatTime(createdAt, ctx);

  if (!text) {
    return null;
  }

  return (
    <Box
      component="time"
      id={ctx.ids.time}
      dateTime={toDate(createdAt).toISOString()}
      mod={[{ hidden: !ctx.withTime }, mod]}
      {...ctx.getStyles('time', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? text}
    </Box>
  );
});

MessageTime.displayName = 'mantine-chat/MessageTime';
MessageTime.classes = classes;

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

export interface MessageEditedProps
  extends BoxProps, CompoundStylesApiProps<MessageEditedFactory>, ElementProps<'span'> {}

export type MessageEditedFactory = Factory<{
  props: MessageEditedProps;
  ref: HTMLSpanElement;
  stylesNames: 'edited';
  compound: true;
}>;

/** The note that the message was edited, or its children; nothing on a message that was not edited or was deleted. `Message.Meta` holds it by default; after `Message.Parts` in `Message.Body` it shares the last line of the text */
export const MessageEdited = factory<MessageEditedFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageEdited',
    null,
    _props
  );
  const ctx = useMessageContext();
  const inBody = use(MessageBodyContext);
  const { edited, deleted } = ctx.message;

  if (!edited || deleted || (inBody && ctx.editing)) {
    return null;
  }

  return (
    <Box
      component="span"
      id={ctx.ids.edited}
      {...ctx.getStyles('edited', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? ctx.labels.edited}
    </Box>
  );
});

MessageEdited.displayName = 'mantine-chat/MessageEdited';
MessageEdited.classes = classes;

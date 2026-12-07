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

export interface MessageAuthorProps
  extends BoxProps, CompoundStylesApiProps<MessageAuthorFactory>, ElementProps<'div'> {}

export type MessageAuthorFactory = Factory<{
  props: MessageAuthorProps;
  ref: HTMLDivElement;
  stylesNames: 'author';
  compound: true;
}>;

/** Name of the author, or its children */
export const MessageAuthor = factory<MessageAuthorFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageAuthor',
    null,
    _props
  );
  const ctx = useMessageContext();

  return (
    <Box
      id={ctx.ids.author}
      {...ctx.getStyles('author', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? ctx.message.author?.name}
    </Box>
  );
});

MessageAuthor.displayName = 'mantine-chat/MessageAuthor';
MessageAuthor.classes = classes;

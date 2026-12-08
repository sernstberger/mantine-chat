import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  MantineColor,
  useMantineTheme,
  useProps,
} from '@mantine/core';
import React, { useEffect } from 'react';
import { readableText } from '../utils/colors';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageAuthorProps
  extends BoxProps, CompoundStylesApiProps<MessageAuthorFactory>, ElementProps<'div', 'color'> {
  /** Key of `theme.colors` or any valid CSS color of the name; `getAuthorColor` of `Message` by default */
  color?: MantineColor;

  /** Content after the name, for example the badge of a role */
  rightSection?: React.ReactNode;
}

export type MessageAuthorFactory = Factory<{
  props: MessageAuthorProps;
  ref: HTMLDivElement;
  stylesNames: 'author';
  compound: true;
}>;

/** Name of the author, or its children, in a color of its own with `color`, and with a `rightSection` after it */
export const MessageAuthor = factory<MessageAuthorFactory>((_props) => {
  const props = useProps('MessageAuthor', null, _props);
  const { classNames, className, style, styles, vars, children, ...rest } = props;
  const { color, rightSection, mod, ...others } = rest;
  const ctx = useMessageContext();
  const theme = useMantineTheme();
  const { author } = ctx.message;
  const authorColor = color ?? (author && ctx.getAuthorColor?.(author));
  const colorVars = { '--message-author-color': readableText(authorColor, theme) };
  const withSection = rightSection !== undefined && rightSection !== null;
  const { setAuthorShown } = ctx;

  useEffect(() => {
    setAuthorShown(true);
    return () => setAuthorShown(false);
  }, [setAuthorShown]);

  return (
    <Box
      id={ctx.ids.author}
      mod={[{ 'with-right-section': withSection }, mod]}
      {...ctx.getStyles('author', { className, style: [colorVars, style], classNames, styles })}
      {...others}
    >
      {children ?? author?.name}
      {rightSection}
    </Box>
  );
});

MessageAuthor.displayName = 'mantine-chat/MessageAuthor';
MessageAuthor.classes = classes;

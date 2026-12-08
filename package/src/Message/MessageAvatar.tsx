import {
  Avatar,
  AvatarProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import React from 'react';
import { INITIALS_COLORS } from '../utils/colors';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageAvatarProps
  extends
    Omit<AvatarProps, 'classNames' | 'styles' | 'vars' | 'variant'>,
    CompoundStylesApiProps<MessageAvatarFactory>,
    ElementProps<'div', 'color'> {}

export type MessageAvatarFactory = Factory<{
  props: MessageAvatarProps;
  ref: HTMLDivElement;
  stylesNames: 'avatar';
  compound: true;
}>;

/** Avatar of the author: the image, or initials of the name */
export const MessageAvatar = factory<MessageAvatarFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageAvatar',
    null,
    _props
  );
  const ctx = useMessageContext();
  const author = ctx.message.author;

  return (
    <Avatar
      src={author?.avatar}
      name={author?.name}
      color="initials"
      allowedInitialsColors={INITIALS_COLORS}
      alt={author?.name}
      size="var(--message-avatar-size)"
      unstyled={ctx.unstyled}
      {...ctx.getStyles('avatar', { className, style, classNames, styles })}
      {...others}
    />
  );
});

MessageAvatar.displayName = 'mantine-chat/MessageAvatar';
MessageAvatar.classes = classes;

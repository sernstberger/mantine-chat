import { Avatar, AvatarProps } from '@mantine/core';
import { type ChatUser, INITIALS_COLORS } from 'mantine-chat';
import React from 'react';

interface SupportAvatarProps extends AvatarProps {
  user: ChatUser;
}

/** The avatar of a person next to their name, which says who it is: the picture itself has no words */
export function SupportAvatar({ user, ...others }: SupportAvatarProps) {
  return (
    <Avatar
      src={user.avatar}
      name={user.name}
      color="initials"
      allowedInitialsColors={INITIALS_COLORS}
      alt=""
      {...others}
    />
  );
}

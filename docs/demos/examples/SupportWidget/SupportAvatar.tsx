import { Avatar, AvatarProps } from '@mantine/core';
import type { ChatUser } from 'mantine-chat';
import React from 'react';

interface SupportAvatarProps extends AvatarProps {
  user: ChatUser;
}

/** Initials in the text color, as the avatars of `Message` have them: the light variant of Avatar colors them below 4.5:1 on its tint */
const readableInitials: AvatarProps['vars'] = () => ({
  root: { '--avatar-color': 'var(--mantine-color-text)' },
});

/** The avatar of a person next to their name, which says who it is: the picture itself has no words */
export function SupportAvatar({ user, ...others }: SupportAvatarProps) {
  return (
    <Avatar
      src={user.avatar}
      name={user.name}
      color="initials"
      vars={readableInitials}
      alt=""
      {...others}
    />
  );
}

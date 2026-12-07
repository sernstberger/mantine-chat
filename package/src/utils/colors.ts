import {
  parseThemeColor,
  type AvatarProps,
  type MantineColor,
  type MantineTheme,
} from '@mantine/core';

/**
 * The color to fill with under white text. White on the filled shade of most theme colors is
 * below 4.5:1 in the light scheme, so a theme color without a shade gets shade 8; a color with a
 * shade or a CSS color is kept as given
 */
export function readableFilled(color: MantineColor, theme: MantineTheme): MantineColor {
  const parsed = parseThemeColor({ color, theme });
  return parsed.isThemeColor && parsed.shade === undefined ? `${parsed.color}.8` : color;
}

/**
 * `vars` for a Mantine `Avatar` with `color="initials"`: the initials take the text color, as the
 * avatars of `Message` and `ConversationList` have them. The light variant of `Avatar` colors
 * them below 4.5:1 on its tint
 */
export const readableInitials: AvatarProps['vars'] = () => ({
  root: { '--avatar-color': 'var(--mantine-color-text)' },
});

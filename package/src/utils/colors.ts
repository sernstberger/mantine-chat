import { parseThemeColor, type MantineColor, type MantineTheme } from '@mantine/core';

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
 * A text color that reads on the page in both color schemes: a theme color without a shade gets
 * shade 3 in dark and, in light, shade 9 with some black, which is 4.5:1 on white for every color
 * of the default theme, yellow and lime included; a color with a shade or a CSS color is kept as given
 */
export function readableText(color: MantineColor | undefined, theme: MantineTheme) {
  if (!color) {
    return undefined;
  }

  const parsed = parseThemeColor({ color, theme });
  const shade = `--mantine-color-${parsed.color}`;

  if (parsed.isThemeColor && parsed.shade === undefined) {
    return `light-dark(color-mix(in srgb, var(${shade}-9) 75%, var(--mantine-color-black)), var(${shade}-3))`;
  }

  return parsed.variable ? `var(${parsed.variable})` : parsed.value;
}

/**
 * `allowedInitialsColors` for a Mantine `Avatar` with `color="initials"`, as the avatars of
 * `Message` and `ConversationList` have them: the colors whose light variant keeps the initials
 * at 4.5:1 in both color schemes. Pass it to the avatars an app draws next to the components so a
 * name gets the same color everywhere
 */
export const INITIALS_COLORS: MantineColor[] = [
  'blue',
  'cyan',
  'grape',
  'indigo',
  'pink',
  'red',
  'violet',
];

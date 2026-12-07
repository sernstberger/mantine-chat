import { DEFAULT_THEME } from '@mantine/core';
import { readableText } from './colors';

describe('readableText', () => {
  it('gives a theme color without a shade one shade for each color scheme', () => {
    expect(readableText('grape', DEFAULT_THEME)).toBe(
      'light-dark(color-mix(in srgb, var(--mantine-color-grape-9) 75%, var(--mantine-color-black)), var(--mantine-color-grape-3))'
    );
  });

  it('keeps a theme color with a shade and a CSS color as given, and nothing as nothing', () => {
    expect(readableText('teal.7', DEFAULT_THEME)).toBe('var(--mantine-color-teal-7)');
    expect(readableText('#123456', DEFAULT_THEME)).toBe('#123456');
    expect(readableText(undefined, DEFAULT_THEME)).toBeUndefined();
  });
});

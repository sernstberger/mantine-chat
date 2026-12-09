import { rem } from '@mantine/core';
import React from 'react';

interface IconOptions {
  /** Width and height in px, converted with `rem()` so the icon follows the scale of the theme @default 16 */
  size?: number;

  /** @default 2 */
  strokeWidth?: number;

  /** A filled shape instead of a stroked line */
  filled?: boolean;
}

/** An icon on a 24px grid from the `d` of its path: decorative, in the color of the text around it */
export function createIcon(d: string, { size = 16, strokeWidth = 2, filled }: IconOptions = {}) {
  const dimensions = { width: rem(size), height: rem(size), flexShrink: 0 };
  const paint = filled
    ? { fill: 'currentColor' }
    : {
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
      };

  return function Icon({ style, ...others }: React.ComponentProps<'svg'>) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ ...dimensions, ...style }}
        {...others}
      >
        <path d={d} {...paint} />
      </svg>
    );
  };
}

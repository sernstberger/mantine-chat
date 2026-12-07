import { Tooltip } from '@mantine/core';
import React from 'react';

interface IconTooltipProps {
  /** The accessible label of the button, shown as its tooltip */
  label: string;
  unstyled?: boolean;

  /** Shows no tooltip, for example while the menu of the button is open */
  disabled?: boolean;
  children: React.ReactNode;
}

/** The name of an icon-only button for people who see it: shown on hover and on keyboard focus */
export function IconTooltip({ label, unstyled, disabled, children }: IconTooltipProps) {
  return (
    <Tooltip
      label={label}
      events={{ hover: true, focus: true, touch: false }}
      disabled={disabled}
      unstyled={unstyled}
    >
      {children}
    </Tooltip>
  );
}

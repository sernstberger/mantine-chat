import { IconCheck, IconChecks, IconClock } from '@tabler/icons-react';
import type { MessageStatusIcons } from 'mantine-chat';
import React from 'react';

const SIZE = 16;

/** One tick when sent, two when delivered, two bold ones when read; the bubble and the chat list share them */
export const TICKS = {
  sending: <IconClock size={SIZE} aria-hidden />,
  sent: <IconCheck size={SIZE} aria-hidden />,
  delivered: <IconChecks size={SIZE} aria-hidden />,
  read: <IconChecks size={SIZE} stroke={3} aria-hidden />,
} satisfies MessageStatusIcons;

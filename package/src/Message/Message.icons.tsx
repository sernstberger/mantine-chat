import React from 'react';
import { createIcon } from '../utils/create-icon';
import type { ChatMessageStatus } from '../types';

export const ReactIcon = createIcon(
  'M12 21a9 9 0 1 1 8.5-12M8.5 14.5a4 4 0 0 0 7 0M9 9.5v.01M15 9.5v.01M19 3v6M16 6h6'
);
export const PlusIcon = createIcon('M12 5v14M5 12h14');
export const ReplyIcon = createIcon('M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4');
export const CopyIcon = createIcon(
  'M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM16 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1'
);
export const CheckIcon = createIcon('M5 12l5 5L20 7');
export const ChevronIcon = createIcon('M9 6l6 6-6 6');
export const DotsIcon = createIcon('M5 12v.01M12 12v.01M19 12v.01');
export const EditIcon = createIcon('M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4');
export const TrashIcon = createIcon(
  'M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3'
);
export const RegenerateIcon = createIcon('M20 11a8 8 0 1 0-2.5 6.5M20 5v6h-6');
export const ErrorIcon = createIcon('M12 8v5M12 16.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z');

export const FileIcon = createIcon('M14 3H6v18h12V7ZM14 3v4h4');
export const DownloadIcon = createIcon('M12 4v11M7 11l5 5 5-5M5 20h14');
export const ExpandIcon = createIcon('M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6');

const TICKS = 'M2 12.5l4.5 4.5L16 7.5M11.5 16l1 1L22 7.5';
const ClockIcon = createIcon('M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z');
const SentIcon = createIcon('M5 12l5 5L20 7');
const DeliveredIcon = createIcon(TICKS);
const ReadIcon = createIcon(TICKS, { strokeWidth: 3.5 });

/** One tick when sent, two when delivered, two bold ones when read: never told apart by color alone */
export const STATUS_ICONS: Partial<Record<ChatMessageStatus, React.ReactNode>> = {
  sending: <ClockIcon />,
  sent: <SentIcon />,
  delivered: <DeliveredIcon />,
  read: <ReadIcon />,
  error: <ErrorIcon />,
};

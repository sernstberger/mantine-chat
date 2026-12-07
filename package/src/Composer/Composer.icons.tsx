import { createIcon } from '../utils/create-icon';

const size = 18;

export const SendIcon = createIcon('M12 19V5M5 12l7-7 7 7', { size });
export const AttachIcon = createIcon(
  'm15 7-6.5 6.5a1.5 1.5 0 0 0 3 3L18 10a3 3 0 0 0-6-6l-6.5 6.5a4.5 4.5 0 0 0 9 9L21 13',
  { size }
);
export const StopIcon = createIcon(
  'M9 7h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  { size, filled: true }
);
export const ReplyIcon = createIcon('M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4', { size });
export const CameraIcon = createIcon(
  'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  { size }
);
export const PhotoIcon = createIcon(
  'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM4 16l5-5 4 4 2-2 5 5M15 9h.01',
  { size }
);

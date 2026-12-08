import type { ChatFilePart } from '../types';

const KINDS = ['image', 'audio', 'video'] as const;

export type ChatMediaKind = (typeof KINDS)[number];

/** What `Message` shows a file part as, from its `mediaType`; `undefined` for a file shown as a link */
export function mediaKind(part: ChatFilePart) {
  return KINDS.find((kind) => part.mediaType?.startsWith(`${kind}/`));
}

/** The default of the `canOpenMedia` option of `useMessageList`: the files a viewer such as `Lightbox` can show */
export function isViewableFile(part: ChatFilePart) {
  return /^(image\/|video\/|application\/pdf$)/.test(part.mediaType ?? '');
}

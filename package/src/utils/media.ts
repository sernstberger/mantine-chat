import type { ChatFilePart } from '../types';

const KINDS = ['image', 'audio', 'video'] as const;

export type ChatMediaKind = (typeof KINDS)[number];

/** What `Message` shows a file part as, from its `mediaType`; `undefined` for a file shown as a link */
export function mediaKind(part: ChatFilePart) {
  return KINDS.find((kind) => part.mediaType?.startsWith(`${kind}/`));
}

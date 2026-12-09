import type { ChatMessage } from '../types';
import { isEmojiOnly } from './emoji';

/** The text parts of a message, with an empty line between them: what Copy copies and Edit edits */
export function getMessageText(message: ChatMessage): string {
  // A server can send a text part without its text
  return message.parts
    .flatMap((part) => (part.type === 'text' && part.text ? [part.text] : []))
    .join('\n\n');
}

/** The message is one text part of one to three emoji */
export function isEmojiOnlyMessage({ parts }: ChatMessage): boolean {
  const [only] = parts;
  return parts.length === 1 && only.type === 'text' && isEmojiOnly(only.text ?? '');
}

/** An assistant answer that failed: it shows an alert with Retry instead of a status */
export function isFailedAnswer({ role, status }: ChatMessage): boolean {
  return role === 'assistant' && status === 'error';
}

/** A message whose text can end in the middle of markdown: an answer that is being written, or one that was stopped or failed on the way */
export function isUnfinished({ role, status }: ChatMessage): boolean {
  const brokeOff = role === 'assistant' && (status === 'cancelled' || status === 'error');
  return status === 'streaming' || brokeOff;
}

/** An assistant answer that is done, stopped included: Regenerate asks for a new one */
export function canRegenerate({ role, status }: ChatMessage): boolean {
  return role === 'assistant' && status !== 'streaming' && status !== 'error';
}

/** Spaces, and characters that show nothing: zero-width spaces and joiners, direction marks and soft hyphens */
const INVISIBLE = /[\s\u00AD\u200B-\u200F\u2060-\u2064\uFEFF]/g;

/** Whether the text shows anything: one of only spaces or zero-width characters would send an empty-looking message */
export function hasVisibleText(text: string): boolean {
  return text.replace(INVISIBLE, '').length > 0;
}

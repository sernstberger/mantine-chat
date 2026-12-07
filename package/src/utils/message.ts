import type { ChatMessage } from '../types';
import { isEmojiOnly } from './emoji';

/** The text parts of a message, with an empty line between them: what Copy copies and Edit edits */
export function getMessageText(message: ChatMessage): string {
  return message.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join('\n\n');
}

/** The message is one text part of one to three emoji */
export function isEmojiOnlyMessage({ parts }: ChatMessage): boolean {
  const [only] = parts;
  return parts.length === 1 && only.type === 'text' && isEmojiOnly(only.text);
}

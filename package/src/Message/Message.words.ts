import type { ChatMessage, ChatMessageStatus, ChatReaction } from '../types';
import { isFailedAnswer } from '../utils/message';
import type { MessageLabels } from './Message.labels';

interface LabelSettings {
  labels: MessageLabels;
  locale?: string;
  currentUserId?: string;
}

const STATUS_LABELS = {
  sending: 'sending',
  delivered: 'delivered',
  read: 'read',
  error: 'error',
  cancelled: 'cancelled',
  sent: undefined,
  streaming: undefined,
} satisfies Record<ChatMessageStatus, keyof MessageLabels | undefined>;

export const TOOL_LABELS = {
  running: 'toolRunning',
  done: 'toolDone',
  error: 'toolError',
} as const;

/** A deleted message has no status, and a failed answer says so in its alert; `sent` shows only as an icon */
export function getStatusLabel(message: ChatMessage, withIcons?: boolean) {
  if (message.deleted || isFailedAnswer(message)) {
    return undefined;
  }

  return withIcons && message.status === 'sent'
    ? 'sent'
    : message.status && STATUS_LABELS[message.status];
}

/** Who reacted, for example "Maya Chen and You" */
export function getReactionPeople({ users }: ChatReaction, settings: LabelSettings) {
  return new Intl.ListFormat(settings.locale, { type: 'conjunction' }).format(
    users.map((user) => (user.id === settings.currentUserId ? settings.labels.you : user.name))
  );
}

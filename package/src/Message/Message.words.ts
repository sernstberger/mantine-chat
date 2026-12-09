import type { ChatMessage, ChatMessageStatus, ChatReaction } from '../types';
import { type DateSettings, formatTime, readableLocale } from '../utils/format';
import { lookup } from '../utils/lookup';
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

interface StatusSettings {
  /** The status shows as an icon: `sent` has one, and no word */
  withIcons?: boolean;

  /** `false` hides the delivery statuses */
  withStatus?: boolean;
}

const DELIVERY: ChatMessageStatus[] = ['sending', 'sent', 'delivered', 'read'];

/** A deleted message has no status, and a failed answer says so in its alert; `sent` shows only as an icon, and without `withStatus` only a failed send and a stopped answer show */
export function getStatusLabel(message: ChatMessage, settings: StatusSettings) {
  const { status } = message;
  const off = settings.withStatus === false && DELIVERY.includes(status!);

  if (!status || off || message.deleted || isFailedAnswer(message)) {
    return undefined;
  }

  return settings.withIcons && status === 'sent' ? 'sent' : lookup(STATUS_LABELS, status);
}

/** The words of a status: "Read 3:30 PM" for a message with `readAt` */
export function getStatusWord(
  label: NonNullable<ReturnType<typeof getStatusLabel>>,
  message: ChatMessage,
  settings: DateSettings & { labels: MessageLabels }
) {
  const readAt = label === 'read' && message.readAt ? formatTime(message.readAt, settings) : '';
  return readAt ? settings.labels.readAt(readAt) : settings.labels[label];
}

/** Who reacted, for example "Maya Chen and You" */
export function getReactionPeople({ users }: ChatReaction, settings: LabelSettings) {
  return new Intl.ListFormat(readableLocale(settings.locale), { type: 'conjunction' }).format(
    users.map((user) => (user.id === settings.currentUserId ? settings.labels.you : user.name))
  );
}

import type { ChatMessage } from '../types';
import { dayNumber } from '../utils/format';

export interface DividerOptions {
  withDateDividers?: boolean;
  withTimeDividers?: boolean;
  timeDividerGap: number;
  timeZone?: string;
}

/**
 * For each message time, whether a date or time divider sits above it. `days` keeps the day
 * of each time and time zone across calls: Intl is slow, and the same messages come again on each render
 */
export function getDividers(
  times: number[],
  { withDateDividers, withTimeDividers, timeDividerGap, timeZone }: DividerOptions,
  days: Map<string, number>
): boolean[] {
  let previousDay: number | undefined;
  let previousTime: number | undefined;

  const dayOf = (time: number) => {
    const key = `${time} ${timeZone}`;
    let day = days.get(key);

    if (day === undefined) {
      day = dayNumber(time, timeZone);
      days.set(key, day);
    }

    return day;
  };

  return times.map((time) => {
    // A message whose createdAt is not a date stays with the messages above it
    if (Number.isNaN(time)) {
      return false;
    }

    const day = withDateDividers ? dayOf(time) : undefined;
    const newBurst =
      withTimeDividers && (previousTime === undefined || time - previousTime > timeDividerGap);
    const divider = day !== previousDay || !!newBurst;
    previousDay = day;
    previousTime = time;
    return divider;
  });
}

/** The current user wrote the message: by `currentUserId`, or by `role: 'user'` without it */
export const isOwnMessage = (message: ChatMessage, currentUserId?: string) =>
  currentUserId === undefined ? message.role === 'user' : message.author?.id === currentUserId;

/**
 * The current user wrote one of the messages after the one with `id`. A message that is not
 * there any more was removed: only the newest one counts then
 */
export function isOwnSince(messages: ChatMessage[], currentUserId?: string, id?: string) {
  const from = messages.findIndex((message) => message.id === id);
  return messages
    .slice(from === -1 ? -1 : from + 1)
    .some((message) => isOwnMessage(message, currentUserId));
}

/** The message goes on where the one before stopped: the same author and role, and no divider between. A reply starts a group */
export const isContinued = (
  message: ChatMessage,
  previous: ChatMessage | undefined,
  afterDivider: boolean
) =>
  !afterDivider &&
  !message.replyTo &&
  previous !== undefined &&
  previous.role === message.role &&
  previous.author?.id === message.author?.id;

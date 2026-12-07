import type { ChatMessage } from '../types';
import { dayNumber, toDate } from '../utils/format';

export interface DividerOptions {
  withDateDividers?: boolean;
  withTimeDividers?: boolean;
  timeDividerGap: number;
  timeZone?: string;
}

/** For each message, whether a date or time divider sits above it */
export function getDividers(
  messages: ChatMessage[],
  { withDateDividers, withTimeDividers, timeDividerGap, timeZone }: DividerOptions
): boolean[] {
  let previousDay: number | undefined;
  let previousTime: number | undefined;

  return messages.map((item) => {
    const time = toDate(item.createdAt).getTime();

    // A message whose createdAt is not a date stays with the messages above it
    if (Number.isNaN(time)) {
      return false;
    }

    const day = withDateDividers ? dayNumber(item.createdAt, timeZone) : undefined;
    const newBurst =
      withTimeDividers && (previousTime === undefined || time - previousTime > timeDividerGap);
    const divider = day !== previousDay || !!newBurst;
    previousDay = day;
    previousTime = time;
    return divider;
  });
}

import { getReactionPeople } from '../Message/Message.words';
import { DEFAULT_MESSAGE_LABELS as DEFAULT_LABELS } from '../Message/Message.labels';
import { formatBytes, formatDay, formatDayTime, formatShort, formatTime } from './format';

const settings = { locale: 'en_US', timeZone: 'UTC' };
const now = new Date();

describe('formatting with a locale the runtime cannot read', () => {
  it('writes times, days and sizes in the runtime locale instead of throwing', () => {
    const runtime = { timeZone: 'UTC' };
    expect(formatTime(now, settings)).toBe(formatTime(now, runtime));
    expect(formatDay(now, settings)).toBe(formatDay(now, runtime));
    expect(formatDayTime('2020-01-02T03:04:00Z', settings)).toBe(
      formatDayTime('2020-01-02T03:04:00Z', runtime)
    );
    expect(formatShort(now, settings)).toBe(formatShort(now, runtime));
    expect(formatBytes(2048, 'en_US')).toBe(formatBytes(2048));
  });

  it('lists the people who reacted', () => {
    const reaction = {
      emoji: '👍',
      users: [
        { id: 'a', name: 'Maya' },
        { id: 'b', name: 'Sam' },
      ],
    };
    expect(getReactionPeople(reaction, { ...settings, labels: DEFAULT_LABELS })).toBe(
      getReactionPeople(reaction, { labels: DEFAULT_LABELS })
    );
  });
});

describe('formatBytes of large files', () => {
  it('writes gigabytes and terabytes instead of thousands of megabytes', () => {
    expect(formatBytes(5 * 1024 ** 3, 'en')).toBe('5 GB');
    expect(formatBytes(1.5 * 1024 ** 4, 'en')).toBe('1.5 TB');
  });
});

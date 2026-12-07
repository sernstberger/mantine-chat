import {
  dayNumber,
  formatBytes,
  formatDay,
  formatDayTime,
  formatShort,
  formatTime,
  toDate,
} from './format';

const settings = { locale: 'en', timeZone: 'UTC' };
const NOW = Date.UTC(2026, 10, 15, 12);

describe('format', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
  });

  afterEach(() => jest.useRealTimers());

  it('accepts dates, strings and numbers', () => {
    expect(toDate(NOW)).toEqual(new Date(NOW));
    expect(toDate('2026-11-15T12:00:00Z')).toEqual(new Date(NOW));
    expect(toDate(new Date(NOW))).toEqual(new Date(NOW));
  });

  it('numbers days by the calendar of the time zone', () => {
    const lateEvening = '2026-11-15T23:30:00Z';
    expect(dayNumber(lateEvening, 'UTC')).toBe(Date.UTC(2026, 10, 15) / 86_400_000);
    expect(dayNumber(lateEvening, 'Asia/Tokyo')).toBe(Date.UTC(2026, 10, 16) / 86_400_000);
    expect(dayNumber(lateEvening)).toEqual(expect.any(Number));
  });

  it('formats a time', () => {
    expect(formatTime('2026-11-15T09:41:00Z', settings)).toBe('9:41 AM');
    expect(formatTime('2026-11-15T09:41:00Z', { locale: 'de', timeZone: 'Europe/Berlin' })).toBe(
      '10:41'
    );
  });

  it('formats a day as today, yesterday, a weekday, or a date with the year when it differs', () => {
    expect(formatDay(NOW, settings)).toBe('Today');
    expect(formatDay('2026-11-14T09:00:00Z', settings)).toBe('Yesterday');
    expect(formatDay('2026-11-11T09:00:00Z', settings)).toBe('Wednesday');
    expect(formatDay('2026-11-08T09:00:00Z', settings)).toBe('November 8');
    expect(formatDay('2025-11-08T09:00:00Z', settings)).toBe('November 8, 2025');
    expect(formatDay('2026-11-17T09:00:00Z', settings)).toBe('November 17');
  });

  it('formats the day and time of a burst of messages', () => {
    expect(formatDayTime('2026-11-15T09:41:00Z', settings)).toBe('Today 9:41 AM');
    expect(formatDayTime('2026-11-14T16:20:00Z', settings)).toBe('Yesterday 4:20 PM');
    expect(formatDayTime('2026-11-11T09:40:00Z', settings)).toBe('Wed 9:40 AM');
    expect(formatDayTime('2026-11-08T09:00:00Z', settings)).toBe('Nov 8 9:00 AM');
    expect(formatDayTime('2025-11-08T09:00:00Z', settings)).toBe('Nov 8, 2025 9:00 AM');
    expect(formatDayTime('2026-11-17T09:00:00Z', settings)).toBe('Nov 17 9:00 AM');
    expect(formatDayTime('2026-11-14T16:20:00Z', { locale: 'de', timeZone: 'UTC' })).toBe(
      'Gestern 16:20'
    );
    expect(formatDayTime('not a date', settings)).toBe('');
  });

  it('formats a short time for lists', () => {
    expect(formatShort('2026-11-15T09:41:00Z', settings)).toBe('9:41 AM');
    expect(formatShort('2026-11-11T09:00:00Z', settings)).toBe('Wed');
    expect(formatShort('2026-11-08T09:00:00Z', settings)).toBe('Nov 8');
    expect(formatShort('2026-11-17T09:00:00Z', settings)).toBe('Nov 17');
  });

  it('gives no text, and no day, for a value that is not a date', () => {
    expect(formatTime('not a date', settings)).toBe('');
    expect(formatDay('not a date', settings)).toBe('');
    expect(formatShort('not a date', settings)).toBe('');
    expect(dayNumber('not a date', 'UTC')).toBeNaN();
  });

  it('falls back to the time zone of the runtime for one it does not know, instead of throwing', () => {
    const local = formatTime('2026-11-15T09:41:00Z', { locale: 'en' });
    expect(formatTime('2026-11-15T09:41:00Z', { locale: 'en', timeZone: 'Mars/Olympus' })).toBe(
      local
    );
    expect(dayNumber('2026-11-15T09:41:00Z', 'Mars/Olympus')).toBe(
      dayNumber('2026-11-15T09:41:00Z')
    );
  });

  it('formats file sizes', () => {
    expect(formatBytes(512, 'en')).toBe('512 bytes');
    expect(formatBytes(1536, 'en')).toBe('1.5 kB');
    expect(formatBytes(2 * 1024 * 1024, 'en')).toBe('2 MB');
  });
});

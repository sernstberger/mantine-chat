import type { ChatDate } from '../types';

const DAY = 24 * 60 * 60 * 1000;

/** How dates are written */
export interface DateSettings {
  /** Locale, for example `'en'`; the runtime's by default */
  locale?: string;

  /** IANA time zone; the runtime's by default */
  timeZone?: string;
}

/** `locale` when the runtime can read it, as `'en-US'`; `undefined`, the runtime's own, for a typo such as `'en_US'` */
export function readableLocale(locale: string | undefined) {
  try {
    Intl.getCanonicalLocales(locale);
    return locale;
  } catch {
    return undefined;
  }
}

// Building an Intl formatter costs about 50 times more than using one, so each one is shared
const formatters = new Map<string, Intl.DateTimeFormat>();

function getDateTimeFormat(locale: string | undefined, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);

  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat(readableLocale(locale), options);
    } catch {
      // A time zone the runtime does not know, as a typo in a setting: its own time zone instead of an error
      formatter = new Intl.DateTimeFormat(readableLocale(locale), {
        ...options,
        timeZone: undefined,
      });
    }

    formatters.set(key, formatter);
  }

  return formatter;
}

export const toDate = (value: ChatDate) => (value instanceof Date ? value : new Date(value));

/** Intl throws on a value that is not a date, such as a string a server sent in another format */
const isDate = (value: ChatDate) => !Number.isNaN(toDate(value).getTime());

/** Days since 1970 of the calendar day `value` falls on in `timeZone`; `NaN` when it is not a date */
export function dayNumber(value: ChatDate, timeZone?: string) {
  if (!isDate(value)) {
    return NaN;
  }

  const parts = getDateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone,
  }).formatToParts(toDate(value));
  const get = (type: string) => Number(parts.find((part) => part.type === type)!.value);
  return Date.UTC(get('year'), get('month') - 1, get('day')) / DAY;
}

function daysBefore(date: Date, timeZone?: string) {
  const today = dayNumber(new Date(), timeZone);
  const day = dayNumber(date, timeZone);
  const yearOf = (value: number) => new Date(value * DAY).getUTCFullYear();
  return { daysAgo: today - day, sameYear: yearOf(today) === yearOf(day) };
}

/** 9:41 AM; nothing when `value` is not a date */
export function formatTime(value: ChatDate, { locale, timeZone }: DateSettings) {
  if (!isDate(value)) {
    return '';
  }

  return getDateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone }).format(
    toDate(value)
  );
}

const relativeDay = (daysAgo: number, locale?: string) => {
  const text = new Intl.RelativeTimeFormat(readableLocale(locale), { numeric: 'auto' }).format(
    -daysAgo,
    'day'
  );
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
};

/** Today, Yesterday, Monday, November 3 or November 3, 2025; nothing when `value` is not a date */
export function formatDay(value: ChatDate, { locale, timeZone }: DateSettings) {
  if (!isDate(value)) {
    return '';
  }

  const date = toDate(value);
  const { daysAgo, sameYear } = daysBefore(date, timeZone);

  if (daysAgo === 0 || daysAgo === 1) {
    return relativeDay(daysAgo, locale);
  }

  if (daysAgo > 0 && daysAgo < 7) {
    return getDateTimeFormat(locale, { weekday: 'long', timeZone }).format(date);
  }

  return getDateTimeFormat(locale, {
    month: 'long',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
    timeZone,
  }).format(date);
}

/** Today 9:41 AM, Yesterday 4:20 PM, Wed 9:40 AM, Nov 3 9:40 AM or Nov 3, 2025 9:40 AM; nothing when `value` is not a date */
export function formatDayTime(value: ChatDate, settings: DateSettings) {
  if (!isDate(value)) {
    return '';
  }

  const { locale, timeZone } = settings;
  const date = toDate(value);
  const { daysAgo, sameYear } = daysBefore(date, timeZone);
  // The day and the time are formatted apart: engines join them differently ("Nov 3, 9:40 AM", "Nov 3 at 9:40 AM")
  const day =
    daysAgo === 0 || daysAgo === 1
      ? relativeDay(daysAgo, locale)
      : daysAgo > 0 && daysAgo < 7
        ? getDateTimeFormat(locale, { weekday: 'short', timeZone }).format(date)
        : getDateTimeFormat(locale, {
            month: 'short',
            day: 'numeric',
            year: sameYear ? undefined : 'numeric',
            timeZone,
          }).format(date);

  return `${day} ${formatTime(date, settings)}`;
}

/** The short date of a `ConversationList` row: 9:41 AM today, Mon within a week, Nov 3 before that; nothing when `value` is not a date */
export function formatShort(value: ChatDate, settings: DateSettings) {
  if (!isDate(value)) {
    return '';
  }

  const { locale, timeZone } = settings;
  const date = toDate(value);
  const { daysAgo } = daysBefore(date, timeZone);

  if (daysAgo === 0) {
    return formatTime(date, settings);
  }

  if (daysAgo > 0 && daysAgo < 7) {
    return getDateTimeFormat(locale, { weekday: 'short', timeZone }).format(date);
  }

  return getDateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone }).format(date);
}

/** 1,234 in English, 1.234 in German */
export const formatCount = (count: number, locale?: string) =>
  new Intl.NumberFormat(readableLocale(locale)).format(count);

const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;

/** 512 bytes, 1.5 kB, 2 MB, 5 GB */
export function formatBytes(bytes: number, locale?: string) {
  let exponent = 0;

  while (exponent < BYTE_UNITS.length - 1 && bytes >= 1024 ** (exponent + 1)) {
    exponent += 1;
  }

  return new Intl.NumberFormat(readableLocale(locale), {
    style: 'unit',
    unit: BYTE_UNITS[exponent],
    // 'long' for plain bytes: the short form is singular in English ('512 byte')
    unitDisplay: exponent === 0 ? 'long' : 'short',
    maximumFractionDigits: 1,
  }).format(bytes / 1024 ** exponent);
}

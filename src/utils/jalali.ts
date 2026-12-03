import { MAX_JALAALI_YEAR, MIN_JALAALI_YEAR, jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";

export interface JalaliDate {
  year: number;
  month: number;
  day: number;
}

export interface JalaliMonth {
  year: number;
  month: number;
}

export const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

/** Column headers of the calendar grid; the Persian week starts on Saturday. */
export const PERSIAN_WEEKDAYS_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

/** Full weekday names indexed like `Date.prototype.getDay()` (0 = Sunday). */
export const PERSIAN_WEEKDAYS = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"] as const;

export const MIN_YEAR = MIN_JALAALI_YEAR;
export const MAX_YEAR = MAX_JALAALI_YEAR;

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Local-midnight `Date` for a Jalali date. */
export const jalaliToDate = ({ year, month, day }: JalaliDate): Date => {
  const { gy, gm, gd } = toGregorian(year, month, day);
  return new Date(gy, gm - 1, gd);
};

/** Jalali date of a `Date`, read in local time. */
export const dateToJalali = (date: Date): JalaliDate => {
  const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return { year: jy, month: jm, day: jd };
};

export const todayJalali = (): JalaliDate => dateToJalali(new Date());

/** Negative if `a` is before `b`, positive if after, `0` if the same day. */
export const compareJalali = (a: JalaliDate, b: JalaliDate): number =>
  a.year - b.year || a.month - b.month || a.day - b.day;

export const isSameJalali = (a: JalaliDate, b: JalaliDate): boolean => compareJalali(a, b) === 0;

/** `1403/01/05` */
export const formatJalali = ({ year, month, day }: JalaliDate): string => `${year}/${pad2(month)}/${pad2(day)}`;

/** `چهارشنبه 5 فروردین` */
export const formatJalaliLong = (date: JalaliDate): string =>
  `${PERSIAN_WEEKDAYS[jalaliToDate(date).getDay()]} ${date.day} ${PERSIAN_MONTHS[date.month - 1]}`;

export const formatTime = (hour: number, minute: number): string => `${pad2(hour)}:${pad2(minute)}`;

/** Shift a month by `delta` months, rolling the year over as needed. */
export const addMonths = ({ year, month }: JalaliMonth, delta: number): JalaliMonth => {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
};

/** Clamp a (possibly empty or non-numeric) year to the range jalaali-js supports. */
export const clampYear = (year: unknown, fallback: number): number => {
  const n = typeof year === "number" ? year : Number.parseInt(String(year), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.trunc(n)));
};

/** Days of a month plus the number of blank cells before day 1 in a Saturday-first grid. */
export const getMonthGrid = ({ year, month }: JalaliMonth): { leadingBlanks: number; days: number[] } => {
  const firstWeekday = jalaliToDate({ year, month, day: 1 }).getDay();
  return {
    leadingBlanks: (firstWeekday + 1) % 7,
    days: Array.from({ length: jalaaliMonthLength(year, month) }, (_, i) => i + 1),
  };
};

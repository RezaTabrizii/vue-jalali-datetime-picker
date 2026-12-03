import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import {
  MAX_YEAR,
  MIN_YEAR,
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  PERSIAN_WEEKDAYS_SHORT,
  jalaliToDate,
  type JalaliDate,
} from "./jalali";

/** Which calendar the picker displays. The v-model value is a Gregorian string either way. */
export type CalendarType = "jalali" | "gregorian";

/** A day in some calendar system: Jalali or Gregorian, depending on context. */
export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

export interface CalendarMonth {
  year: number;
  month: number;
}

/** Dialog text, in the calendar's language. */
export interface CalendarLabels {
  today: string;
  now: string;
  confirm: string;
  selectTime: string;
  back: string;
  hour: string;
  minute: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
}

/**
 * One calendar the grid can be drawn in, with the language and direction its dialog uses
 * (Jalali: Persian, RTL; Gregorian: English, LTR). Selections are always kept as Jalali
 * dates internally; a system converts between them and its own dates.
 */
export interface CalendarSystem {
  type: CalendarType;
  /** Persian name shown on the switch, e.g. `شمسی`. The switch is Persian in both calendars. */
  label: string;
  dir: "rtl" | "ltr";
  /** `Date#getDay()` of the grid's first column. */
  weekStart: number;
  /** Weekday column headers, starting at `weekStart`. */
  weekdaysShort: readonly string[];
  monthNames: readonly string[];
  labels: CalendarLabels;
  /** Header text for one day, e.g. `چهارشنبه 5 فروردین` or `Wed, Mar 20`. `weekday` is `Date#getDay()`. */
  formatLong: (date: CalendarDate, weekday: number) => string;
  /** Header text for a range of two `formatLong` results. */
  formatRange: (start: string, end: string) => string;
  /** Joins `formatLong` results in the multiple picker's header. */
  listSeparator: string;
  minYear: number;
  maxYear: number;
  monthLength: (year: number, month: number) => number;
  toJalali: (date: CalendarDate) => JalaliDate;
  fromJalali: (date: JalaliDate) => CalendarDate;
}

export const GREGORIAN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** English weekday abbreviations indexed like `Date#getDay()` (0 = Sunday). */
const ENGLISH_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const GREGORIAN_MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const isGregorianLeap = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const JALALI_CALENDAR: CalendarSystem = {
  type: "jalali",
  label: "شمسی",
  dir: "rtl",
  weekStart: 6, // Saturday
  weekdaysShort: PERSIAN_WEEKDAYS_SHORT,
  monthNames: PERSIAN_MONTHS,
  labels: {
    today: "امروز",
    now: "اکنون",
    confirm: "تایید",
    selectTime: "انتخاب زمان",
    back: "بازگشت",
    hour: "ساعت",
    minute: "دقیقه",
    previousMonth: "ماه قبل",
    nextMonth: "ماه بعد",
    previousYear: "سال قبل",
    nextYear: "سال بعد",
  },
  formatLong: ({ month, day }, weekday) => `${PERSIAN_WEEKDAYS[weekday]} ${day} ${PERSIAN_MONTHS[month - 1]}`,
  formatRange: (start, end) => `از ${start} تا ${end}`,
  listSeparator: "، ",
  minYear: MIN_YEAR,
  maxYear: MAX_YEAR,
  monthLength: jalaaliMonthLength,
  toJalali: ({ year, month, day }) => ({ year, month, day }),
  fromJalali: ({ year, month, day }) => ({ year, month, day }),
};

export const GREGORIAN_CALENDAR: CalendarSystem = {
  type: "gregorian",
  label: "میلادی",
  dir: "ltr",
  weekStart: 0, // Sunday
  weekdaysShort: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  monthNames: GREGORIAN_MONTHS,
  labels: {
    today: "Today",
    now: "Now",
    confirm: "Confirm",
    selectTime: "Select time",
    back: "Back",
    hour: "Hour",
    minute: "Minute",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    previousYear: "Previous year",
    nextYear: "Next year",
  },
  formatLong: ({ month, day }, weekday) =>
    `${ENGLISH_WEEKDAYS[weekday]}, ${GREGORIAN_MONTHS[month - 1].slice(0, 3)} ${day}`,
  formatRange: (start, end) => `${start} – ${end}`,
  listSeparator: "; ",
  // The Gregorian years whose every day maps into jalaali-js's supported Jalali range.
  minYear: MIN_YEAR + 622,
  maxYear: MAX_YEAR + 621,
  monthLength: (year, month) => (month === 2 && isGregorianLeap(year) ? 29 : GREGORIAN_MONTH_LENGTHS[month - 1]),
  toJalali: ({ year, month, day }) => {
    const { jy, jm, jd } = toJalaali(year, month, day);
    return { year: jy, month: jm, day: jd };
  },
  fromJalali: ({ year, month, day }) => {
    const { gy, gm, gd } = toGregorian(year, month, day);
    return { year: gy, month: gm, day: gd };
  },
};

export const CALENDARS: Record<CalendarType, CalendarSystem> = {
  jalali: JALALI_CALENDAR,
  gregorian: GREGORIAN_CALENDAR,
};

export const getCalendar = (type: CalendarType | undefined): CalendarSystem =>
  (type && CALENDARS[type]) || JALALI_CALENDAR;

const pad2 = (n: number) => String(n).padStart(2, "0");

/** `1403/01/05` or `2024/03/24`: a Jalali date written in the given calendar. */
export const formatInCalendar = (calendar: CalendarSystem, date: JalaliDate): string => {
  const { year, month, day } = calendar.fromJalali(date);
  return `${year}/${pad2(month)}/${pad2(day)}`;
};

/** `یکشنبه 5 فروردین` or `Sun, Mar 24`. */
export const formatLongInCalendar = (calendar: CalendarSystem, date: JalaliDate): string =>
  calendar.formatLong(calendar.fromJalali(date), jalaliToDate(date).getDay());

/** Month of the given calendar that contains a Jalali date. */
export const monthOf = (calendar: CalendarSystem, date: JalaliDate): CalendarMonth => {
  const { year, month } = calendar.fromJalali(date);
  return { year, month };
};

/** Days of a month plus the number of blank cells before day 1 (the grid starts at `calendar.weekStart`). */
export const getCalendarGrid = (
  calendar: CalendarSystem,
  { year, month }: CalendarMonth
): { leadingBlanks: number; days: number[] } => {
  const firstWeekday = jalaliToDate(calendar.toJalali({ year, month, day: 1 })).getDay();
  return {
    leadingBlanks: (firstWeekday - calendar.weekStart + 7) % 7,
    days: Array.from({ length: calendar.monthLength(year, month) }, (_, i) => i + 1),
  };
};

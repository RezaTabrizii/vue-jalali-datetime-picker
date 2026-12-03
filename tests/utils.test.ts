import { describe, expect, it } from "vitest";
import { themeToCssVars } from "../src/composables/useThemeVars";
import {
  GREGORIAN_CALENDAR,
  JALALI_CALENDAR,
  formatInCalendar,
  formatLongInCalendar,
  getCalendarGrid,
  monthOf,
} from "../src/utils/calendar";
import { parseModelDate, toModelValue } from "../src/utils/dateUtilities";
import {
  addMonths,
  clampYear,
  compareJalali,
  dateToJalali,
  formatJalali,
  formatJalaliLong,
  jalaliToDate,
  MAX_YEAR,
  MIN_YEAR,
} from "../src/utils/jalali";
import { truncateSplit } from "../src/utils/stringUtilities";

describe("jalali utils", () => {
  it("converts between Jalali and local dates", () => {
    // Nowruz 1403 fell on 20 March 2024.
    expect(dateToJalali(new Date(2024, 2, 20))).toEqual({ year: 1403, month: 1, day: 1 });
    expect(dateToJalali(new Date(2016, 3, 11, 23, 59))).toEqual({ year: 1395, month: 1, day: 23 });

    const date = jalaliToDate({ year: 1403, month: 1, day: 1 });
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2024, 2, 20, 0]);
  });

  it("formats dates", () => {
    expect(formatJalali({ year: 1403, month: 1, day: 5 })).toBe("1403/01/05");
    expect(formatJalaliLong({ year: 1403, month: 1, day: 1 })).toBe("چهارشنبه 1 فروردین");
  });

  it("compares dates", () => {
    const a = { year: 1402, month: 12, day: 29 };
    const b = { year: 1403, month: 1, day: 1 };
    expect(compareJalali(a, b)).toBeLessThan(0);
    expect(compareJalali(b, a)).toBeGreaterThan(0);
    expect(compareJalali(a, { ...a })).toBe(0);
  });

  it("adds months across year boundaries", () => {
    expect(addMonths({ year: 1403, month: 12 }, 1)).toEqual({ year: 1404, month: 1 });
    expect(addMonths({ year: 1403, month: 1 }, -1)).toEqual({ year: 1402, month: 12 });
    expect(addMonths({ year: 1403, month: 6 }, -18)).toEqual({ year: 1401, month: 12 });
  });

  it("builds a Saturday-first month grid", () => {
    // 1 Farvardin 1403 is a Wednesday: Sat, Sun, Mon, Tue are blank.
    expect(getCalendarGrid(JALALI_CALENDAR, { year: 1403, month: 1 })).toMatchObject({ leadingBlanks: 4 });
    expect(getCalendarGrid(JALALI_CALENDAR, { year: 1403, month: 1 }).days).toHaveLength(31);
    // 1403 is a leap year, 1402 is not.
    expect(getCalendarGrid(JALALI_CALENDAR, { year: 1403, month: 12 }).days).toHaveLength(30);
    expect(getCalendarGrid(JALALI_CALENDAR, { year: 1402, month: 12 }).days).toHaveLength(29);
  });

  it("clamps years to the supported range", () => {
    expect(clampYear("1399", 1403)).toBe(1399);
    expect(clampYear("", 1403)).toBe(1403);
    expect(clampYear("abc", 1403)).toBe(1403);
    expect(clampYear(99999, 1403)).toBe(MAX_YEAR);
    expect(clampYear(-99999, 1403)).toBe(MIN_YEAR);
  });
});

describe("calendar systems", () => {
  const nowruz1403 = { year: 1403, month: 1, day: 1 };

  it("converts Jalali dates to and from Gregorian", () => {
    expect(GREGORIAN_CALENDAR.fromJalali(nowruz1403)).toEqual({ year: 2024, month: 3, day: 20 });
    expect(GREGORIAN_CALENDAR.toJalali({ year: 2024, month: 3, day: 20 })).toEqual(nowruz1403);
    expect(JALALI_CALENDAR.fromJalali(nowruz1403)).toEqual(nowruz1403);
  });

  it("formats a Jalali date in either calendar", () => {
    expect(formatInCalendar(JALALI_CALENDAR, nowruz1403)).toBe("1403/01/01");
    expect(formatInCalendar(GREGORIAN_CALENDAR, nowruz1403)).toBe("2024/03/20");
    expect(formatLongInCalendar(JALALI_CALENDAR, nowruz1403)).toBe("چهارشنبه 1 فروردین");
    expect(formatLongInCalendar(GREGORIAN_CALENDAR, nowruz1403)).toBe("Wed, Mar 20");
    expect(monthOf(GREGORIAN_CALENDAR, nowruz1403)).toEqual({ year: 2024, month: 3 });
  });

  it("builds a Sunday-first Gregorian month grid", () => {
    // 1 March 2024 is a Friday: Sun..Thu are blank.
    expect(getCalendarGrid(GREGORIAN_CALENDAR, { year: 2024, month: 3 })).toMatchObject({ leadingBlanks: 5 });
    // 1 September 2024 is a Sunday: no blanks.
    expect(getCalendarGrid(GREGORIAN_CALENDAR, { year: 2024, month: 9 })).toMatchObject({ leadingBlanks: 0 });
    expect(getCalendarGrid(GREGORIAN_CALENDAR, { year: 2024, month: 2 }).days).toHaveLength(29);
    expect(getCalendarGrid(GREGORIAN_CALENDAR, { year: 1900, month: 2 }).days).toHaveLength(28);
    expect(getCalendarGrid(GREGORIAN_CALENDAR, { year: 2000, month: 2 }).days).toHaveLength(29);
  });

  it("keeps Gregorian year bounds inside the convertible range", () => {
    const { minYear, maxYear } = GREGORIAN_CALENDAR;
    expect(() => GREGORIAN_CALENDAR.toJalali({ year: minYear, month: 1, day: 1 })).not.toThrow();
    expect(() => GREGORIAN_CALENDAR.toJalali({ year: maxYear, month: 12, day: 31 })).not.toThrow();
    expect(clampYear(99999, 2024, minYear, maxYear)).toBe(maxYear);
  });
});

describe("dateUtilities", () => {
  it("reads YYYY-MM-DD as a local date, not UTC midnight", () => {
    // Test TZ is America/New_York, where `new Date("2024-03-20")` is 19 March local.
    const date = parseModelDate("2024-03-20")!;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2024, 2, 20]);
  });

  it("reads ISO strings and rejects bad input", () => {
    const iso = new Date(2024, 2, 20, 14, 5).toISOString();
    expect(parseModelDate(iso)?.getTime()).toBe(new Date(2024, 2, 20, 14, 5).getTime());
    expect(parseModelDate(null)).toBeNull();
    expect(parseModelDate("")).toBeNull();
    expect(parseModelDate("not a date")).toBeNull();
  });

  it("serializes to the requested format", () => {
    const date = new Date(2024, 2, 5);
    expect(toModelValue(date, "date")).toBe("2024-03-05");
    expect(toModelValue(date, "datetime")).toBe(new Date(2024, 2, 5).toISOString());
    expect(toModelValue(date, "datetime", 14, 30)).toBe(new Date(2024, 2, 5, 14, 30).toISOString());
  });

  it("round-trips date-only values", () => {
    expect(toModelValue(parseModelDate("2024-12-31")!, "date")).toBe("2024-12-31");
  });
});

describe("themeToCssVars", () => {
  it("maps only the provided keys", () => {
    expect(themeToCssVars(undefined)).toEqual({});
    expect(themeToCssVars({ primary: "#f00", inputPadding: "4px", border: "" })).toEqual({
      "--dtp-primary": "#f00",
      "--dtpi-padding": "4px",
    });
  });
});

describe("truncateSplit", () => {
  it("keeps the first parts", () => {
    expect(truncateSplit("a,b,c", ",", 3)).toBe("a,b,c");
    expect(truncateSplit("a,b,c,d", ",", 3)).toBe("a,b,c…");
    expect(truncateSplit("", ",", 3)).toBe("");
  });
});

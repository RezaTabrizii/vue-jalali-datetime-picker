export type OutputFormat = "date" | "datetime";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse a v-model value into a `Date`.
 *
 * `YYYY-MM-DD` strings are read as a *local* calendar date. (`new Date("2024-03-20")`
 * would read them as UTC midnight, which is the previous day west of UTC.)
 * Anything else is handed to the `Date` constructor. Returns `null` for empty or
 * unparseable input.
 */
export const parseModelDate = (value: string | null | undefined): Date | null => {
  if (!value) return null;

  const match = DATE_ONLY.exec(value);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Serialize a local date (and optional time) into the v-model value:
 * `YYYY-MM-DD` for `"date"`, a UTC ISO-8601 string for `"datetime"`.
 */
export const toModelValue = (date: Date, format: OutputFormat, hour = 0, minute = 0): string => {
  if (format === "datetime") {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute).toISOString();
  }

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
};

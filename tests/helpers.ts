import type { DOMWrapper, VueWrapper } from "@vue/test-utils";
import { vi } from "vitest";

/** Freeze "now" at 1 Farvardin 1403 (Wed 20 March 2024), 10:30 local time. */
export const freezeToday = () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2024, 2, 20, 10, 30));
};

export const dayButton = (wrapper: VueWrapper | DOMWrapper<Element>, day: number) => {
  const button = wrapper.findAll(".day-btn").find((b) => b.text() === String(day));
  if (!button) throw new Error(`day ${day} not rendered`);
  return button;
};

export const monthTitle = (wrapper: VueWrapper) => wrapper.get(".month-year-btn").text().replace(/\s+/g, " ");

/** The last value emitted for a v-model argument. */
export const lastEmitted = <T>(wrapper: VueWrapper, event: string): T => {
  const events = wrapper.emitted(event);
  if (!events?.length) throw new Error(`"${event}" was not emitted`);
  return events[events.length - 1][0] as T;
};

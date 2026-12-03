import { computed, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { getCalendar, getCalendarGrid, monthOf, type CalendarMonth, type CalendarType } from "../utils/calendar";
import { addMonths, todayJalali, type JalaliDate } from "../utils/jalali";

export type SlideDirection = "left" | "right" | "up";

/**
 * Which month the calendar shows, plus navigation and the slide direction for the transition.
 *
 * `view` is a month of the active calendar (Jalali or Gregorian). Dates passed in and out are Jalali.
 * When the calendar changes, the view moves to the month holding `anchor()` (e.g. the selection),
 * else today's month if today is on screen, else the month that overlaps most with the one on screen.
 */
export const useCalendarView = (
  calendarType: MaybeRefOrGetter<CalendarType | undefined>,
  anchor: () => JalaliDate | undefined = () => undefined
) => {
  const calendar = computed(() => getCalendar(toValue(calendarType)));

  const view = ref<CalendarMonth>(monthOf(calendar.value, todayJalali()));
  const direction = ref<SlideDirection>("left");
  const showMonthYearPicker = ref(false);

  const grid = computed(() => getCalendarGrid(calendar.value, view.value));

  watch(calendar, (next, previous) => {
    const today = todayJalali();
    const todayMonth = monthOf(previous, today);
    const todayInView = todayMonth.year === view.value.year && todayMonth.month === view.value.month;
    const target = anchor() ?? (todayInView ? today : previous.toJalali({ ...view.value, day: 15 }));

    direction.value = "up";
    view.value = monthOf(next, target);
  });

  const goToPreviousMonth = () => {
    direction.value = "left";
    view.value = addMonths(view.value, -1);
  };

  const goToNextMonth = () => {
    direction.value = "right";
    view.value = addMonths(view.value, 1);
  };

  /** Jump to the month holding a Jalali date; animates only when the month actually changes. */
  const showMonth = (date: JalaliDate, animate = true) => {
    const { year, month } = monthOf(calendar.value, date);
    if (view.value.year === year && view.value.month === month) return;
    if (animate) direction.value = "up";
    view.value = { year, month };
  };

  const setYear = (year: number) => {
    view.value = { ...view.value, year };
  };

  const selectMonth = (month: number) => {
    const { year } = view.value;
    if (month !== view.value.month) direction.value = "up";
    view.value = { year, month };
    showMonthYearPicker.value = false;
  };

  return {
    calendar,
    view,
    direction,
    grid,
    showMonthYearPicker,
    goToPreviousMonth,
    goToNextMonth,
    showMonth,
    setYear,
    selectMonth,
  };
};

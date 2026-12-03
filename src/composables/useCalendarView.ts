import { computed, ref } from "vue";
import { addMonths, getMonthGrid, todayJalali, type JalaliMonth } from "../utils/jalali";

export type SlideDirection = "left" | "right" | "up";

/** Which month the calendar shows, plus navigation and the slide direction for the transition. */
export const useCalendarView = () => {
  const today = todayJalali();

  const view = ref<JalaliMonth>({ year: today.year, month: today.month });
  const direction = ref<SlideDirection>("left");
  const showMonthYearPicker = ref(false);

  const grid = computed(() => getMonthGrid(view.value));
  const viewKey = computed(() => `${view.value.year}-${view.value.month}`);

  const goToPreviousMonth = () => {
    direction.value = "left";
    view.value = addMonths(view.value, -1);
  };

  const goToNextMonth = () => {
    direction.value = "right";
    view.value = addMonths(view.value, 1);
  };

  /** Jump to a month; animates only when the month actually changes. */
  const showMonth = ({ year, month }: JalaliMonth, animate = true) => {
    if (view.value.year === year && view.value.month === month) return;
    if (animate) direction.value = "up";
    view.value = { year, month };
  };

  const setYear = (year: number) => {
    view.value = { ...view.value, year };
  };

  const selectMonth = (month: number) => {
    showMonth({ year: view.value.year, month });
    showMonthYearPicker.value = false;
  };

  return {
    view,
    viewKey,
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

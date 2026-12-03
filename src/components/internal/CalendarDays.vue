<script lang="ts" setup>
import { computed } from "vue";
import type { SlideDirection } from "../../composables/useCalendarView";
import type { CalendarMonth, CalendarSystem } from "../../utils/calendar";
import { compareJalali, isSameJalali, type JalaliDate } from "../../utils/jalali";

const props = defineProps<{
  calendar: CalendarSystem;
  /** Month of `calendar` on screen. */
  view: CalendarMonth;
  grid: { leadingBlanks: number; days: number[] };
  direction: SlideDirection;
  /** Selected days, as Jalali dates. */
  selected: JalaliDate[];
  /** Inclusive Jalali `[start, end]` to highlight, already sorted. */
  range?: [JalaliDate, JalaliDate] | null;
}>();

const emit = defineEmits<{ select: [date: JalaliDate] }>();

/** Slide names assume RTL (earlier months to the right); mirror them for LTR calendars. */
const transitionName = computed(() => {
  const { direction } = props;
  if (props.calendar.dir === "rtl" || direction === "up") return `slide-${direction}`;
  return direction === "left" ? "slide-right" : "slide-left";
});

const cells = computed(() =>
  props.grid.days.map((day) => {
    const date = props.calendar.toJalali({ year: props.view.year, month: props.view.month, day });
    const range = props.range;

    return {
      day,
      date,
      selected: props.selected.some((d) => isSameJalali(d, date)),
      inRange: !!range && compareJalali(date, range[0]) >= 0 && compareJalali(date, range[1]) <= 0,
    };
  })
);
</script>

<template>
  <div class="calendar-weekdays">
    <span v-for="weekday in calendar.weekdaysShort" :key="weekday">{{ weekday }}</span>
  </div>

  <div class="calendar-days-container">
    <transition :name="transitionName" mode="out-in">
      <div :key="`${calendar.type}-${view.year}-${view.month}`" class="calendar-days">
        <span v-for="n in grid.leadingBlanks" :key="`empty-${n}`" class="empty-day" />

        <button
          v-for="cell in cells"
          :key="cell.day"
          type="button"
          class="day-btn"
          :class="{ selected: cell.selected, 'in-range': cell.inRange }"
          :aria-pressed="cell.selected"
          @click.stop.prevent="emit('select', cell.date)"
        >
          <span class="day-number">{{ cell.day }}</span>
        </button>
      </div>
    </transition>
  </div>
</template>

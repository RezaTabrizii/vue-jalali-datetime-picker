<script lang="ts" setup>
import { computed } from "vue";
import type { SlideDirection } from "../../composables/useCalendarView";
import {
  PERSIAN_WEEKDAYS_SHORT,
  compareJalali,
  isSameJalali,
  type JalaliDate,
  type JalaliMonth,
} from "../../utils/jalali";

const props = defineProps<{
  view: JalaliMonth;
  grid: { leadingBlanks: number; days: number[] };
  direction: SlideDirection;
  selected: JalaliDate[];
  /** Inclusive `[start, end]` to highlight, already sorted. */
  range?: [JalaliDate, JalaliDate] | null;
}>();

const emit = defineEmits<{ select: [date: JalaliDate] }>();

const cells = computed(() =>
  props.grid.days.map((day) => {
    const date = { year: props.view.year, month: props.view.month, day };
    const range = props.range;

    return {
      date,
      selected: props.selected.some((d) => isSameJalali(d, date)),
      inRange: !!range && compareJalali(date, range[0]) >= 0 && compareJalali(date, range[1]) <= 0,
    };
  })
);
</script>

<template>
  <div class="calendar-weekdays">
    <span v-for="weekday in PERSIAN_WEEKDAYS_SHORT" :key="weekday">{{ weekday }}</span>
  </div>

  <div class="calendar-days-container">
    <transition :name="`slide-${direction}`" mode="out-in">
      <div :key="`${view.year}-${view.month}`" class="calendar-days">
        <span v-for="n in grid.leadingBlanks" :key="`empty-${n}`" class="empty-day" />

        <button
          v-for="cell in cells"
          :key="cell.date.day"
          type="button"
          class="day-btn"
          :class="{ selected: cell.selected, 'in-range': cell.inRange }"
          @click.stop.prevent="emit('select', cell.date)"
        >
          {{ cell.date.day }}
        </button>
      </div>
    </transition>
  </div>
</template>

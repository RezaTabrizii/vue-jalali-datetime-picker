<script lang="ts" setup>
import type { CalendarSystem } from "../../utils/calendar";
import { clampYear } from "../../utils/jalali";
import PickerIcon from "./PickerIcon.vue";

const props = defineProps<{
  open: boolean;
  calendar: CalendarSystem;
  year: number;
  month: number;
  teleportTo?: string;
  styleVars: Record<string, string>;
}>();

const emit = defineEmits<{
  "update:year": [year: number];
  select: [month: number];
  close: [];
}>();

const setYear = (value: unknown) => emit("update:year", clampYear(value, props.year, props.calendar.minYear, props.calendar.maxYear));

/** Re-sync the field when the typed value was clamped or rejected (e.g. emptied). */
const onYearBlur = (event: Event) => {
  (event.target as HTMLInputElement).value = String(props.year);
};
</script>

<template>
  <teleport :to="teleportTo || 'body'" :disabled="!teleportTo">
    <transition name="fade">
      <div v-if="open" :dir="calendar.dir" class="date-time-picker-wrapper" :style="styleVars">
        <div class="modal-overlay" style="background-color: transparent !important" @click.self="emit('close')">
          <div class="month-year-picker">
            <div class="month-year-picker-body">
              <div class="year-selector">
                <button type="button" class="year-nav-btn" :aria-label="calendar.labels.previousYear" @click.stop.prevent="setYear(year - 1)">
                  <PickerIcon name="chevron-right" />
                </button>

                <input
                  type="number"
                  class="year-input"
                  :value="year"
                  @input="setYear(($event.target as HTMLInputElement).value)"
                  @blur="onYearBlur"
                />

                <button type="button" class="year-nav-btn" :aria-label="calendar.labels.nextYear" @click.stop.prevent="setYear(year + 1)">
                  <PickerIcon name="chevron-left" />
                </button>
              </div>

              <div class="month-grid">
                <button
                  v-for="(name, index) in calendar.monthNames"
                  :key="name"
                  type="button"
                  class="month-btn"
                  :class="{ selected: month === index + 1 }"
                  @click.stop.prevent="emit('select', index + 1)"
                >
                  {{ name }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

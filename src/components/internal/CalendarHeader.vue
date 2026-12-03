<script lang="ts" setup>
import { CALENDARS, type CalendarMonth, type CalendarSystem, type CalendarType } from "../../utils/calendar";
import PickerIcon from "./PickerIcon.vue";

defineProps<{
  title: string;
  titleClass?: string;
  calendar: CalendarSystem;
  view: CalendarMonth;
  /** Show the Jalali/Gregorian switch. */
  showSwitch?: boolean;
}>();

const emit = defineEmits<{ previous: []; next: []; openMonthPicker: []; switchCalendar: [type: CalendarType] }>();
</script>

<template>
  <div class="calendar-header">
    <!-- Always RTL and Persian, so it looks the same in either calendar. -->
    <div v-if="showSwitch" class="calendar-switch" dir="rtl" role="group" aria-label="نوع تقویم">
      <button
        v-for="option in CALENDARS"
        :key="option.type"
        type="button"
        class="calendar-switch-btn"
        :class="{ active: option.type === calendar.type }"
        :aria-pressed="option.type === calendar.type"
        @click.stop.prevent="emit('switchCalendar', option.type)"
      >
        {{ option.label }}
      </button>
    </div>

    <div class="header-date-display" :class="titleClass">
      {{ title || "-" }}
    </div>

    <div class="header-month-year">
      <button type="button" class="nav-btn" :aria-label="calendar.labels.previousMonth" @click.stop.prevent="emit('previous')">
        <PickerIcon name="chevron-right" />
      </button>

      <button type="button" class="month-year-btn" @click.stop.prevent="emit('openMonthPicker')">
        {{ calendar.monthNames[view.month - 1] }} {{ view.year }}
      </button>

      <button type="button" class="nav-btn" :aria-label="calendar.labels.nextMonth" @click.stop.prevent="emit('next')">
        <PickerIcon name="chevron-left" />
      </button>
    </div>
  </div>
</template>

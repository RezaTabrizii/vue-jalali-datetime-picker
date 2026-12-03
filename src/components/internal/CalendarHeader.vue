<script lang="ts" setup>
import { PERSIAN_MONTHS, type JalaliMonth } from "../../utils/jalali";
import PickerIcon from "./PickerIcon.vue";

defineProps<{
  title: string;
  titleClass?: string;
  view: JalaliMonth;
}>();

const emit = defineEmits<{ previous: []; next: []; openMonthPicker: [] }>();
</script>

<template>
  <div class="calendar-header">
    <div class="header-date-display" :class="titleClass">
      {{ title || "-" }}
    </div>

    <div class="header-month-year">
      <button type="button" class="nav-btn" aria-label="ماه قبل" @click.stop.prevent="emit('previous')">
        <PickerIcon name="chevron-right" />
      </button>

      <button type="button" class="month-year-btn" @click.stop.prevent="emit('openMonthPicker')">
        {{ PERSIAN_MONTHS[view.month - 1] }} {{ view.year }}
      </button>

      <button type="button" class="nav-btn" aria-label="ماه بعد" @click.stop.prevent="emit('next')">
        <PickerIcon name="chevron-left" />
      </button>
    </div>
  </div>
</template>

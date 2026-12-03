<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { useCalendarView } from "../composables/useCalendarView";
import { usePickerField } from "../composables/usePickerField";
import { useThemeVars } from "../composables/useThemeVars";
import type { JalaliDateTimePickerTheme } from "../types/theme.type";
import { formatInCalendar, formatLongInCalendar, type CalendarType } from "../utils/calendar";
import { parseModelDate, toModelValue } from "../utils/dateUtilities";
import { compareJalali, dateToJalali, isSameJalali, jalaliToDate, todayJalali, type JalaliDate } from "../utils/jalali";
import { truncateSplit } from "../utils/stringUtilities";
import CalendarDays from "./internal/CalendarDays.vue";
import CalendarHeader from "./internal/CalendarHeader.vue";
import MonthYearPicker from "./internal/MonthYearPicker.vue";
import PickerInput from "./internal/PickerInput.vue";
import PickerModal from "./internal/PickerModal.vue";

defineOptions({
  name: "JalaliMultipleDatePicker",
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    /** `multiple`: toggle any number of days. `range`: pick a start and an end; every day between is emitted. */
    type?: "multiple" | "range";
    /** Shape of each emitted value: `YYYY-MM-DD` (default) or a UTC ISO string at local midnight. */
    format?: "date" | "datetime";
    theme?: JalaliDateTimePickerTheme;
    /** CSS selector to teleport the dialogs to. Without it they render in place. */
    teleportTo?: string;
    /** Hide the Jalali/Gregorian switch in the calendar header. */
    hideCalendarSwitch?: boolean;
  }>(),
  { type: "multiple", format: "date" }
);

const model = defineModel<string[] | null>("dates", { required: true, default: () => [] });
/** Calendar the picker displays and the input is written in. Works without binding. */
const calendarType = defineModel<CalendarType>("calendar", { default: "jalali" });

const cssVars = useThemeVars(() => props.theme);
const { label, elementId, rootClass, inputAttrs } = usePickerField();
const showCalendar = ref(false);
const selectedDates = ref<JalaliDate[]>([]);

const calendarView = useCalendarView(calendarType, () => selectedDates.value[0]);
const { calendar, view, grid, direction, showMonthYearPicker } = calendarView;

const modelDates = computed(() =>
  (model.value ?? []).map(parseModelDate).filter((d): d is Date => d !== null)
);

/** Comma-separated dates in the active calendar; the default input shows only the first three. */
const formattedDate = computed(() =>
  modelDates.value.map((d) => formatInCalendar(calendar.value, dateToJalali(d))).join(", ")
);

const range = computed<[JalaliDate, JalaliDate] | null>(() =>
  props.type === "range" && selectedDates.value.length === 2
    ? [selectedDates.value[0], selectedDates.value[1]]
    : null
);

const headerTitle = computed(() => {
  if (range.value) {
    const [start, end] = range.value;
    return calendar.value.formatRange(
      formatLongInCalendar(calendar.value, start),
      formatLongInCalendar(calendar.value, end)
    );
  }

  return selectedDates.value.map((d) => formatLongInCalendar(calendar.value, d)).join(calendar.value.listSeparator);
});

const setShowCalendar = (value: boolean) => {
  showCalendar.value = value;
};

const clearDate = () => {
  model.value = [];
  selectedDates.value = [];
};

const selectToday = () => {
  const today = todayJalali();
  calendarView.showMonth(today);
  selectedDates.value = [today];
};

const handleDateSelect = (date: JalaliDate) => {
  const current = selectedDates.value;

  if (props.type === "range") {
    // First click starts a range, second click closes it, a third starts over.
    selectedDates.value = current.length === 1 ? [current[0], date].sort(compareJalali) : [date];
    return;
  }

  selectedDates.value = current.some((d) => isSameJalali(d, date))
    ? current.filter((d) => !isSameJalali(d, date))
    : [...current, date];
};

const handleSubmit = () => {
  if (!selectedDates.value.length) return;

  let dates: Date[];

  if (range.value) {
    const [start, end] = range.value.map(jalaliToDate);
    dates = [];
    for (let d = start; d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) dates.push(d);
  } else {
    dates = selectedDates.value.map(jalaliToDate);
  }

  model.value = dates.map((d) => toModelValue(d, props.format));
  showCalendar.value = false;
};

// Sync the dialog state from the model when it opens; reset it when it closes.
watch(showCalendar, (open) => {
  if (!open) {
    selectedDates.value = [];
    return;
  }

  const dates = modelDates.value.map(dateToJalali);
  if (!dates.length) return;

  const sorted = [...dates].sort(compareJalali);
  const [first, last] = [sorted[0], sorted[sorted.length - 1]];

  // A stored range holds every day in between; reselect just its two ends.
  if (props.type === "range") selectedDates.value = isSameJalali(first, last) ? [first] : [first, last];
  else selectedDates.value = dates;

  calendarView.showMonth(first, false);
});
</script>

<template>
  <div class="date-time-picker" dir="rtl" :class="rootClass" :style="cssVars">
    <div class="picker-field">
      <slot
        name="input"
        :label="label"
        :element-id="elementId"
        :formatted-date="formattedDate"
        :show-calender="showCalendar"
        :set-show-calender="setShowCalendar"
        :clear-date="clearDate"
      >
        <PickerInput
          :label="label"
          :element-id="elementId"
          :value="truncateSplit(formattedDate, ',', 3)"
          :clearable="!!formattedDate"
          :input-attrs="inputAttrs"
          @open="setShowCalendar(true)"
          @clear="clearDate"
        />
      </slot>
    </div>

    <PickerModal
      :open="showCalendar"
      :teleport-to="teleportTo"
      :style-vars="cssVars"
      :dir="calendar.dir"
      @close="setShowCalendar(false)"
    >
      <div class="modal-content">
        <div class="calendar-container">
          <CalendarHeader
            :title="headerTitle"
            title-class="truncate-multiple-dates"
            :calendar="calendar"
            :view="view"
            :show-switch="!hideCalendarSwitch"
            @previous="calendarView.goToPreviousMonth"
            @next="calendarView.goToNextMonth"
            @open-month-picker="showMonthYearPicker = true"
            @switch-calendar="calendarType = $event"
          />

          <div class="calendar-body">
            <CalendarDays
              :calendar="calendar"
              :view="view"
              :grid="grid"
              :direction="direction"
              :selected="selectedDates"
              :range="range"
              @select="handleDateSelect"
            />
          </div>

          <div class="calendar-footer">
            <button type="button" class="footer-btn footer-btn--text now-btn" @click.stop.prevent="selectToday">
              {{ calendar.labels.today }}
            </button>
            <button
              type="button"
              class="footer-btn footer-btn--primary confirm-btn"
              :disabled="!selectedDates.length"
              @click.stop.prevent="handleSubmit"
            >
              {{ calendar.labels.confirm }}
            </button>
          </div>
        </div>
      </div>
    </PickerModal>

    <MonthYearPicker
      :open="showMonthYearPicker"
      :calendar="calendar"
      :year="view.year"
      :month="view.month"
      :teleport-to="teleportTo"
      :style-vars="cssVars"
      @update:year="calendarView.setYear"
      @select="calendarView.selectMonth"
      @close="showMonthYearPicker = false"
    />
  </div>
</template>

<style src="../styles/date-time-picker.scss" />
<style src="../styles/date-time-picker-layout.scss" />

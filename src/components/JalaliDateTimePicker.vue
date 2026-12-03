<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { useCalendarView } from "../composables/useCalendarView";
import { usePickerField } from "../composables/usePickerField";
import { useThemeVars } from "../composables/useThemeVars";
import type { JalaliDateTimePickerTheme } from "../types/theme.type";
import { formatInCalendar, formatLongInCalendar, type CalendarType } from "../utils/calendar";
import { parseModelDate, toModelValue } from "../utils/dateUtilities";
import { dateToJalali, formatTime, jalaliToDate, todayJalali, type JalaliDate } from "../utils/jalali";
import CalendarDays from "./internal/CalendarDays.vue";
import CalendarHeader from "./internal/CalendarHeader.vue";
import MonthYearPicker from "./internal/MonthYearPicker.vue";
import PickerIcon from "./internal/PickerIcon.vue";
import PickerInput from "./internal/PickerInput.vue";
import PickerModal from "./internal/PickerModal.vue";

defineOptions({
  name: "JalaliDateTimePicker",
  inheritAttrs: false,
});

const props = defineProps<{
  /** Adds a time step after picking the date. */
  enableTime?: boolean;
  /** Shape of the v-model value. Defaults to `"datetime"` with `enableTime`, else `"date"`. */
  format?: "date" | "datetime";
  theme?: JalaliDateTimePickerTheme;
  /** CSS selector to teleport the dialogs to. Without it they render in place. */
  teleportTo?: string;
  /** Hide the Jalali/Gregorian switch in the calendar header. */
  hideCalendarSwitch?: boolean;
}>();

/** `YYYY-MM-DD` (format `date`) or a UTC ISO string (format `datetime`). */
const model = defineModel<string | null>("date", { required: true, default: null });
/** Calendar the picker displays and the input is written in. Works without binding. */
const calendarType = defineModel<CalendarType>("calendar", { default: "jalali" });

const cssVars = useThemeVars(() => props.theme);
const { label, elementId, rootClass, inputAttrs } = usePickerField();
const selectedDate = ref<JalaliDate | null>(null);
const calendarView = useCalendarView(calendarType, () => selectedDate.value ?? undefined);
const { calendar, view, grid, direction, showMonthYearPicker } = calendarView;

const TIME_PARTS = [
  { type: "hour", options: Array.from({ length: 24 }, (_, i) => i) },
  { type: "minute", options: Array.from({ length: 60 }, (_, i) => i) },
] as const;
const pad2 = (n: number) => String(n).padStart(2, "0");

const showCalendar = ref(false);
const step = ref<"date" | "time">("date");
const selectedTime = ref({ hour: 0, minute: 0 });
const openDropdown = ref<"hour" | "minute" | null>(null);

const outputFormat = computed(() => props.format ?? (props.enableTime ? "datetime" : "date"));

/** Text of the default input, e.g. `1403/01/05` or `14:30 - 1403/01/05` (`2024/03/24` in Gregorian). */
const formattedDate = computed(() => {
  const date = parseModelDate(model.value);
  if (!date) return "";

  const day = formatInCalendar(calendar.value, dateToJalali(date));
  return props.enableTime ? `${formatTime(date.getHours(), date.getMinutes())} - ${day}` : day;
});

const headerTitle = computed(() =>
  selectedDate.value ? formatLongInCalendar(calendar.value, selectedDate.value) : ""
);
const selectedDates = computed(() => (selectedDate.value ? [selectedDate.value] : []));

const setShowCalendar = (value: boolean) => {
  showCalendar.value = value;
};

const clearDate = () => {
  model.value = null;
  selectedDate.value = null;
  selectedTime.value = { hour: 0, minute: 0 };
};

const selectToday = () => {
  const today = todayJalali();
  calendarView.showMonth(today);
  selectedDate.value = today;
};

const selectCurrentTime = () => {
  const now = new Date();
  selectedTime.value = { hour: now.getHours(), minute: now.getMinutes() };
};

const toggleDropdown = (type: "hour" | "minute") => {
  openDropdown.value = openDropdown.value === type ? null : type;
};

const selectTimePart = (type: "hour" | "minute", value: number) => {
  selectedTime.value[type] = value;
  openDropdown.value = null;
};

const handleSubmit = () => {
  if (!selectedDate.value) return;

  const { hour, minute } = props.enableTime ? selectedTime.value : { hour: 0, minute: 0 };
  model.value = toModelValue(jalaliToDate(selectedDate.value), outputFormat.value, hour, minute);
  showCalendar.value = false;
};

// Sync the dialog state from the model when it opens; reset it when it closes.
watch(showCalendar, (open) => {
  step.value = "date";
  openDropdown.value = null;

  if (!open) {
    selectedDate.value = null;
    return;
  }

  const date = parseModelDate(model.value);
  if (!date) {
    selectToday();
    return;
  }

  selectedDate.value = dateToJalali(date);
  calendarView.showMonth(selectedDate.value, false);
  if (props.enableTime) selectedTime.value = { hour: date.getHours(), minute: date.getMinutes() };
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
          :value="formattedDate"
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
      <transition name="fade-scale" mode="out-in">
        <div :key="step" class="modal-content">
          <!-- Date step -->
          <div v-if="step === 'date'" class="calendar-container">
            <CalendarHeader
              :title="headerTitle"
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
                @select="selectedDate = $event"
              />
            </div>

            <div class="calendar-footer">
              <button type="button" class="footer-btn footer-btn--text now-btn" @click.stop.prevent="selectToday">
                {{ calendar.labels.today }}
              </button>

              <button
                v-if="enableTime"
                type="button"
                class="footer-btn footer-btn--primary time-btn"
                :disabled="!selectedDate"
                @click.stop.prevent="step = 'time'"
              >
                {{ calendar.labels.selectTime }}
                <PickerIcon name="chevron-left" />
              </button>
              <button
                v-else
                type="button"
                class="footer-btn footer-btn--primary confirm-btn"
                :disabled="!selectedDate"
                @click.stop.prevent="handleSubmit"
              >
                {{ calendar.labels.confirm }}
              </button>
            </div>
          </div>

          <!-- Time step -->
          <div v-else class="time-picker-container">
            <div class="time-picker-header">
              <div class="header-date-display">{{ headerTitle || "----" }}</div>
            </div>

            <div class="time-picker-body">
              <div class="digital-clock">{{ formatTime(selectedTime.hour, selectedTime.minute) }}</div>

              <div class="time-selectors">
                <div v-for="part in TIME_PARTS" :key="part.type" class="time-selector">
                  <label>{{ calendar.labels[part.type] }}</label>
                  <div class="custom-select" @click="toggleDropdown(part.type)">
                    <div class="selected">{{ pad2(selectedTime[part.type]) }}</div>
                    <div class="select-arrow">
                      <PickerIcon name="chevron-down" :class="{ open: openDropdown === part.type }" />
                    </div>

                    <ul v-if="openDropdown === part.type" class="options">
                      <li v-for="option in part.options" :key="option" @click.stop="selectTimePart(part.type, option)">
                        {{ pad2(option) }}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div class="time-picker-footer">
              <button type="button" class="footer-btn footer-btn--text now-btn" @click.stop.prevent="selectCurrentTime">
                {{ calendar.labels.now }}
              </button>

              <div class="footer-actions">
                <button type="button" class="footer-btn footer-btn--tonal back-btn" @click.stop.prevent="step = 'date'">
                  <PickerIcon name="chevron-right" />
                  {{ calendar.labels.back }}
                </button>
                <button type="button" class="footer-btn footer-btn--primary confirm-btn" @click.stop.prevent="handleSubmit">
                  {{ calendar.labels.confirm }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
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

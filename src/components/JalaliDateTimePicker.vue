<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { useCalendarView } from "../composables/useCalendarView";
import { usePickerField } from "../composables/usePickerField";
import { useThemeVars } from "../composables/useThemeVars";
import type { JalaliDateTimePickerTheme } from "../types/theme.type";
import { parseModelDate, toModelValue } from "../utils/dateUtilities";
import {
  dateToJalali,
  formatJalali,
  formatJalaliLong,
  formatTime,
  jalaliToDate,
  todayJalali,
  type JalaliDate,
} from "../utils/jalali";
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
}>();

/** `YYYY-MM-DD` (format `date`) or a UTC ISO string (format `datetime`). */
const model = defineModel<string | null>("date", { required: true, default: null });

const cssVars = useThemeVars(() => props.theme);
const { label, elementId, rootClass, inputAttrs } = usePickerField();
const calendar = useCalendarView();
const { view, grid, direction, showMonthYearPicker } = calendar;

const TIME_PARTS = [
  { type: "hour", label: "ساعت", options: Array.from({ length: 24 }, (_, i) => i) },
  { type: "minute", label: "دقیقه", options: Array.from({ length: 60 }, (_, i) => i) },
] as const;
const pad2 = (n: number) => String(n).padStart(2, "0");

const showCalendar = ref(false);
const step = ref<"date" | "time">("date");
const selectedDate = ref<JalaliDate | null>(null);
const selectedTime = ref({ hour: 0, minute: 0 });
const openDropdown = ref<"hour" | "minute" | null>(null);

const outputFormat = computed(() => props.format ?? (props.enableTime ? "datetime" : "date"));

/** Text of the default input, e.g. `1403/01/05` or `14:30 - 1403/01/05`. */
const formattedDate = computed(() => {
  const date = parseModelDate(model.value);
  if (!date) return "";

  const jalali = formatJalali(dateToJalali(date));
  return props.enableTime ? `${formatTime(date.getHours(), date.getMinutes())} - ${jalali}` : jalali;
});

const headerTitle = computed(() => (selectedDate.value ? formatJalaliLong(selectedDate.value) : ""));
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
  calendar.showMonth(today);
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
  calendar.showMonth(selectedDate.value, false);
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

    <PickerModal :open="showCalendar" :teleport-to="teleportTo" :style-vars="cssVars" @close="setShowCalendar(false)">
      <transition name="fade-scale" mode="out-in">
        <div :key="step" class="modal-content">
          <!-- Date step -->
          <div v-if="step === 'date'" class="calendar-container">
            <CalendarHeader
              :title="headerTitle"
              :view="view"
              @previous="calendar.goToPreviousMonth"
              @next="calendar.goToNextMonth"
              @open-month-picker="showMonthYearPicker = true"
            />

            <div class="calendar-body" style="padding-bottom: 6px !important">
              <CalendarDays
                :view="view"
                :grid="grid"
                :direction="direction"
                :selected="selectedDates"
                @select="selectedDate = $event"
              />
            </div>

            <div class="calendar-footer">
              <div>
                <button type="button" class="footer-btn now-btn" @click.stop.prevent="selectToday">اکنون</button>
              </div>

              <div>
                <button
                  v-if="enableTime"
                  type="button"
                  class="footer-btn time-btn"
                  :disabled="!selectedDate"
                  @click.stop.prevent="step = 'time'"
                >
                  انتخاب زمان
                </button>
                <button v-else type="button" class="footer-btn confirm-btn" @click.stop.prevent="handleSubmit">
                  تایید
                </button>
              </div>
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
                  <label>{{ part.label }}</label>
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
              <div>
                <button type="button" class="footer-btn now-btn" @click.stop.prevent="selectCurrentTime">اکنون</button>
              </div>

              <div style="display: flex; gap: 8px">
                <button type="button" class="footer-btn back-btn" @click.stop.prevent="step = 'date'">انتخاب تاریخ</button>
                <button type="button" class="footer-btn confirm-btn" @click.stop.prevent="handleSubmit">تایید</button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </PickerModal>

    <MonthYearPicker
      :open="showMonthYearPicker"
      :year="view.year"
      :month="view.month"
      :teleport-to="teleportTo"
      :style-vars="cssVars"
      @update:year="calendar.setYear"
      @select="calendar.selectMonth"
      @close="showMonthYearPicker = false"
    />
  </div>
</template>

<style src="../styles/date-time-picker.scss" />
<style src="../styles/date-time-picker-layout.scss" />

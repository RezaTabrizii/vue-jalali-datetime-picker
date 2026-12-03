# vue-jalali-datetime-picker

A powerful, simple, and customizable **Jalali date and time picker** for Vue.js and Nuxt applications. This package provides a flexible **Jalali calendar** component, enabling users to select single dates, date and time, multiple dates, or date ranges with ease. It supports **custom theming**, **slot-based custom inputs**, and is optimized for seamless integration into both modern Vue.js and Nuxt projects.

Enhance your Vue.js or Nuxt application with this **Vue Jalali date picker** for a robust and localized date selection experience, perfect for Persian (Farsi) users or applications requiring **Jalali calendar** support.

[![npm](https://img.shields.io/npm/v/vue-jalali-datetime-picker)](https://www.npmjs.com/package/vue-jalali-datetime-picker)
[![CI](https://github.com/RezaTabrizii/vue-jalali-datetime-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaTabrizii/vue-jalali-datetime-picker/actions/workflows/ci.yml)

## Features

- **Single Date Picker**: Select a single date using the Jalali calendar.
- **Date and Time Picker**: Choose both date and time for precise selection.
- **Multiple Date Picker**: Pick multiple dates effortlessly.
- **Date Range Picker**: Select a range of dates for flexible use cases.
- **Customizable Themes**: Customize colors via HSL or specific color values.
- **Custom Input Support**: Use custom input fields via Vue slots.
- **Jalali Calendar Support**: Tailored for Persian users with full Jalali date support.
- **Jalali / Gregorian Switch**: A small switch in the calendar header shows the calendar in Gregorian (میلادی) too, with an English, left-to-right dialog.
- **Teleport Support**: Render modals outside the component hierarchy to avoid stacking context issues.
- **Nuxt Compatibility**: Fully compatible with Nuxt for server-side rendering and static site generation.

## Installation

Getting started is easy! Choose your preferred package manager and run the following command to add **vue-jalali-datetime-picker** to your Vue.js or Nuxt project:

```bash
# Install with npm (great for Node.js projects)
npm i vue-jalali-datetime-picker

# Install with yarn (if you love speed and simplicity)
yarn add vue-jalali-datetime-picker

# Install with pnpm (perfect for efficient dependency management)
pnpm add vue-jalali-datetime-picker
```

### Using a CDN

For quick testing without a build step, load Vue first, then the UMD build and its stylesheet. The components are exposed on the global `JalaliDateTimePicker`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/vue-jalali-datetime-picker/dist/index.css" />
<script src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"></script>
<script src="https://cdn.jsdelivr.net/npm/vue-jalali-datetime-picker/dist/jalali-datetime-picker.umd.cjs"></script>
<script>
  const { JalaliDateTimePicker: DatePicker } = JalaliDateTimePicker;
  Vue.createApp({ components: { DatePicker }, data: () => ({ date: null }) }).mount("#app");
</script>
```

## Usage

Below are examples demonstrating how to use the **JalaliDateTimePicker** and **JalaliMultipleDatePicker** components in your Vue.js or Nuxt application. Ensure you import the styles for proper rendering.

<div style="text-align: center;">
  <div style="display:flex; gap:10px; justify-content: center;">
    <img src="https://drive.google.com/uc?export=view&id=1SEX8h-CtKcNQogeJtoXE_7bbn5oPYI2I" alt="Persian (Jalali) DateTime Picker" style="height:400px;">
  </div>
</div>

### Importing Styles

- **For Vue Projects**: Import the CSS in your component:

  ```vue
  <script setup lang="ts">
  import "vue-jalali-datetime-picker/style.css";
  </script>
  ```

- **For Nuxt Projects**: Add the CSS to your `nuxt.config.ts`:
  ```typescript
  // nuxt.config.ts
  export default defineNuxtConfig({
    css: ["vue-jalali-datetime-picker/style.css"],
  });
  ```

### Importing the Components

Import the components into your Vue.js or Nuxt component:

```vue
<script setup lang="ts">
import { JalaliDateTimePicker, JalaliMultipleDatePicker } from "vue-jalali-datetime-picker";
</script>
```

### Example 1: Simple Date Picker

Use the **JalaliDateTimePicker** for selecting a single date.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate = ref<string | null>(null);
</script>

<template>
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ" />
</template>
```

### Example 2: Date and Time Picker

Enable time selection by adding the `enable-time` prop.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDateAndTime = ref<string | null>(null);
</script>

<template>
  <JalaliDateTimePicker v-model:date="selectedDateAndTime" label="انتخاب تاریخ و زمان" enable-time />
</template>
```

### Example 3: Using the format Prop

Specify the format of the returned value using the `format` prop.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate = ref<string | null>(null);
</script>

<template>
  <!-- Return only the date -->
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ" :format="'date'" />

  <!-- Return date and time -->
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ و زمان" enable-time :format="'datetime'" />
</template>
```

### Example 4: Multiple Dates Picker

Use **JalaliMultipleDatePicker** to select multiple dates.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliMultipleDatePicker } from "vue-jalali-datetime-picker";

const selectedManyDates = ref<string[]>([]);
</script>

<template>
  <JalaliMultipleDatePicker v-model:dates="selectedManyDates" label="انتخاب چندین تاریخ" type="multiple" />
</template>
```

### Example 5: Ranged Dates Picker

Select a range of dates using the `range` type.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliMultipleDatePicker } from "vue-jalali-datetime-picker";

const selectedPeriodOfDates = ref<string[]>([]);
</script>

<template>
  <JalaliMultipleDatePicker v-model:dates="selectedPeriodOfDates" label="انتخاب بازه ای از تاریخ ها" type="range" />
</template>
```

### Example 6: Using Teleport for Modal Rendering

The `teleportTo` prop allows you to render the calendar modal outside the component's DOM hierarchy, solving z-index and stacking context issues in complex layouts.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate = ref<string | null>(null);
</script>

<template>
  <!-- Teleport to body (recommended for most cases) -->
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ" teleport-to="body" />

  <!-- Teleport to a custom element -->
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ" teleport-to="#modal-container" />

  <!-- Without teleport (default behavior) -->
  <JalaliDateTimePicker v-model:date="selectedDate" label="انتخاب تاریخ" />
</template>
```

**When to use `teleportTo`:**
- When the picker is inside elements with `overflow: hidden` or `position: relative`
- When you need the modal to appear above other overlays or fixed elements
- When experiencing z-index conflicts in production environments

### Props and Values

The v-model value is always a **Gregorian** string; the input shows it in the active calendar (Jalali by default).

| Component | v-model | Value |
| --- | --- | --- |
| `JalaliDateTimePicker` | `v-model:date` | `string \| null` |
| `JalaliMultipleDatePicker` | `v-model:dates` | `string[] \| null` |
| both | `v-model:calendar` (optional) | `"jalali" \| "gregorian"`, default `"jalali"` |

| Prop | Component | Default | Description |
| --- | --- | --- | --- |
| `enable-time` | `JalaliDateTimePicker` | `false` | Adds a time step after the date. |
| `format` | both | `"datetime"` with `enable-time`, else `"date"` | `"date"` → `YYYY-MM-DD` (local date). `"datetime"` → UTC ISO string, e.g. `2024-03-20T10:30:00.000Z`. |
| `type` | `JalaliMultipleDatePicker` | `"multiple"` | `"multiple"` toggles individual days; `"range"` picks a start and end and emits every day in between. |
| `theme` | both | — | Colors and input styling, see below. |
| `teleport-to` | both | — | CSS selector to render the dialogs into. |
| `hide-calendar-switch` | both | `false` | Hides the شمسی / میلادی switch in the calendar header. |

### Jalali and Gregorian Calendars

Each picker has a small **شمسی / میلادی** switch in its header. Switching changes only how dates are shown; the v-model value stays the same Gregorian string. In Gregorian the dialog is English and left-to-right (Sunday-first weeks, English month names and buttons), and the input text becomes `2024/03/20` instead of `1403/01/01`. The switch itself and the input field keep their Persian, right-to-left layout.

The picker starts in Jalali. To change that:

| You want | Use |
| --- | --- |
| Start in Gregorian, user can still switch | `calendar="gregorian"` |
| Start in Gregorian and keep the user's choice in your state | `v-model:calendar="calendar"` |
| Gregorian only, no switch | `calendar="gregorian" hide-calendar-switch` |

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker, type JalaliDateTimePickerCalendar } from "vue-jalali-datetime-picker";

const date = ref<string | null>(null);
const calendar = ref<JalaliDateTimePickerCalendar>("gregorian");
</script>

<template>
  <JalaliDateTimePicker v-model:date="date" v-model:calendar="calendar" label="تاریخ" />
</template>
```

Attributes: `label` renders a `<label>`, `id` sets the input id, `class` goes on the root element, and any other attribute or listener (`placeholder`, `name`, `@focus`, …) goes on the input.

### Customizing Colors

You can customize the calendar's appearance in two ways:

#### Option 1: HSL-Based Theming

Provide HSL values to automatically generate `primaryHover`, `primaryActive`, and `primaryLight` colors.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate2 = ref<string | null>(null);
</script>

<template>
  <JalaliDateTimePicker
    v-model:date="selectedDate2"
    label="تقویم با تم کاستوم"
    :theme="{
      primaryH: '300',
      primaryS: '70%',
      primaryL: '45%',
      textPrimary: 'black',
      textSecondary: 'white',
    }"
  />
</template>
```

#### Option 2: Specific Color Values

Set specific color values for full control.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate2 = ref<string | null>(null);
</script>

<template>
  <JalaliDateTimePicker
    v-model:date="selectedDate2"
    label="تقویم با تم کاستوم"
    :theme="{
      primary: '#3b82f6',
      primaryHover: '#2563eb',
      primaryActive: '#1d4ed8',
      primaryLight: '#93c5fd',
    }"
  />
</template>
```

### Custom Input with Slots

Customize the input field using Vue slots for a tailored user experience.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JalaliDateTimePicker } from "vue-jalali-datetime-picker";

const selectedDate3 = ref<string | null>(null);
</script>

<template>
  <JalaliDateTimePicker v-model:date="selectedDate3" label="انتخاب تاریخ با فیلد کاستوم">
    <template #input="{ label, elementId, formattedDate, setShowCalender, clearDate }">
      <div>
        <label
          v-if="label"
          :for="elementId"
          style="
            display: block;
            margin-bottom: 6px;
            font-size: 14px;
            color: #333;
            font-weight: 500;
          "
        >
          {{ label }}
        </label>

        <div
          @click="setShowCalender(true)"
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            border: 1px solid #ccc;
            border-radius: 6px;
            padding: 8px 10px;
            font-size: 14px;
            color: #333;
            background: #fff;
            cursor: pointer;
            min-height: 36px;
          "
        >
          <span style="flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">
            {{ formattedDate || "—" }}
          </span>

          <button
            v-if="formattedDate"
            @click.stop="clearDate"
            style="
              background: none;
              border: none;
              color: #888;
              cursor: pointer;
              padding: 2px 4px;
              font-size: 14px;
            "
          >
            ❌
          </button>
        </div>
      </div>
    </template>
  </JalaliDateTimePicker>
</template>
```

## Development

```bash
npm install
npm run demo        # playground at http://localhost:5173 (demo/App.vue, library loaded from src/)
npm test            # unit and component tests (Vitest)
npm run typecheck   # vue-tsc
npm run build       # dist/: ES + UMD bundles, index.css, type declarations
npm run verify      # all of the above plus publint; runs automatically before publishing
```

## Feedback and Contributions

If you encounter any bugs or have suggestions for improvements, please share them in the [GitHub Issues](https://github.com/RezaTabrizii/vue-jalali-datetime-picker/issues) section of our repository. We welcome your feedback to make this **Vue Jalali date picker** even better!

## Built With

- [Vue.js](https://vuejs.org/) - The Progressive JavaScript Framework
- [jalaali-js](https://github.com/jalaali/jalaali-js) - A library for working with Jalali (Persian) calendar dates

## License

This project is licensed under the MIT License.

# Changelog

## 1.4.0 — 2026-12-03

### Added

- Jalali/Gregorian switch: a small **شمسی / میلادی** switch in the calendar header of both pickers. In Gregorian the dialog is English and left-to-right, with Sunday-first weeks. The switch itself stays Persian, and the input field keeps its layout; only its text changes (`1403/01/01` ↔ `2024/03/20`).
- `v-model:calendar` (`"jalali" | "gregorian"`, default `"jalali"`) to choose the starting calendar or keep the user's choice in your state, and the `hide-calendar-switch` prop to remove the switch. The value type is exported as `JalaliDateTimePickerCalendar`.

The v-model value is unchanged: it is still a Gregorian string in either calendar.

### Changed

- Footer buttons are restyled: one filled main action (تایید / انتخاب زمان), a tinted secondary button and a plain text shortcut. The new classes are `footer-btn--primary`, `footer-btn--tonal` and `footer-btn--text`; the existing class names (`confirm-btn`, `now-btn`, `time-btn`, `back-btn`) are kept.
- The date step's shortcut reads «امروز» instead of «اکنون», and the time step's back button reads «بازگشت» instead of «انتخاب تاریخ».
- The confirm button is disabled until a date is picked.
- Calendar buttons now use the page's font instead of the browser's default button font.

### Fixed

- Day numbers are centered in their selection circle, including with Persian fonts such as Vazirmatn or IRANSans, which sat a few pixels high. (Exact centering uses CSS `text-box`; Firefox, which doesn't support it yet, can still be off by about 1px.)
- Day circles are centered in their grid cells, so they line up under their weekday.

## 1.3.0 — 2026-12-03

### Fixed

- Date-only values (`"2024-03-20"`) are read as a local date. Before, they were parsed as UTC midnight and showed the previous day in time zones west of UTC.
- A passed `id` now reaches the input together with the label's `for`. Before, the label pointed to a different, generated id.
- `class` is applied only to the root element, and `label` no longer ends up as an attribute on the `<input>`.
- Generated input ids come from Vue's `useId()`, so Nuxt SSR hydration no longer mismatches.
- Clearing or mistyping the year in the month/year picker no longer breaks the calendar; the year is clamped to the supported range.
- `enable-time` combined with `format="date"` now emits `YYYY-MM-DD`, as documented.
- Reopening a range picker selects the range's two ends, so the range is highlighted and can be resubmitted unchanged.
- `import "vue-jalali-datetime-picker/style.css"` can no longer be tree-shaken away (`sideEffects` now lists CSS).

### Changed

- `jalaali-js` upgraded to v2. The UMD build now bundles it, so CDN users only need Vue loaded globally.
- The UMD file is now `dist/jalali-datetime-picker.umd.cjs`, so `require()` works in Node. CDN users should update the script URL (see README).
- `JalaliMultipleDatePicker`'s `type` prop is optional and defaults to `"multiple"`.
- The `#input` slot props are now typed.
- Icon buttons have Persian `aria-label`s.

### Internal

- Shared logic moved into composables (`src/composables`), Jalali helpers (`src/utils/jalali.ts`) and internal components (`src/components/internal`); the two pickers no longer duplicate it.
- Tooling: Vite 8, TypeScript 6, vue-tsc 3, Vitest + Vue Test Utils test suite, publint, GitHub Actions CI. Removed unused dev dependencies.

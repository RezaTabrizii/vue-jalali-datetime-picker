# Changelog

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

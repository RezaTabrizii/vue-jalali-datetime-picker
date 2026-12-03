# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`vue-jalali-datetime-picker` — a Vue 3 component library (also used in Nuxt) offering a Persian/Jalali date & time picker. Published to npm and GitHub Packages. Only runtime dependency is `jalaali-js` (v2, ESM, named exports); `vue` is a peer dependency.

## Commands

- `npm run demo` — Vite dev server for the playground in `demo/` (port 5173). `demo/App.vue` imports the library from source via the `@` alias (`@/index` → `src/index.ts`), so it is the place to manually exercise changes.
- `npm test` — Vitest + Vue Test Utils (happy-dom) over `tests/**/*.test.ts`. `npx vitest run tests/utils.test.ts -t "name"` runs one test. `vitest.config.ts` forces `TZ=America/New_York` so date-parsing bugs (UTC vs local) surface; tests freeze "today" to 1 Farvardin 1403 via `tests/helpers.ts`.
- `npm run typecheck` — `vue-tsc --noEmit` over src, demo and tests (`tsconfig.json`).
- `npm run build` — two Vite passes (ES with `vue` + `jalaali-js` external; `--mode umd` bundling `jalaali-js` because v2 ships no UMD) then `vue-tsc -p tsconfig.build.json` to emit `.d.ts` into `dist/`.
- `npm run verify` — typecheck + test + build + publint; runs as `prepublishOnly`. CI (`.github/workflows/ci.yml`) runs the same steps.
- `npm run release:npm` / `npm run release:github` — publish to the respective registry. GitHub Packages only accepts scoped names, so `release:github` (`scripts/publish-github.mjs`) publishes a temporary copy named `@<repo-owner>/vue-jalali-datetime-picker`; npm keeps the unscoped name.

TypeScript is pinned to 6.x: TS 7 is the native port without the JS API vue-tsc needs. Both `package-lock.json` and `pnpm-lock.yaml` exist; keep them in sync if dependencies change (pnpm's minimum-release-age policy may reject very new versions — pin to one both accept rather than adding exclusions).

## Architecture

- **Public API** is `src/index.ts`: exports `JalaliDateTimePicker`, `JalaliMultipleDatePicker`, and the `JalaliDateTimePickerTheme` type. CSS ships separately as `dist/index.css` (export `vue-jalali-datetime-picker/style.css`); consumers must import it explicitly. `sideEffects` lists CSS so that import is not tree-shaken.
- **Two public SFCs** in `src/components/` built from shared pieces:
  - `JalaliDateTimePicker` — single date, optional time step (`enableTime`); `v-model:date` is `string | null`.
  - `JalaliMultipleDatePicker` — `type: "multiple" | "range"` (default `multiple`); `v-model:dates` is `string[] | null`. Range emits every day between the two picks.
  - `src/components/internal/` — `PickerInput` (default input), `PickerModal` (teleport + overlay shell), `CalendarHeader`, `CalendarDays` (weekday row + day grid + slide transition), `MonthYearPicker`, `PickerIcon`. They render the original DOM/class names that the global SCSS targets — keep class names stable, consumers may override them.
  - `src/composables/` — `useThemeVars` (theme → CSS vars), `usePickerField` (attrs/label/id), `useCalendarView` (visible month, navigation, slide direction).
- **Value model**: internal state is Jalali (`JalaliDate = {year, month, day}`, helpers in `src/utils/jalali.ts`). The v-model value is a Gregorian string: `parseModelDate` reads it (`YYYY-MM-DD` as a *local* date, never via `new Date("YYYY-MM-DD")`, which is UTC), `toModelValue` writes it — `YYYY-MM-DD` for `format="date"`, UTC ISO (`toISOString`) for `format="datetime"`. In the single picker `format` defaults to `datetime` when `enableTime` is set, else `date`.
- **Theming**: `THEME_CSS_VARS` in `useThemeVars.ts` maps `theme` keys to CSS custom properties (`--dtp-*` calendar, `--dtpi-*` input), applied on both the root `.date-time-picker` and every modal `.date-time-picker-wrapper` (teleported modals leave the root). Defaults live in `src/styles/date-time-picker.scss`; `primary-hover/active/light` derive from `--dtp-primary-h/s/l`. Adding a theme key means updating `src/types/theme.type.ts`, `THEME_CSS_VARS`, and the SCSS defaults.
- **Teleport**: modals render inside `<teleport :to="teleportTo || 'body'" :disabled="!teleportTo">`, so without `teleportTo` they stay in place.
- **Attrs**: components use `inheritAttrs: false`; `usePickerField` reads `label` and `id` from attrs, puts `class` on the root, and forwards the rest to the default `<input>`. Ids come from `useId()` (SSR-stable).
- **Custom input**: the `#input` slot exposes `label`, `elementId`, `formattedDate`, `showCalender`, `setShowCalender`, `clearDate` — renaming these (including the "Calender" misspelling) is a breaking change (documented in README).
- UI text is Persian and layout is RTL (`dir="rtl"`).

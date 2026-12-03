import { computed, type MaybeRefOrGetter, toValue } from "vue";
import type { JalaliDateTimePickerTheme } from "../types/theme.type";

/** Theme key → CSS custom property. Defaults live in `styles/date-time-picker.scss`. */
export const THEME_CSS_VARS: Record<keyof JalaliDateTimePickerTheme, string> = {
  primaryH: "--dtp-primary-h",
  primaryS: "--dtp-primary-s",
  primaryL: "--dtp-primary-l",
  primary: "--dtp-primary",
  primaryHover: "--dtp-primary-hover",
  primaryActive: "--dtp-primary-active",
  primaryLight: "--dtp-primary-light",
  textPrimary: "--dtp-text-primary",
  textSecondary: "--dtp-text-secondary",
  border: "--dtp-border",
  background: "--dtp-background",
  modalOverlay: "--dtp-modal-overlay",
  inputText: "--dtpi-text",
  inputBackground: "--dtpi-background",
  inputBorder: "--dtpi-border",
  inputBorderRadius: "--dtpi-border-radius",
  inputFontSize: "--dtpi-font-size",
  inputPadding: "--dtpi-padding",
};

export const themeToCssVars = (theme: JalaliDateTimePickerTheme | undefined): Record<string, string> => {
  const vars: Record<string, string> = {};
  if (!theme) return vars;

  for (const [key, cssVar] of Object.entries(THEME_CSS_VARS)) {
    const value = theme[key as keyof JalaliDateTimePickerTheme];
    if (value) vars[cssVar] = value;
  }

  return vars;
};

export const useThemeVars = (theme: MaybeRefOrGetter<JalaliDateTimePickerTheme | undefined>) =>
  computed(() => themeToCssVars(toValue(theme)));

import { computed, useAttrs, useId } from "vue";

/**
 * Attribute handling shared by both pickers (`inheritAttrs: false`):
 * - `label` and `id` are read from attrs,
 * - `class` goes on the root element,
 * - everything else (placeholder, name, listeners, style, ...) goes on the default `<input>`.
 */
export const usePickerField = () => {
  const attrs = useAttrs();
  // useId() is stable between server and client render, so Nuxt hydration matches.
  const generatedId = `jdtp-${useId()}`;

  const label = computed(() => (attrs.label == null ? undefined : String(attrs.label)));
  const elementId = computed(() => (attrs.id == null ? generatedId : String(attrs.id)));
  const rootClass = computed(() => attrs.class);
  const inputAttrs = computed(() => {
    const { class: _class, label: _label, id: _id, ...rest } = attrs;
    return rest;
  });

  return { label, elementId, rootClass, inputAttrs };
};

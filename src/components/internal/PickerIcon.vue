<script lang="ts" setup>
export type PickerIconName = "close" | "calendar" | "chevron-right" | "chevron-left" | "chevron-down";

withDefaults(defineProps<{ name: PickerIconName; size?: number }>(), { size: 16 });
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'close'">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </template>
    <template v-else-if="name === 'calendar'">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </template>
    <polyline v-else-if="name === 'chevron-right'" points="9 18 15 12 9 6" />
    <polyline v-else-if="name === 'chevron-left'" points="15 18 9 12 15 6" />
    <polyline v-else points="6 9 12 15 18 9" />
  </svg>
</template>

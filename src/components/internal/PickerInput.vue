<script lang="ts" setup>
import PickerIcon from "./PickerIcon.vue";

defineOptions({ inheritAttrs: false });

defineProps<{
  label?: string;
  elementId: string;
  value: string;
  clearable: boolean;
  inputAttrs: Record<string, unknown>;
}>();

const emit = defineEmits<{ open: []; clear: [] }>();
</script>

<template>
  <label v-if="label" :for="elementId" class="picker-label">
    {{ label }}
  </label>

  <div class="picker-input-wrapper">
    <input :id="elementId" class="picker-input" v-bind="inputAttrs" :value="value" readonly @click="emit('open')" />

    <button v-if="clearable" type="button" class="clear-btn" aria-label="پاک کردن" @click.stop.prevent="emit('clear')">
      <PickerIcon name="close" />
    </button>

    <button type="button" class="calendar-btn" aria-label="باز کردن تقویم" @click.stop.prevent="emit('open')">
      <PickerIcon name="calendar" :size="18" />
    </button>
  </div>
</template>

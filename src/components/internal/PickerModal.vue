<script lang="ts" setup>
/** Teleportable modal shell: overlay + centered container; clicking the backdrop emits `close`. */
withDefaults(
  defineProps<{
    open: boolean;
    teleportTo?: string;
    styleVars: Record<string, string>;
    /** Text direction of the dialog; follows the active calendar. */
    dir?: "rtl" | "ltr";
  }>(),
  { dir: "rtl", teleportTo: undefined }
);

const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <teleport :to="teleportTo || 'body'" :disabled="!teleportTo">
    <transition name="fade">
      <div v-if="open" :dir="dir" class="date-time-picker-wrapper" :style="styleVars">
        <div class="modal-overlay">
          <div class="modal-container" @click.self="emit('close')">
            <slot />
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

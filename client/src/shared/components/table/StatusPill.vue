<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    active?: boolean;
    activeLabel?: string;
    inactiveLabel?: string;
    variant?: "boolean" | "neutral";
    neutralLabel?: string;
  }>(),
  {
    active: false,
    activeLabel: "Activo",
    inactiveLabel: "Inactivo",
    variant: "boolean",
    neutralLabel: "",
  },
);

const emit = defineEmits<{
  click: [];
}>();

import ToggleSwitch from "primevue/toggleswitch";

function label() {
  if (props.variant === "neutral") return props.neutralLabel || "";
  return props.active ? props.activeLabel : props.inactiveLabel;
}
</script>

<template>
  <div
    class="flex items-center gap-3 cursor-pointer"
    @click.stop="emit('click')"
  >
    <ToggleSwitch
      :modelValue="active"
      :readonly="true"
      class="scale-75 pointer-events-none"
    />
    <span
      :class="[
        'text-xs font-black uppercase tracking-tighter',
        active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400',
      ]"
    >
      {{ label() }}
    </span>
  </div>
</template>

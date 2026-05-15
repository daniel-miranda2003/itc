<script setup lang="ts">
export interface CrudChipItem {
  value: string | undefined;
  label: string;
}

const props = defineProps<{
  chips: CrudChipItem[];
  modelValue: string | undefined;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string | undefined];
}>();

function select(v: string | undefined) {
  emit("update:modelValue", v);
}

function isActive(chip: CrudChipItem) {
  return props.modelValue === chip.value;
}
</script>

<template>
  <div class="table-chip-row" role="tablist">
    <button
      v-for="(chip, i) in chips"
      :key="i"
      type="button"
      role="tab"
      class="table-chip"
      :class="{ 'table-chip--active': isActive(chip) }"
      @click="select(chip.value)"
    >
      {{ chip.label }}
    </button>
  </div>
</template>

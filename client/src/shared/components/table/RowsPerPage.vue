<script setup lang="ts">
import { ROWS_PER_PAGE_OPTIONS } from "@/shared/constants/enums";
import Select from "primevue/select";

const model = defineModel<number>({ default: 10 });

defineProps<{
  label?: string;
}>();
</script>

<template>
  <div class="table-rows-inline">
    <label v-if="label">{{ label }}</label>
    <Select
      v-model="model"
      :options="[...ROWS_PER_PAGE_OPTIONS]"
      class="!h-[38px] !rounded-xl !bg-[var(--color-background-primary)] !border-[var(--color-border-tertiary)] !text-xs"
      :pt="{
        content: { class: '!p-1' },
        option: { class: '!text-[11px] !py-1.5 !rounded-lg' },
        label: { class: '!flex !items-center !py-0' },
      }"
    />
  </div>
</template>

<style scoped>
:deep(.p-select) {
  min-width: 70px;
}
:deep(.p-select-label) {
  padding: 0 0.75rem;
}
</style>

<script setup lang="ts">
import Select from "primevue/select";
import type { Periodo } from "@/features/dashboard/types/dashboard.types";

const model = defineModel<string>({ required: true });

defineProps<{
  periodos: Periodo[];
}>();
</script>

<template>
  <div class="flex items-center gap-2">
    <label
      class="text-sm font-medium text-[#615d59] dark:text-[#a39e98] whitespace-nowrap"
    >
      Periodo académico
    </label>
    <Select
      v-model="model"
      :options="periodos"
      option-value="id"
      option-label="nombre"
      class="w-56"
      :pt="{
        root: {
          class:
            'bg-white dark:bg-[#1c1c1c] border-[#e2e8f0] dark:border-[#333]',
        },
      }"
    />
  </div>
</template>

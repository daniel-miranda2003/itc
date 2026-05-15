<script setup lang="ts">
export interface CrudSummaryMetric {
  label: string;
  value: string | number;
}

defineProps<{
  metrics: readonly [CrudSummaryMetric, CrudSummaryMetric, CrudSummaryMetric];
}>();
</script>

<template>
  <div class="table-summary-bar">
    <div v-for="(m, idx) in metrics" :key="idx" class="table-summary-card">
      <div class="table-summary-card__value">{{ m.value }}</div>
      <div class="table-summary-card__label">{{ m.label }}</div>
    </div>
  </div>
</template>

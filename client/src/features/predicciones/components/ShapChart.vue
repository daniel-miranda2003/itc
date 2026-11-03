<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import type { EstadisticasMotor } from "@/features/dashboard/types/dashboard.types";
import { NOMBRES_VARIABLES } from "@/features/predicciones/utils/riesgo";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

const props = defineProps<{ stats: EstadisticasMotor | null }>();
const isDark = useDark();

const causas = computed(() => [...(props.stats?.causasPrincipales ?? [])].reverse());

const option = computed(() => ({
  tooltip: {
    trigger: "axis" as const,
    axisPointer: { type: "shadow" as const },
    renderMode: "richText" as const,
    formatter: (params: unknown) => {
      const punto = (params as Array<{ name: string; value: number; dataIndex: number }>)[0];
      const causa = causas.value[punto.dataIndex];
      return `${NOMBRES_VARIABLES[punto.name] ?? punto.name}\nmean(|SHAP value|): ${punto.value.toFixed(4)}\n${causa?.muestras ?? 0} predicciones con explicación`;
    },
  },
  grid: { left: 170, right: 58, top: 15, bottom: 42 },
  xAxis: {
    type: "value" as const,
    name: "Impacto medio absoluto",
    nameLocation: "middle" as const,
    nameGap: 30,
    nameTextStyle: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10 },
    axisLabel: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10, formatter: (value: number) => value.toFixed(2) },
    splitLine: { lineStyle: { color: isDark.value ? "#262626" : "#f3f4f6" } },
  },
  yAxis: {
    type: "category" as const,
    data: causas.value.map((causa) => causa.feature),
    axisLabel: {
      color: isDark.value ? "#d1d5db" : "#374151",
      fontSize: 11,
      formatter: (feature: string) => NOMBRES_VARIABLES[feature] ?? feature,
    },
    axisTick: { show: false },
    axisLine: { show: false },
  },
  series: [{
    type: "bar" as const,
    data: causas.value.map((causa) => ({
      value: causa.contribucion,
      itemStyle: { color: isDark.value ? "#e5e7eb" : "#111827", borderRadius: [0, 4, 4, 0] },
    })),
    barMaxWidth: 15,
    label: {
      show: true,
      position: "right" as const,
      formatter: (params: { value: number }) => params.value.toFixed(3),
      fontSize: 10,
      color: isDark.value ? "#9ca3af" : "#6b7280",
    },
  }],
}));
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Importancia global de variables</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">SHAP Summary · mean(|SHAP value|) sobre la última población evaluada.</p>
      </div>
      <span class="rounded-md bg-gray-100 dark:bg-[#262626] px-2 py-1 text-[10px] font-mono text-gray-500 dark:text-gray-400">14 features</span>
    </div>
    <div v-if="causas.length" class="mt-4 h-[450px]">
      <VChart :option="option" autoresize class="h-full w-full" />
    </div>
    <p v-else class="py-12 text-center text-sm text-gray-400">Sin contribuciones SHAP persistidas para esta corrida.</p>
  </section>
</template>

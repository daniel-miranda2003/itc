<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import type { RazonShap } from "@/features/dashboard/types/dashboard.types";
import { NOMBRES_VARIABLES } from "@/features/predicciones/utils/riesgo";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

const props = defineProps<{ razones: RazonShap[] | null }>();
const isDark = useDark();

const valores = computed(() => [...(props.razones ?? [])]
  .sort((a, b) => Math.abs(a.contribucion) - Math.abs(b.contribucion)));

const option = computed(() => ({
  tooltip: {
    trigger: "axis" as const,
    axisPointer: { type: "shadow" as const },
    renderMode: "richText" as const,
    formatter: (params: unknown) => {
      const punto = (params as Array<{ name: string; value: number }>)[0];
      return `${NOMBRES_VARIABLES[punto.name] ?? punto.name}\nSHAP ${punto.value >= 0 ? "+" : ""}${punto.value.toFixed(4)}\n${punto.value >= 0 ? "Empuja hacia la anomalía" : "Reduce el aislamiento"}`;
    },
  },
  grid: { left: 145, right: 45, top: 10, bottom: 32 },
  xAxis: {
    type: "value" as const,
    axisLabel: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10, formatter: (value: number) => value.toFixed(2) },
    splitLine: { lineStyle: { color: isDark.value ? "#262626" : "#f3f4f6" } },
  },
  yAxis: {
    type: "category" as const,
    data: valores.value.map((razon) => razon.feature),
    axisLabel: {
      color: isDark.value ? "#d1d5db" : "#4b5563",
      fontSize: 10,
      formatter: (feature: string) => NOMBRES_VARIABLES[feature] ?? feature,
    },
    axisTick: { show: false },
    axisLine: { show: false },
  },
  series: [{
    type: "bar" as const,
    data: valores.value.map((razon) => ({
      value: razon.contribucion,
      itemStyle: {
        color: razon.contribucion >= 0 ? "#ef4444" : "#10b981",
        borderRadius: razon.contribucion >= 0 ? [0, 3, 3, 0] : [3, 0, 0, 3],
      },
    })),
    barMaxWidth: 12,
    label: {
      show: true,
      position: "right" as const,
      color: isDark.value ? "#9ca3af" : "#6b7280",
      fontSize: 9,
      formatter: (params: { value: number }) => `${params.value >= 0 ? "+" : ""}${params.value.toFixed(3)}`,
    },
  }],
}));
</script>

<template>
  <div v-if="valores.length" class="h-[430px] w-full">
    <VChart :option="option" autoresize class="h-full w-full" />
  </div>
  <p v-else class="py-10 text-center text-sm text-gray-400">Este registro histórico no contiene contribuciones SHAP.</p>
</template>

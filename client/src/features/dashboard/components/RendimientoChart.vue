<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
} from "echarts/components";
import { useDark } from "@vueuse/core";
import type { DatosRendimientoPorPrograma } from "@/features/dashboard/types/dashboard.types";

use([
  CanvasRenderer,
  BarChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
]);

const props = defineProps<{
  datos: DatosRendimientoPorPrograma[];
}>();

const isDark = useDark();

const sorted = computed(() =>
  [...props.datos].sort((a, b) => b.promedio - a.promedio),
);

const option = computed(() => ({
  tooltip: {
    trigger: "axis" as const,
    axisPointer: { type: "shadow" as const },
    textStyle: { fontSize: 14 },
    formatter: (params: any) => {
      const p = params[0];
      return `<strong class="text-base">${p.name}</strong><br/><span style="font-size:13px">Promedio: <strong>${p.value.toFixed(1)}%</strong><br/>Estudiantes: ${sorted.value[p.dataIndex].totalEstudiantes}</span>`;
    },
  },
  grid: {
    left: "8%",
    right: "6%",
    bottom: "22%",
  },
  xAxis: {
    type: "value" as const,
    min: 0,
    max: 100,
    axisLabel: {
      color: isDark.value ? "#a39e98" : "#615d59",
      fontSize: 11,
      formatter: "{value}%",
    },
    splitLine: { lineStyle: { color: isDark.value ? "#222" : "#f1f5f9" } },
  },
  yAxis: {
    type: "category" as const,
    data: sorted.value.map((d) => d.programa),
    axisLabel: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 11 },
    axisLine: { lineStyle: { color: isDark.value ? "#333" : "#e2e8f0" } },
  },
  series: [
    {
      type: "bar" as const,
      data: sorted.value.map((d, i) => ({
        value: d.promedio,
        itemStyle: {
          color: isDark.value
            ? [
                "#818cf8",
                "#4ade80",
                "#facc15",
                "#f87171",
                "#c084fc",
                "#22d3ee",
              ][i % 6]
            : [
                "#4f46e5",
                "#16a34a",
                "#eab308",
                "#dc2626",
                "#a855f7",
                "#0891b2",
              ][i % 6],
          borderRadius: [0, 4, 4, 0],
        },
      })),
      barMaxWidth: 24,
      label: {
        show: true,
        position: "right" as const,
        formatter: "{c}%",
        fontSize: 11,
        color: isDark.value ? "#a39e98" : "#615d59",
      },
    },
  ],
}));
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col"
  >
    <h3 class="text-base font-semibold text-[#000000f2] dark:text-white mb-4">
      Rendimiento por programa
    </h3>
    <div class="flex-1 min-h-0">
      <VChart
        :option="option"
        autoresize
        style="height: 100%; min-height: 280px"
      />
    </div>
  </div>
</template>

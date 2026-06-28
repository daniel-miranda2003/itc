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
import type { DatosMatriculaPorPeriodo } from "@/features/dashboard/types/dashboard.types";

use([
  CanvasRenderer,
  BarChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
]);

const props = defineProps<{
  datos: DatosMatriculaPorPeriodo[];
}>();

const isDark = useDark();

const option = computed(() => ({
  tooltip: {
    trigger: "axis" as const,
    axisPointer: { type: "shadow" as const },
    textStyle: { fontSize: 14 },
    formatter: (params: any) => {
      const total = params.reduce((s: number, p: any) => s + p.value, 0);
      let html = `<strong class="text-base">${params[0].axisValue}</strong><br/>`;
      params.forEach((p: any) => {
        const pct = total > 0 ? ((p.value / total) * 100).toFixed(1) : "0.0";
        html += `<span style="font-size:13px">${p.marker} ${p.seriesName}: <strong>${p.value}</strong> (${pct}%)</span><br/>`;
      });
      return html;
    },
  },
  legend: {
    data: ["Activas", "Bajas"],
    textStyle: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 12 },
    bottom: 0,
  },
  grid: {
    left: "8%",
    right: "6%",
    bottom: "22%",
  },
  xAxis: {
    type: "category" as const,
    data: props.datos.map((d) => d.periodo),
    axisLabel: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 11 },
    axisLine: { lineStyle: { color: isDark.value ? "#333" : "#e2e8f0" } },
  },
  yAxis: {
    type: "value" as const,
    axisLabel: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 11 },
    splitLine: { lineStyle: { color: isDark.value ? "#222" : "#f1f5f9" } },
  },
  series: [
    {
      name: "Activas",
      type: "bar" as const,
      itemStyle: {
        color: isDark.value ? "#4ade80" : "#16a34a",
        borderRadius: [4, 4, 0, 0],
      },
      data: props.datos.map((d) => d.activas),
    },
    {
      name: "Bajas",
      type: "bar" as const,
      itemStyle: {
        color: isDark.value ? "#f87171" : "#dc2626",
        borderRadius: [4, 4, 0, 0],
      },
      data: props.datos.map((d) => d.bajas),
    },
  ],
}));
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col"
  >
    <h3 class="text-base font-semibold text-[#000000f2] dark:text-white mb-4">
      Matrículas por periodo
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

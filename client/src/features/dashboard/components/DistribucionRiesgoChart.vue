<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart } from "echarts/charts";
import { TooltipComponent, LegendComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import type { DatosRiesgo } from "@/features/dashboard/types/dashboard.types";

use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent]);

const props = defineProps<{
  datos: DatosRiesgo;
}>();

const isDark = useDark();

const option = computed(() => ({
  tooltip: {
    trigger: "item" as const,
    formatter: "{b}: <strong>{c}</strong> ({d}%)",
    textStyle: { fontSize: 14 },
  },
  legend: {
    orient: "vertical" as const,
    right: 10,
    top: "center",
    textStyle: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 12 },
    data: ["Sin riesgo", "En riesgo", "Sin predicción"],
  },
  series: [
    {
      type: "pie" as const,
      radius: ["45%", "70%"],
      center: ["35%", "50%"],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 4,
        borderColor: isDark.value ? "#161616" : "#fff",
        borderWidth: 2,
      },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: "bold" as const },
      },
      data: [
        {
          value: props.datos.sinRiesgo,
          name: "Sin riesgo",
          itemStyle: { color: isDark.value ? "#4ade80" : "#16a34a" },
        },
        {
          value: props.datos.enRiesgo,
          name: "En riesgo",
          itemStyle: { color: isDark.value ? "#f87171" : "#dc2626" },
        },
        {
          value: props.datos.sinPrediccion,
          name: "Sin predicción",
          itemStyle: { color: isDark.value ? "#94a3b8" : "#64748b" },
        },
      ],
    },
  ],
}));
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col"
  >
    <h3 class="text-base font-semibold text-[#000000f2] dark:text-white mb-4">
      Distribución de riesgo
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

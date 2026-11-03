<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart } from "echarts/charts";
import { LegendComponent, TooltipComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import type { EstadisticasMotor, MetricasMotor } from "@/features/dashboard/types/dashboard.types";
import { NIVELES_RIESGO } from "@/features/predicciones/utils/riesgo";

use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent]);

const props = defineProps<{
  stats: EstadisticasMotor | null;
  metricas: MetricasMotor | null;
}>();

const isDark = useDark();
const origen = computed(() => props.stats && props.stats.totalPredicciones > 0
  ? props.stats
  : props.metricas);
const total = computed(() => origen.value?.totalPredicciones ?? 0);
const tasaAlerta = computed(() => total.value > 0
  ? ((props.metricas?.totalAlertas ?? 0) / total.value) * 100
  : 0);

const data = computed(() => NIVELES_RIESGO.map((nivel) => ({
  value: origen.value?.distribucionRiesgo[nivel.key] ?? 0,
  name: nivel.label,
  itemStyle: { color: nivel.color },
})));

const option = computed(() => ({
  tooltip: {
    trigger: "item" as const,
    renderMode: "richText" as const,
    formatter: "{b}: {c} ({d}%)",
  },
  legend: {
    orient: "vertical" as const,
    right: 4,
    top: "center",
    textStyle: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 11 },
    data: NIVELES_RIESGO.map((nivel) => nivel.label),
  },
  series: [{
    type: "pie" as const,
    radius: ["48%", "72%"],
    center: ["34%", "50%"],
    avoidLabelOverlap: true,
    itemStyle: { borderRadius: 4, borderColor: isDark.value ? "#161616" : "#fff", borderWidth: 2 },
    label: { show: false },
    emphasis: { label: { show: true, fontSize: 12, fontWeight: "bold" as const, formatter: "{b}\n{d}%" } },
    data: data.value,
  }],
}));
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm h-full flex flex-col">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Distribución poblacional en 5 niveles</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ total }} predicciones de la última corrida.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold tabular-nums text-red-600 dark:text-red-400">{{ tasaAlerta.toFixed(1) }}%</p>
        <p class="text-[10px] uppercase tracking-wide text-gray-400">Tasa de alerta</p>
      </div>
    </div>
    <div class="flex-1 min-h-[260px] mt-2">
      <VChart :option="option" autoresize class="h-full w-full" />
    </div>
    <div class="grid grid-cols-5 gap-1 pt-3 border-t border-gray-100 dark:border-[#222]">
      <div v-for="nivel in NIVELES_RIESGO" :key="nivel.key" class="text-center">
        <p class="text-sm font-semibold tabular-nums text-gray-900 dark:text-white">{{ origen?.distribucionRiesgo[nivel.key] ?? 0 }}</p>
        <p class="mt-0.5 text-[9px] text-gray-400 truncate">{{ nivel.label }}</p>
      </div>
    </div>
  </section>
</template>

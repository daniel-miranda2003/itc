<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart, BarChart } from "echarts/charts";
import { TooltipComponent, LegendComponent, GridComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import { apiClient } from "@/core/http/axios";

use([CanvasRenderer, PieChart, BarChart, TooltipComponent, LegendComponent, GridComponent]);

const isDark = useDark();
const loading = ref(true);
const error = ref("");
const stats = ref<any>(null);

async function fetchEstadisticas() {
  try {
    const res = await apiClient.get("/dashboard/estadisticas");
    stats.value = res.data.data;
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Error al cargar estadísticas";
  } finally {
    loading.value = false;
  }
}

onMounted(fetchEstadisticas);

const pieOption = computed(() => ({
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
    data: ["Bajo", "Medio", "Alto"],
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
          value: stats.value?.distribucionRiesgo?.bajo ?? 0,
          name: "Bajo",
          itemStyle: { color: isDark.value ? "#4ade80" : "#16a34a" },
        },
        {
          value: stats.value?.distribucionRiesgo?.medio ?? 0,
          name: "Medio",
          itemStyle: { color: isDark.value ? "#facc15" : "#eab308" },
        },
        {
          value: stats.value?.distribucionRiesgo?.alto ?? 0,
          name: "Alto",
          itemStyle: { color: isDark.value ? "#f87171" : "#dc2626" },
        },
      ],
    },
  ],
}));

const barOption = computed(() => {
  const causas = stats.value?.causasPrincipales ?? [];
  return {
    tooltip: {
      trigger: "axis" as const,
      axisPointer: { type: "shadow" as const },
      textStyle: { fontSize: 14 },
      formatter: (params: any) => {
        const p = params[0];
        return `<strong>${p.name}</strong><br/>Contribución: <strong>${(p.value * 100).toFixed(1)}%</strong>`;
      },
    },
    grid: { left: "20%", right: "6%", bottom: "10%" },
    xAxis: {
      type: "value" as const,
      max: 1,
      axisLabel: {
        color: isDark.value ? "#a39e98" : "#615d59",
        fontSize: 11,
        formatter: "{value}%",
      },
      splitLine: { lineStyle: { color: isDark.value ? "#222" : "#f1f5f9" } },
    },
    yAxis: {
      type: "category" as const,
      data: causas.map((c: any) => c.feature),
      axisLabel: { color: isDark.value ? "#a39e98" : "#615d59", fontSize: 11 },
      axisLine: { lineStyle: { color: isDark.value ? "#333" : "#e2e8f0" } },
    },
    series: [
      {
        type: "bar" as const,
        data: causas.map((c: any, i: number) => ({
          value: c.contribucion,
          itemStyle: {
            color: isDark.value
              ? ["#818cf8", "#4ade80", "#facc15", "#f87171", "#c084fc"][i % 5]
              : ["#4f46e5", "#16a34a", "#eab308", "#dc2626", "#a855f7"][i % 5],
            borderRadius: [0, 4, 4, 0],
          },
        })),
        barMaxWidth: 24,
        label: {
          show: true,
          position: "right" as const,
          formatter: (p: any) => `${(p.value * 100).toFixed(1)}%`,
          fontSize: 11,
          color: isDark.value ? "#a39e98" : "#615d59",
        },
      },
    ],
  };
});
</script>

<template>
  <div v-if="loading" class="text-sm text-[#615d59] dark:text-[#a39e98] p-4">Cargando estadísticas...</div>
  <div v-else-if="error" class="text-sm text-red-500 p-4">{{ error }}</div>
  <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-5">
    <div class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col">
      <h3 class="text-base font-semibold text-[#000000f2] dark:text-white mb-1">Distribución de riesgo</h3>
      <p class="text-xs text-[#615d59] dark:text-[#a39e98] mb-4">Total predicciones: {{ stats?.totalPredicciones ?? 0 }}</p>
      <div class="flex-1 min-h-0">
        <VChart :option="pieOption" autoresize style="height: 100%; min-height: 280px" />
      </div>
    </div>
    <div class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col">
      <h3 class="text-base font-semibold text-[#000000f2] dark:text-white mb-4">Causas principales (SHAP)</h3>
      <div class="flex-1 min-h-0">
        <VChart :option="barOption" autoresize style="height: 100%; min-height: 280px" />
      </div>
    </div>
  </div>
</template>

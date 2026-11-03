<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { ScatterChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { useDark } from "@vueuse/core";
import type { PrediccionEstudiante, RazonShap } from "@/features/dashboard/types/dashboard.types";
import { factorPrincipal, NIVELES_RIESGO, nivelRiesgo, NOMBRES_VARIABLES } from "@/features/predicciones/utils/riesgo";

use([CanvasRenderer, ScatterChart, GridComponent, LegendComponent, TooltipComponent]);

const props = defineProps<{ predicciones: PrediccionEstudiante[] }>();
const isDark = useDark();

interface PuntoAnomalia {
  value: [number, number, number];
  nombre: string;
  nivel: string;
  factor: RazonShap | null;
}

const puntos = computed(() => props.predicciones.filter((prediccion) =>
  prediccion.variables?.asistencia_pct !== null
  && prediccion.variables?.asistencia_pct !== undefined
  && prediccion.variables?.promedio_notas !== null
  && prediccion.variables?.promedio_notas !== undefined,
));

const option = computed(() => ({
  tooltip: {
    trigger: "item" as const,
    renderMode: "richText" as const,
    formatter: (params: unknown) => {
      const punto = (params as { data: PuntoAnomalia }).data;
      const factor = punto.factor
        ? `${NOMBRES_VARIABLES[punto.factor.feature] ?? punto.factor.feature} (${punto.factor.contribucion >= 0 ? "+" : ""}${punto.factor.contribucion.toFixed(3)})`
        : "Sin detalle";
      return `${punto.nombre}\n${punto.nivel} · riesgo ${(punto.value[2] * 100).toFixed(1)}%\nAsistencia ${punto.value[0].toFixed(1)}% · Notas ${punto.value[1].toFixed(1)}\nFactor principal: ${factor}`;
    },
  },
  legend: {
    top: 0,
    type: "scroll" as const,
    textStyle: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10 },
    data: NIVELES_RIESGO.map((nivel) => `${nivel.key === "sinRiesgo" || nivel.key === "bajo" ? "Inlier" : "Outlier"} · ${nivel.label}`),
  },
  grid: { left: 52, right: 20, top: 58, bottom: 45 },
  xAxis: {
    type: "value" as const,
    name: "Asistencia (%)",
    nameLocation: "middle" as const,
    nameGap: 30,
    min: 0,
    max: 100,
    axisLabel: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10 },
    nameTextStyle: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 11 },
    splitLine: { lineStyle: { color: isDark.value ? "#262626" : "#f3f4f6" } },
  },
  yAxis: {
    type: "value" as const,
    name: "Promedio de calificaciones",
    nameLocation: "middle" as const,
    nameGap: 38,
    min: 0,
    max: 100,
    axisLabel: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 10 },
    nameTextStyle: { color: isDark.value ? "#9ca3af" : "#6b7280", fontSize: 11 },
    splitLine: { lineStyle: { color: isDark.value ? "#262626" : "#f3f4f6" } },
  },
  series: NIVELES_RIESGO.map((nivel) => ({
    name: `${nivel.key === "sinRiesgo" || nivel.key === "bajo" ? "Inlier" : "Outlier"} · ${nivel.label}`,
    type: "scatter" as const,
    data: puntos.value
      .filter((prediccion) => nivelRiesgo(prediccion.riesgo01).key === nivel.key)
      .map((prediccion): PuntoAnomalia => ({
        value: [
          prediccion.variables!.asistencia_pct!,
          prediccion.variables!.promedio_notas!,
          prediccion.riesgo01,
        ],
        nombre: prediccion.nombreEstudiante,
        nivel: nivelRiesgo(prediccion.riesgo01).label,
        factor: factorPrincipal(prediccion),
      })),
    itemStyle: { color: nivel.color, opacity: 0.78, borderColor: isDark.value ? "#161616" : "#ffffff", borderWidth: 1 },
    symbolSize: (value: [number, number, number]) => 8 + value[2] * 8,
    emphasis: { focus: "series" as const, scale: 1.35 },
  })),
}));
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm h-full">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Mapa de aislamiento de anomalías</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Inliers y outliers sobre asistencia y rendimiento real.</p>
      </div>
      <span class="text-[11px] font-medium tabular-nums text-gray-400">{{ puntos.length }} matrículas</span>
    </div>
    <div v-if="puntos.length" class="mt-4 h-[340px]">
      <VChart :option="option" autoresize class="h-full w-full" />
    </div>
    <div v-else class="mt-4 h-[300px] flex items-center justify-center text-center">
      <p class="max-w-sm text-sm text-gray-400">Ejecute una nueva re-evaluación para visualizar las variables persistidas de asistencia y calificaciones.</p>
    </div>
  </section>
</template>

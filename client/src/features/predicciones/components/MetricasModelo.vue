<script setup lang="ts">
import { computed } from "vue";
import type { MetricasMotor } from "@/features/dashboard/types/dashboard.types";
import { NIVELES_RIESGO } from "@/features/predicciones/utils/riesgo";

const props = defineProps<{ metricas: MetricasMotor | null }>();

const tasaAlerta = computed(() => props.metricas?.totalPredicciones
  ? (props.metricas.totalAlertas / props.metricas.totalPredicciones) * 100
  : 0);

const niveles = computed(() => NIVELES_RIESGO.map((nivel) => {
  const valor = props.metricas?.distribucionRiesgo[nivel.key] ?? 0;
  const porcentaje = props.metricas?.totalPredicciones
    ? (valor / props.metricas.totalPredicciones) * 100
    : 0;
  return { ...nivel, valor, porcentaje };
}));
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm">
    <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Cobertura del modelo</h3>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Población evaluada, segmentación oficial y alertas activas.</p>
    <div v-if="!metricas" class="py-6 text-center text-sm text-gray-400">Sin datos para analizar.</div>
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="rounded-xl border border-gray-100 dark:border-[#222] bg-gray-50/60 dark:bg-white/[0.02] p-4">
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400">Tasa de alertas activas</p>
        <p class="mt-1 text-3xl font-semibold tabular-nums text-gray-900 dark:text-white">{{ tasaAlerta.toFixed(1) }}<span class="text-sm font-medium text-gray-400">%</span></p>
        <div class="mt-3 h-2 rounded-full bg-gray-200 dark:bg-[#2a2a2a] overflow-hidden">
          <div class="h-full rounded-full bg-red-500" :style="{ width: `${Math.min(100, tasaAlerta)}%` }" />
        </div>
        <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">{{ metricas.totalAlertas }} de {{ metricas.totalPredicciones }} evaluados superaron el umbral configurado.</p>
      </div>
      <div class="lg:col-span-2">
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400">Conteo y porcentaje por nivel</p>
        <ul class="mt-2 divide-y divide-gray-100 dark:divide-[#222] border-t border-gray-100 dark:border-[#222]">
          <li v-for="nivel in niveles" :key="nivel.key" class="grid grid-cols-[1fr_auto_auto] items-center gap-5 py-2.5">
            <span class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: nivel.color }" />
              {{ nivel.label }}
            </span>
            <span class="text-sm font-semibold tabular-nums text-gray-900 dark:text-white">{{ nivel.valor }}</span>
            <span class="w-14 text-right text-xs tabular-nums text-gray-400">{{ nivel.porcentaje.toFixed(1) }}%</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

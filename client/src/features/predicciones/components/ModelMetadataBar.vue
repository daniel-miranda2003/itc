<script setup lang="ts">
import Button from "primevue/button";
import { Activity, Clock3, DatabaseZap, Download, Play, Sigma } from "lucide-vue-next";
import type { MetricasMotor } from "@/features/dashboard/types/dashboard.types";
import { formatoFecha } from "@/features/predicciones/utils/riesgo";

defineProps<{
  metricas: MetricasMotor | null;
  ejecutando: boolean;
  exportando: boolean;
  puedeEjecutar: boolean;
  hayAlertas: boolean;
}>();

const emit = defineEmits<{
  reevaluar: [];
  exportar: [];
}>();
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] shadow-sm overflow-hidden">
    <div class="flex items-center justify-between gap-4 px-5 py-3 border-b border-gray-100 dark:border-[#222]">
      <div class="flex items-center gap-2 min-w-0">
        <Activity class="w-4 h-4 text-emerald-500 shrink-0" />
        <h2 class="text-xs font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">Telemetría del motor predictivo</h2>
        <span class="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {{ metricas?.modeloVersion ?? "Sin ejecución registrada" }}
        </span>
      </div>
      <span class="text-[11px] text-gray-400 shrink-0">Actualización automática</span>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 divide-y md:divide-y-0 divide-x divide-gray-100 dark:divide-[#222]">
      <div class="px-5 py-4">
        <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Algoritmo</p>
        <p class="mt-1.5 text-xs font-semibold text-gray-900 dark:text-white">Isolation Forest</p>
        <p class="mt-0.5 text-[11px] text-gray-500">{{ metricas?.nEstimators ?? 100 }} árboles de aislamiento</p>
      </div>
      <div class="px-5 py-4">
        <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Contaminación α</p>
        <p class="mt-1.5 text-sm font-semibold tabular-nums text-gray-900 dark:text-white">
          {{ metricas?.contaminacion !== null && metricas?.contaminacion !== undefined ? `${(metricas.contaminacion * 100).toFixed(0)}%` : "—" }}
          <span class="text-xs font-mono font-normal text-gray-400">({{ metricas?.contaminacion?.toFixed(2) ?? "—" }})</span>
        </p>
      </div>
      <div class="px-5 py-4">
        <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Umbral de decisión</p>
        <p class="mt-1.5 text-sm font-semibold tabular-nums text-gray-900 dark:text-white">{{ metricas?.umbral?.toFixed(2) ?? "—" }}</p>
      </div>
      <div class="px-5 py-4">
        <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Vector de entrada</p>
        <p class="mt-1.5 text-xs font-semibold text-gray-900 dark:text-white">{{ metricas?.totalVariables ?? 14 }} variables</p>
        <p class="mt-0.5 text-[11px] text-gray-400">multidimensionales</p>
      </div>
      <div class="px-5 py-4 col-span-2 md:col-span-2 xl:col-span-1">
        <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Inferencia / sincronización</p>
        <p class="mt-1.5 flex items-center gap-1.5 text-xs font-semibold tabular-nums text-gray-900 dark:text-white">
          <Clock3 class="w-3.5 h-3.5 text-gray-400" />
          {{ metricas?.duracionInferencia !== null && metricas?.duracionInferencia !== undefined ? `${metricas.duracionInferencia.toFixed(2)} s` : "—" }}
        </p>
        <p class="mt-0.5 text-[11px] text-gray-400 truncate" :title="formatoFecha(metricas?.sincronizadoEn ?? null)">
          {{ formatoFecha(metricas?.sincronizadoEn ?? null) }}
        </p>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3 border-t border-gray-100 dark:border-[#222] bg-gray-50/50 dark:bg-white/[0.01]">
      <p class="flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
        <DatabaseZap class="w-3.5 h-3.5" />
        La información se guarda automáticamente al finalizar cada análisis
      </p>
      <div class="flex flex-col sm:flex-row gap-2">
        <Button
          label="Exportar Reporte Crítico (PDF)"
          severity="secondary"
          outlined
          :loading="exportando"
          :disabled="!hayAlertas"
          @click="emit('exportar')"
          class="!rounded-lg !px-3 !py-2 !text-[11px] !font-semibold"
        >
          <template #icon><Download class="w-3.5 h-3.5 mr-1.5" /></template>
        </Button>
        <Button
          label="Ejecutar Re-evaluación Predictiva"
          :loading="ejecutando"
          :disabled="!puedeEjecutar"
          @click="emit('reevaluar')"
          class="!rounded-lg !px-3 !py-2 !text-[11px] !font-semibold !bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none"
        >
          <template #icon><Play v-if="!ejecutando" class="w-3.5 h-3.5 mr-1.5" /><Sigma v-else class="w-3.5 h-3.5 mr-1.5" /></template>
        </Button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Skeleton from "primevue/skeleton";
import type { AlertaDesercion } from "@/features/dashboard/types/dashboard.types";

const props = withDefaults(
  defineProps<{
    alertas: AlertaDesercion[];
    cargando?: boolean;
    ahora?: number;
  }>(),
  { cargando: false, ahora: 0 },
);

function tiempoRelativo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutos = Math.floor(diff / 60000);
  if (minutos < 1) return "Ahora";
  if (minutos < 60) return `Hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `Hace ${horas}h`;
  const dias = Math.floor(horas / 24);
  if (dias < 30) return `Hace ${dias}d`;
  const meses = Math.floor(dias / 30);
  return `Hace ${meses}mes`;
}

function nivelRiesgo(pct: number): { clase: string; etiqueta: string } {
  if (pct >= 0.7)
    return {
      clase: "bg-red-50 text-red-700 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
      etiqueta: "Crítico",
    };
  if (pct >= 0.4)
    return {
      clase:
        "bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
      etiqueta: "Alto",
    };
  return {
    clase:
      "bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    etiqueta: "Moderado",
  };
}

const visible = computed(() => props.alertas.slice(0, 5));
</script>

<template>
  <div
    class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm h-full flex flex-col"
  >
    <div class="flex items-center justify-between mb-1">
      <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
        Alertas recientes
      </h3>
      <span class="hidden">{{ props.ahora }}</span>
    </div>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
      Casos que superaron el umbral de riesgo.
    </p>

    <Skeleton v-if="cargando" class="h-40 w-full" />

    <div
      v-else-if="visible.length === 0"
      class="text-sm text-gray-400 text-center py-8"
    >
      No hay alertas activas.
    </div>

    <ul v-else class="divide-y divide-gray-100 dark:divide-[#222] border-t border-gray-100 dark:border-[#222]">
      <li
        v-for="alerta in visible"
        :key="alerta.id"
        class="flex items-center gap-3 py-3"
      >
        <div class="flex-1 min-w-0">
          <p
            class="text-sm font-medium text-gray-900 dark:text-white truncate"
          >
            {{ alerta.nombreEstudiante }}
          </p>
          <p class="text-xs text-gray-400 truncate">
            {{ alerta.curso }} — {{ alerta.paralelo }}
          </p>
        </div>
        <div class="flex flex-col items-end gap-1 flex-shrink-0">
          <span
            class="text-[11px] font-semibold px-2 py-0.5 rounded-md"
            :class="nivelRiesgo(alerta.riesgo01).clase"
          >
            {{ nivelRiesgo(alerta.riesgo01).etiqueta }}
          </span>
          <span class="text-[11px] text-gray-400">{{
            tiempoRelativo(alerta.creadoEn)
          }}</span>
        </div>
      </li>
    </ul>
  </div>
</template>

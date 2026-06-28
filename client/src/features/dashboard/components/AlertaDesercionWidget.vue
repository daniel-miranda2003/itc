<script setup lang="ts">
import { computed } from "vue";
import { IconAlertTriangle, IconUser } from "@tabler/icons-vue";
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
      clase: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
      etiqueta: "Crítico",
    };
  if (pct >= 0.4)
    return {
      clase:
        "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
      etiqueta: "Alto",
    };
  return {
    clase:
      "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
    etiqueta: "Moderado",
  };
}

const visible = computed(() => props.alertas.slice(0, 5));
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col"
  >
    <div class="flex items-center gap-2 mb-4">
      <IconAlertTriangle :size="20" class="text-amber-500" />
      <h3 class="text-base font-semibold text-[#000000f2] dark:text-white">
        Alertas de deserción
      </h3>
      <span class="hidden">{{ props.ahora }}</span>
    </div>

    <Skeleton v-if="cargando" class="h-40 w-full" />

    <div
      v-else-if="visible.length === 0"
      class="text-sm text-[#a39e98] text-center py-8"
    >
      No hay alertas activas
    </div>

    <ul v-else class="space-y-3">
      <li
        v-for="alerta in visible"
        :key="alerta.id"
        class="flex items-center gap-3 p-2 rounded-lg hover:bg-[#f8fafc] dark:hover:bg-[#1c1c1c] transition-colors"
      >
        <div class="rounded-full bg-[#f1f5f9] dark:bg-[#222] p-2 flex-shrink-0">
          <IconUser :size="16" class="text-[#615d59] dark:text-[#a39e98]" />
        </div>
        <div class="flex-1 min-w-0">
          <p
            class="text-sm font-medium text-[#000000f2] dark:text-white truncate"
          >
            {{ alerta.nombreEstudiante }}
          </p>
          <p class="text-xs text-[#a39e98] truncate">
            {{ alerta.curso }} — {{ alerta.paralelo }}
          </p>
        </div>
        <div class="flex flex-col items-end gap-1 flex-shrink-0">
          <span
            class="text-xs font-medium px-2 py-0.5 rounded-full"
            :class="nivelRiesgo(alerta.riesgo01).clase"
          >
            {{ nivelRiesgo(alerta.riesgo01).etiqueta }}
          </span>
          <span class="text-xs text-[#a39e98]">{{
            tiempoRelativo(alerta.creadoEn)
          }}</span>
        </div>
      </li>
    </ul>
  </div>
</template>

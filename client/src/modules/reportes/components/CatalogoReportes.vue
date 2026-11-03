<script setup lang="ts">
import { useRouter } from "vue-router";
import {
  Users,
  CalendarCheck,
  GraduationCap,
  BookUser,
  BarChart3,
  ChevronRight,
} from "lucide-vue-next";
import { CATALOGO_REPORTES } from "@/modules/reportes/types/reportes.types";
import type { CatalogoReporteItem } from "@/modules/reportes/types/reportes.types";

const router = useRouter();

const iconMap: Record<string, typeof Users> = {
  Users,
  CalendarCheck,
  GraduationCap,
  BookUser,
  BarChart3,
};

const formatosMap: Record<string, string> = {
  MATRICULADOS_POR_CURSO: "PDF · Excel · Word",
  ASISTENCIA_CONSOLIDADA: "PDF · Excel · Word",
  CALIFICACIONES_FINALES: "PDF · Excel · Word",
  DOCENTES_POR_PERIODO: "PDF · Excel · Word",
  RESUMEN_EJECUTIVO_GESTION: "PDF",
};

function irAReporte(item: CatalogoReporteItem) {
  router.push({
    name: "reporte-gestion",
    params: { tipo: item.tipo.toLowerCase().replace(/_/g, "-") },
  });
}

function codigoReporte(index: number): string {
  return `R-${String(index + 1).padStart(2, "0")}`;
}
</script>

<template>
  <div>
    <div
      class="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-[#262626] bg-gray-50/60 dark:bg-white/[0.02]"
    >
      <span class="text-xs font-medium text-gray-500 dark:text-gray-400">
        Documento
      </span>
      <span class="text-xs text-gray-400 dark:text-gray-500">
        {{ CATALOGO_REPORTES.length }} disponibles
      </span>
    </div>

    <ul class="divide-y divide-gray-200 dark:divide-[#262626]">
      <li v-for="(item, index) in CATALOGO_REPORTES" :key="item.tipo">
        <button
          type="button"
          class="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.03] focus:outline-none focus-visible:bg-gray-50 dark:focus-visible:bg-white/[0.04]"
          @click="irAReporte(item)"
        >
          <span
            class="hidden sm:block w-8 shrink-0 text-xs tabular-nums text-gray-400 dark:text-gray-500"
          >
            {{ codigoReporte(index) }}
          </span>

          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#222]"
          >
            <component
              :is="iconMap[item.icono]"
              class="h-[18px] w-[18px] text-gray-600 dark:text-gray-300"
            />
          </span>

          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                class="text-sm font-semibold text-gray-900 dark:text-white"
              >
                {{ item.titulo }}
              </span>
              <span
                class="rounded bg-gray-100 dark:bg-[#262626] px-1.5 py-0.5 text-[11px] font-medium text-gray-500 dark:text-gray-400"
              >
                {{ formatosMap[item.tipo] }}
              </span>
            </span>
            <span
              class="mt-0.5 block truncate text-sm text-gray-500 dark:text-gray-400"
            >
              {{ item.descripcion }}
            </span>
          </span>

          <span class="flex shrink-0 items-center gap-1">
            <span
              class="hidden sm:inline text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Abrir
            </span>
            <ChevronRight
              class="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

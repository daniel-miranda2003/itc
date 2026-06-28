<script setup lang="ts">
import { useRouter } from "vue-router";
import {
  Users,
  CalendarCheck,
  GraduationCap,
  BookUser,
  BarChart3,
  ArrowRight,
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

function irAReporte(item: CatalogoReporteItem) {
  router.push({
    name: "reporte-gestion",
    params: { tipo: item.tipo.toLowerCase().replace(/_/g, "-") },
  });
}
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
    <div
      v-for="item in CATALOGO_REPORTES"
      :key="item.tipo"
      class="group relative rounded-xl border border-gray-100 dark:border-[#262626] p-5 transition-all duration-200 cursor-pointer flex flex-col bg-white dark:bg-[#1a1a1a] hover:border-gray-200 dark:hover:border-[#333] hover:shadow-md"
      @click="irAReporte(item)"
    >
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20"
      >
        <component
          :is="iconMap[item.icono]"
          class="w-5 h-5 text-primary-600 dark:text-primary-400"
        />
      </div>

      <h3
        class="text-sm font-black mb-1.5 text-gray-900 dark:text-white tracking-tight"
      >
        {{ item.titulo }}
      </h3>
      <p
        class="text-xs leading-relaxed mb-5 text-gray-500 dark:text-gray-400 flex-1"
      >
        {{ item.descripcion }}
      </p>

      <button
        class="flex items-center gap-2 self-start px-4 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
      >
        Generar Reporte
        <ArrowRight
          class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
        />
      </button>
    </div>
  </div>
</template>

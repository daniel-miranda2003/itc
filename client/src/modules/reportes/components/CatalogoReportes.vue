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

const colorMap: Record<string, { card: string; icon: string; btn: string }> = {
  blue: {
    card: "hover:border-blue-500/50 hover:shadow-blue-500/10",
    icon: "bg-blue-500/15 text-blue-400",
    btn: "bg-blue-500 hover:bg-blue-400",
  },
  emerald: {
    card: "hover:border-emerald-500/50 hover:shadow-emerald-500/10",
    icon: "bg-emerald-500/15 text-emerald-400",
    btn: "bg-emerald-500 hover:bg-emerald-400",
  },
  violet: {
    card: "hover:border-violet-500/50 hover:shadow-violet-500/10",
    icon: "bg-violet-500/15 text-violet-400",
    btn: "bg-violet-500 hover:bg-violet-400",
  },
  amber: {
    card: "hover:border-amber-500/50 hover:shadow-amber-500/10",
    icon: "bg-amber-500/15 text-amber-400",
    btn: "bg-amber-500 hover:bg-amber-400",
  },
  rose: {
    card: "hover:border-rose-500/50 hover:shadow-rose-500/10",
    icon: "bg-rose-500/15 text-rose-400",
    btn: "bg-rose-500 hover:bg-rose-400",
  },
};

function irAReporte(item: CatalogoReporteItem) {
  router.push({ name: "reporte-gestion", params: { tipo: item.tipo } });
}
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
    <div
      v-for="item in CATALOGO_REPORTES"
      :key="item.tipo"
      :class="[
        'group relative rounded-2xl border p-6 transition-all duration-300 cursor-pointer',
        'hover:-translate-y-1 hover:shadow-2xl',
        'bg-white dark:bg-[#1a1a1a]',
        'border-gray-100 dark:border-[#262626]',
        colorMap[item.color]?.card,
      ]"
      @click="irAReporte(item)"
    >
      <div
        :class="['w-14 h-14 rounded-xl flex items-center justify-center mb-4', colorMap[item.color]?.icon]"
      >
        <component :is="iconMap[item.icono]" class="w-7 h-7" />
      </div>

      <h3 class="text-lg font-bold mb-2 text-gray-900 dark:text-white tracking-tight">
        {{ item.titulo }}
      </h3>
      <p class="text-sm leading-relaxed mb-6 text-gray-500 dark:text-gray-400">
        {{ item.descripcion }}
      </p>

      <button
        :class="['flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all', colorMap[item.color]?.btn]"
      >
        Generar Reporte
        <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  </div>
</template>


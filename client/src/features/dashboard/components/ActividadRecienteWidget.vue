<script setup lang="ts">
import {
  IconUserPlus,
  IconEdit,
  IconTrash,
  IconLogin,
  IconLogout,
  IconFileText,
} from "@tabler/icons-vue";
import Skeleton from "primevue/skeleton";
import type { EventoAuditoria } from "@/features/dashboard/types/dashboard.types";

const props = withDefaults(
  defineProps<{
    eventos: EventoAuditoria[];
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

function iconoParaAccion(metodo: string, accion: string | null) {
  const a = (accion || metodo || "").toLowerCase();
  if (a.includes("crear") || a.includes("registro") || a.includes("post"))
    return IconUserPlus;
  if (a.includes("editar") || a.includes("actualizar") || a.includes("put"))
    return IconEdit;
  if (a.includes("eliminar") || a.includes("delete")) return IconTrash;
  if (a.includes("login") || a.includes("inicio_sesion")) return IconLogin;
  if (a.includes("logout") || a.includes("cierre_sesion")) return IconLogout;
  return IconFileText;
}

function colorParaAccion(metodo: string, accion: string | null) {
  const a = (accion || metodo || "").toLowerCase();
  if (a.includes("crear") || a.includes("registro") || a.includes("post"))
    return "text-green-600 dark:text-green-400";
  if (a.includes("editar") || a.includes("actualizar") || a.includes("put"))
    return "text-blue-600 dark:text-blue-400";
  if (a.includes("eliminar") || a.includes("delete"))
    return "text-red-600 dark:text-red-400";
  if (a.includes("login") || a.includes("inicio_sesion"))
    return "text-emerald-600 dark:text-emerald-400";
  if (a.includes("logout") || a.includes("cierre_sesion"))
    return "text-orange-600 dark:text-orange-400";
  return "text-[#615d59] dark:text-[#a39e98]";
}

const visible = props.eventos.slice(0, 8);
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 h-full flex flex-col"
  >
    <div class="flex items-center gap-2 mb-4">
      <IconFileText :size="20" class="text-[#615d59] dark:text-[#a39e98]" />
      <h3 class="text-base font-semibold text-[#000000f2] dark:text-white">
        Actividad reciente
      </h3>
      <span class="hidden">{{ props.ahora }}</span>
    </div>

    <Skeleton v-if="cargando" class="h-40 w-full" />

    <div
      v-else-if="visible.length === 0"
      class="text-sm text-[#a39e98] text-center py-8"
    >
      Sin actividad reciente
    </div>

    <ul v-else class="space-y-2">
      <li
        v-for="evento in visible"
        :key="evento.id"
        class="flex items-center gap-3 p-2 rounded-lg hover:bg-[#f8fafc] dark:hover:bg-[#1c1c1c] transition-colors"
      >
        <div class="rounded-full bg-[#f1f5f9] dark:bg-[#222] p-2 flex-shrink-0">
          <component
            :is="iconoParaAccion(evento.metodo, evento.accion)"
            :size="16"
            :class="colorParaAccion(evento.metodo, evento.accion)"
          />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm text-[#000000f2] dark:text-white truncate">
            {{ evento.nombreUsuario || "Sistema" }}
          </p>
          <p class="text-xs text-[#a39e98] truncate capitalize">
            {{ evento.accion || evento.metodo }}
          </p>
        </div>
        <span class="text-xs text-[#a39e98] flex-shrink-0">{{
          tiempoRelativo(evento.creadoEn)
        }}</span>
      </li>
    </ul>
  </div>
</template>

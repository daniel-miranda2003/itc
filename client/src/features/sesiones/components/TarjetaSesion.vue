<script setup lang="ts">
import {
  IconUser,
  IconDeviceLaptop,
  IconWorld,
  IconClock,
} from "@tabler/icons-vue";
import Tag from "primevue/tag";
import Button from "primevue/button";
import { tiempoRelativo, duracionFormateada } from "@/shared/utils/fecha";
import type { Sesion } from "@/features/sesiones/types/sesion.types";

const props = defineProps<{
  sesion: Sesion;
}>();

const emit = defineEmits<{
  verDetalle: [id: string];
  finalizar: [sesion: Sesion];
}>();

function extraerNavegador(ua: string | null): string {
  if (!ua) return "Desconocido";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Edge")) return "Edge";
  return "Otro";
}

function extraerSO(ua: string | null): string {
  if (!ua) return "—";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Linux")) return "Linux";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iOS")) return "iOS";
  return "—";
}
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
  >
    <div class="flex items-center gap-3 mb-3">
      <div class="rounded-full bg-[#f1f5f9] dark:bg-[#222] p-2.5 flex-shrink-0">
        <IconUser :size="20" class="text-[#615d59] dark:text-[#a39e98]" />
      </div>
      <div class="flex-1 min-w-0">
        <p
          class="text-sm font-medium text-[#000000f2] dark:text-white truncate"
        >
          {{ sesion.usuario?.nombreUsuario || "—" }}
        </p>
        <p class="text-xs text-[#a39e98] truncate">
          {{ sesion.usuario?.correo || "" }}
        </p>
      </div>
      <Tag
        :value="sesion.finalizadaEn ? 'Finalizada' : 'Activa'"
        :severity="sesion.finalizadaEn ? 'secondary' : 'success'"
      />
    </div>

    <div class="space-y-1.5 text-xs text-[#615d59] dark:text-[#a39e98]">
      <div class="flex items-center gap-2">
        <IconWorld :size="14" />
        <span class="font-mono">{{ sesion.ip || "—" }}</span>
      </div>
      <div class="flex items-center gap-2">
        <IconClock :size="14" />
        <span
          >{{ tiempoRelativo(sesion.iniciadaEn) }} ·
          {{ duracionFormateada(sesion.iniciadaEn, sesion.finalizadaEn) }}</span
        >
      </div>
      <div class="flex items-center gap-2" v-if="sesion.agenteUsuario">
        <IconDeviceLaptop :size="14" />
        <span
          >{{ extraerNavegador(sesion.agenteUsuario) }} ·
          {{ extraerSO(sesion.agenteUsuario) }}</span
        >
      </div>
    </div>

    <div
      class="flex gap-2 mt-3 pt-3 border-t border-[#f1f5f9] dark:border-[#1c1c1c]"
    >
      <Button
        icon="pi pi-eye"
        severity="secondary"
        variant="text"
        size="small"
        label="Detalle"
        @click="emit('verDetalle', sesion.id)"
      />
      <Button
        v-if="!sesion.finalizadaEn"
        icon="pi pi-times"
        severity="danger"
        variant="text"
        size="small"
        label="Finalizar"
        @click="emit('finalizar', sesion)"
      />
    </div>
  </div>
</template>

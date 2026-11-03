<script setup lang="ts">
import {
  IconActivity,
  IconRoute,
  IconWorld,
  IconClock,
} from "@tabler/icons-vue";
import Tag from "primevue/tag";
import Button from "primevue/button";
import { tiempoRelativo } from "@/shared/utils/fecha";
import { describeAccion } from "@/shared/utils/describeAccion";
import type { EventoAuditoria } from "@/features/auditoria/types/auditoria.types";

const props = defineProps<{
  evento: EventoAuditoria;
}>();

const emit = defineEmits<{
  verDetalle: [id: string];
}>();

function severidadMetodo(metodo: string) {
  const m = (metodo || "").toUpperCase();
  if (m === "POST") return "success";
  if (m === "PUT") return "info";
  if (m === "DELETE") return "danger";
  return "secondary";
}

function metodoTag(): string {
  return (props.evento.metodo || "GET").toUpperCase();
}
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
  >
    <div class="flex items-center gap-3 mb-3">
      <div class="rounded-full bg-[#f1f5f9] dark:bg-[#222] p-2.5 flex-shrink-0">
        <IconActivity :size="20" class="text-[#615d59] dark:text-[#a39e98]" />
      </div>
      <div class="flex-1 min-w-0">
        <p
          class="text-sm font-medium text-[#000000f2] dark:text-white truncate"
          :title="evento.accion || 'Sin acción'"
        >
          {{ describeAccion(evento.accion, evento.metodo) }}
        </p>
        <p class="text-xs text-[#a39e98] truncate">
          {{ evento.usuario?.nombreUsuario || "Sistema" }}
        </p>
      </div>
      <Tag
        :value="metodoTag()"
        :severity="severidadMetodo(evento.metodo)"
        class="!text-[10px] !font-bold shrink-0"
      />
    </div>

    <div class="space-y-1.5 text-xs text-[#615d59] dark:text-[#a39e98]">
      <div class="flex items-center gap-2">
        <IconRoute :size="14" class="shrink-0" />
        <span class="font-mono truncate" :title="evento.ruta">
          {{ evento.ruta }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <IconWorld :size="14" class="shrink-0" />
        <span class="font-mono">{{ evento.ip || "—" }}</span>
      </div>
      <div class="flex items-center gap-2">
        <IconClock :size="14" class="shrink-0" />
        <span>{{ tiempoRelativo(evento.creadoEn) }}</span>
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
        @click="emit('verDetalle', evento.id)"
      />
    </div>
  </div>
</template>

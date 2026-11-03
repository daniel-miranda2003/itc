<script setup lang="ts">
import { computed } from "vue";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import { formatDateTime } from "@/shared/utils/date";
import { describeAccion } from "@/shared/utils/describeAccion";
import type { EventoAuditoria } from "@/features/auditoria/types/auditoria.types";

const props = defineProps<{
  visible: boolean;
  evento: EventoAuditoria | null;
}>();

const emit = defineEmits<{
  "update:visible": [value: boolean];
}>();

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit("update:visible", val),
});

function severidadMetodo(metodo: string) {
  const m = metodo.toUpperCase();
  if (m === "POST") return "success";
  if (m === "PUT") return "info";
  if (m === "DELETE") return "danger";
  return "secondary";
}

function formatearCarga(carga: Record<string, unknown> | null): string {
  if (!carga) return "Sin datos";
  return JSON.stringify(carga, null, 2);
}
</script>

<template>
  <Dialog
    v-model:visible="visibleModel"
    modal
    header="Detalle del evento"
    class="w-full max-w-2xl"
  >
    <div v-if="evento" class="space-y-4">
      <div class="flex items-center gap-3">
        <Tag
          :value="evento.metodo"
          :severity="severidadMetodo(evento.metodo)"
        />
        <span
          class="text-sm font-medium text-[#000000f2] dark:text-white"
          :title="evento.accion || ''"
          >{{ describeAccion(evento.accion, evento.metodo) }}</span
        >
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Ruta</p>
          <p class="text-sm text-[#000000f2] dark:text-white font-mono">
            {{ evento.ruta }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Fecha</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{ formatDateTime(evento.creadoEn) }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Usuario</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{ evento.usuario?.nombreUsuario || "Sistema" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Correo</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{ evento.usuario?.correo || "—" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">IP</p>
          <p class="text-sm text-[#000000f2] dark:text-white font-mono">
            {{ evento.ip || "—" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">User Agent</p>
          <p
            class="text-sm text-[#000000f2] dark:text-white truncate"
            :title="evento.agenteUsuario || ''"
          >
            {{ evento.agenteUsuario || "—" }}
          </p>
        </div>
      </div>

      <div>
        <p class="text-xs text-[#a39e98] mb-1">Carga útil</p>
        <pre
          class="text-xs text-[#000000f2] dark:text-white bg-[#f8fafc] dark:bg-[#1c1c1c] p-3 rounded-lg overflow-x-auto max-h-48"
          >{{ formatearCarga(evento.carga) }}</pre
        >
      </div>
    </div>
  </Dialog>
</template>

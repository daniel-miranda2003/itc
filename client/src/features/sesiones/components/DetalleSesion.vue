<script setup lang="ts">
import { computed } from "vue";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Avatar from "primevue/avatar";
import { formatDateTime } from "@/shared/utils/date";
import { duracionFormateada } from "@/shared/utils/fecha";
import type { Sesion } from "@/features/sesiones/types/sesion.types";

const props = defineProps<{
  visible: boolean;
  sesion: Sesion | null;
}>();

const emit = defineEmits<{
  "update:visible": [value: boolean];
}>();

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit("update:visible", val),
});
</script>

<template>
  <Dialog
    v-model:visible="visibleModel"
    modal
    header="Detalle de sesión"
    class="w-full max-w-lg"
  >
    <div v-if="sesion" class="space-y-5">
      <div class="flex items-center gap-4">
        <Avatar
          :label="sesion.usuario?.nombreUsuario?.charAt(0).toUpperCase() || '?'"
          class="!bg-[#f1f5f9] dark:!bg-[#222] !text-[#000000f2] dark:!text-white"
          size="large"
          shape="circle"
        />
        <div>
          <p class="text-sm font-medium text-[#000000f2] dark:text-white">
            {{ sesion.usuario?.nombreUsuario || "—" }}
          </p>
          <p class="text-xs text-[#a39e98]">{{ sesion.usuario?.correo }}</p>
          <p
            v-if="'roles' in (sesion.usuario || {})"
            class="text-xs text-[#a39e98]"
          >
            {{ (sesion.usuario as any).roles?.nombre || "" }}
          </p>
        </div>
        <div class="ml-auto">
          <Tag
            :value="sesion.finalizadaEn ? 'Finalizada' : 'Activa'"
            :severity="sesion.finalizadaEn ? 'secondary' : 'success'"
          />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Iniciada</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{ formatDateTime(sesion.iniciadaEn) }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Finalizada</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{
              sesion.finalizadaEn ? formatDateTime(sesion.finalizadaEn) : "—"
            }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">Duración</p>
          <p class="text-sm text-[#000000f2] dark:text-white">
            {{ duracionFormateada(sesion.iniciadaEn, sesion.finalizadaEn) }}
          </p>
        </div>
        <div>
          <p class="text-xs text-[#a39e98] mb-1">IP</p>
          <p class="text-sm text-[#000000f2] dark:text-white font-mono">
            {{ sesion.ip || "—" }}
          </p>
        </div>
        <div class="col-span-2">
          <p class="text-xs text-[#a39e98] mb-1">User Agent</p>
          <p class="text-sm text-[#000000f2] dark:text-white break-all">
            {{ sesion.agenteUsuario || "—" }}
          </p>
        </div>
      </div>
    </div>
  </Dialog>
</template>

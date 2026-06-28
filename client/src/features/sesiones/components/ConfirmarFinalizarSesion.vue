<script setup lang="ts">
import { computed } from "vue";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import { formatDateTime } from "@/shared/utils/date";
import type { Sesion } from "@/features/sesiones/types/sesion.types";

const props = defineProps<{
  visible: boolean;
  sesion: Sesion | null;
}>();

const emit = defineEmits<{
  confirmar: [];
  cancelar: [];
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
    header="Finalizar sesión"
    class="w-full max-w-sm"
  >
    <div v-if="sesion" class="space-y-4">
      <p class="text-sm text-[#615d59] dark:text-[#a39e98]">
        ¿Estás seguro de finalizar la sesión de
        <strong class="text-[#000000f2] dark:text-white">{{
          sesion.usuario?.nombreUsuario
        }}</strong
        >?
      </p>
      <p class="text-xs text-[#a39e98]">
        IP: {{ sesion.ip || "—" }} · Iniciada:
        {{ formatDateTime(sesion.iniciadaEn) }}
      </p>

      <div class="flex justify-end gap-2">
        <Button
          label="Cancelar"
          severity="secondary"
          variant="outlined"
          @click="emit('cancelar')"
        />
        <Button
          label="Finalizar"
          icon="pi pi-times"
          severity="danger"
          @click="emit('confirmar')"
        />
      </div>
    </div>
  </Dialog>
</template>

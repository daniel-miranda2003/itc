<script setup lang="ts">
import Skeleton from "primevue/skeleton";
import TarjetaSesion from "@/features/sesiones/components/TarjetaSesion.vue";
import type { Sesion } from "@/features/sesiones/types/sesion.types";

defineProps<{
  sesiones: Sesion[];
  cargando?: boolean;
}>();

const emit = defineEmits<{
  verDetalle: [id: string];
  finalizar: [sesion: Sesion];
}>();
</script>

<template>
  <Skeleton v-if="cargando" class="h-48 w-full" />

  <div
    v-else-if="sesiones.length === 0"
    class="text-sm text-[#a39e98] text-center py-12"
  >
    No se encontraron sesiones
  </div>

  <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <TarjetaSesion
      v-for="sesion in sesiones"
      :key="sesion.id"
      :sesion="sesion"
      @ver-detalle="emit('verDetalle', $event)"
      @finalizar="emit('finalizar', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import Button from "primevue/button";
const route = useRoute();
const router = useRouter();
const title = (route.meta?.title as string) || "Próximamente";
</script>

<template>
  <div
    class="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center gap-6"
  >
    <div
      class="w-20 h-20 rounded-full bg-[var(--p-primary-900)]/10 dark:bg-[var(--p-primary-400)]/10 flex items-center justify-center"
    >
      <span
        class="text-3xl font-black text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]"
      >
        {{ title.charAt(0) }}
      </span>
    </div>
    <h1 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
      {{ title }}
    </h1>
    <p class="text-gray-500 dark:text-gray-400 max-w-md">
      Esta sección estará disponible en una próxima actualización del sistema.
    </p>
    <Button
      label="Volver al Inicio"
      icon="pi pi-arrow-left"
      @click="router.push('/docente/inicio')"
      class="!bg-[var(--p-primary-700)] !text-white !border-none"
    />
  </div>
</template>

<script setup lang="ts">
import CatalogoReportes from "@/modules/reportes/components/CatalogoReportes.vue";
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          Reportes
        </h1>
      <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
        Documentos oficiales de la gestión académica. Seleccione un reporte para
        configurarlo y exportarlo.
      </p>
      </div>
    </header>

    <div class="table-list-card overflow-hidden">
      <CatalogoReportes />
    </div>
  </div>
</template>

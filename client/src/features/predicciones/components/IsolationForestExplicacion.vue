<script setup lang="ts">
const pasos = [
  {
    titulo: "Aislamiento por particiones",
    descripcion:
      "El modelo divide el espacio de variables con cortes sucesivos. Los casos atípicos quedan aislados en pocos cortes.",
  },
  {
    titulo: "Puntaje de riesgo",
    descripcion:
      "La longitud promedio del aislamiento se normaliza entre 0 y 1. Valores cercanos a 1 indican mayor riesgo.",
  },
  {
    titulo: "Explicabilidad con SHAP",
    descripcion:
      "Se descompone el puntaje para mostrar qué variables aportaron más al riesgo de cada estudiante.",
  },
];
</script>

<template>
  <div
    class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm"
  >
    <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
      Cómo funciona el modelo
    </h3>
    <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
      Isolation Forest detecta comportamientos atípicos respecto al conjunto de estudiantes.
    </p>
    <ol class="mt-5 space-y-5">
      <li v-for="(paso, index) in pasos" :key="paso.titulo" class="flex gap-4">
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e] text-xs font-semibold text-gray-600 dark:text-gray-300"
        >
          {{ index + 1 }}
        </span>
        <div>
          <p class="text-sm font-semibold text-gray-900 dark:text-white">
            {{ paso.titulo }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {{ paso.descripcion }}
          </p>
        </div>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { useTransition, TransitionPresets } from "@vueuse/core";
import { IconArrowUp, IconArrowDown } from "@tabler/icons-vue";
import Skeleton from "primevue/skeleton";

const props = withDefaults(
  defineProps<{
    titulo: string;
    valor: number;
    icono?: string;
    delta?: number;
    deltaEtiqueta?: string;
    color?: string;
    cargando?: boolean;
  }>(),
  {
    delta: 0,
    deltaEtiqueta: "vs. periodo anterior",
    color: "var(--p-primary-600)",
    cargando: false,
  },
);

const valorAnimado = ref(0);
const fuente = ref(0);

const valorTransicion = useTransition(fuente, {
  duration: 1000,
  transition: TransitionPresets.easeOutExpo,
});

watch(
  () => props.valor,
  (nuevo) => {
    fuente.value = Math.round(nuevo * 100) / 100;
  },
  { immediate: true },
);

onMounted(() => {
  setTimeout(() => {
    valorAnimado.value = props.valor;
  }, 100);
});

function formatearValor(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M";
  if (v >= 1_000) return (v / 1_000).toFixed(1) + "K";
  if (Number.isInteger(v)) return v.toLocaleString("es-BO");
  return v.toFixed(1);
}
</script>

<template>
  <div
    class="rounded-xl border border-[#e2e8f0] dark:border-[#222] bg-white dark:bg-[#161616] p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
  >
    <Skeleton v-if="cargando" class="h-24 w-full" />

    <template v-else>
      <div class="flex items-start justify-between mb-3">
        <span class="text-sm font-medium text-[#615d59] dark:text-[#a39e98]">{{
          titulo
        }}</span>
        <div
          class="rounded-lg p-2 flex items-center justify-center"
          :style="{ backgroundColor: color + '15', color: color }"
        >
          <slot name="icono" />
        </div>
      </div>

      <div class="flex items-baseline gap-2">
        <span
          class="text-3xl font-bold text-[#000000f2] dark:text-white tracking-tight tabular-nums"
        >
          {{ formatearValor(valorTransicion) }}
        </span>
        <span
          v-if="delta !== 0"
          class="inline-flex items-center gap-0.5 text-sm font-medium rounded-full px-1.5 py-0.5"
          :class="
            delta > 0
              ? 'text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30'
              : 'text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
          "
        >
          <IconArrowUp v-if="delta > 0" :size="14" />
          <IconArrowDown v-else :size="14" />
          {{ Math.abs(delta) }}%
        </span>
      </div>

      <p v-if="delta !== 0" class="text-xs text-[#a39e98] mt-1">
        {{ deltaEtiqueta }}
      </p>
    </template>
  </div>
</template>

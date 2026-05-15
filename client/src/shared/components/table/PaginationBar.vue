<script setup lang="ts">
import { computed } from "vue";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-vue-next";

const props = defineProps<{
  total: number;
  page: number;
  rowsPerPage: number;
}>();

const emit = defineEmits<{
  (e: "update:page", v: number): void;
  (e: "update:rowsPerPage", v: number): void;
}>();

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.total / props.rowsPerPage)),
);
const pageLabel = computed(() => {
  if (props.total === 0) return "Sin resultados";
  const from = props.page * props.rowsPerPage + 1;
  const to = Math.min((props.page + 1) * props.rowsPerPage, props.total);
  return `${from}–${to} de ${props.total}`;
});

const canPrev = computed(() => props.page > 0);
const canNext = computed(() => props.page < totalPages.value - 1);

const goFirst = () => emit("update:page", 0);
const goPrev = () => canPrev.value && emit("update:page", props.page - 1);
const goNext = () => canNext.value && emit("update:page", props.page + 1);
const goLast = () => emit("update:page", totalPages.value - 1);

</script>

<template>
  <div
    class="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
  >
    <div class="hidden sm:block">
      <span class="text-[11px] font-bold text-gray-500 dark:text-gray-400">
        {{ pageLabel }}
      </span>
    </div>

    <div class="flex items-center gap-1">
      <button
        type="button"
        :disabled="!canPrev"
        @click="goFirst"
        class="p-1.5 rounded-lg transition-all"
        :class="
          canPrev
            ? 'hover:bg-gray-100 dark:hover:bg-[#262626] text-gray-600 dark:text-gray-300'
            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
        "
        aria-label="Primera página"
      >
        <ChevronsLeft class="w-4 h-4" />
      </button>
      <button
        type="button"
        :disabled="!canPrev"
        @click="goPrev"
        class="p-1.5 rounded-lg transition-all"
        :class="
          canPrev
            ? 'hover:bg-gray-100 dark:hover:bg-[#262626] text-gray-600 dark:text-gray-300'
            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
        "
        aria-label="Página anterior"
      >
        <ChevronLeft class="w-4 h-4" />
      </button>

      <span
        class="text-xs font-black text-gray-700 dark:text-gray-200 px-2 min-w-[3rem] text-center"
      >
        {{ totalPages > 0 ? page + 1 : 0
        }}<span class="text-gray-400 font-medium">/{{ totalPages }}</span>
      </span>

      <button
        type="button"
        :disabled="!canNext"
        @click="goNext"
        class="p-1.5 rounded-lg transition-all"
        :class="
          canNext
            ? 'hover:bg-gray-100 dark:hover:bg-[#262626] text-gray-600 dark:text-gray-300'
            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
        "
        aria-label="Página siguiente"
      >
        <ChevronRight class="w-4 h-4" />
      </button>
      <button
        type="button"
        :disabled="!canNext"
        @click="goLast"
        class="p-1.5 rounded-lg transition-all"
        :class="
          canNext
            ? 'hover:bg-gray-100 dark:hover:bg-[#262626] text-gray-600 dark:text-gray-300'
            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
        "
        aria-label="Última página"
      >
        <ChevronsRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

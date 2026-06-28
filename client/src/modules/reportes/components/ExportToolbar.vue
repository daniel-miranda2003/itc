<script setup lang="ts">
import { FileText, Sheet, FileType2, Loader2 } from "lucide-vue-next";

defineProps<{
  exportandoPdf?: boolean;
  exportandoExcel?: boolean;
  exportandoWord?: boolean;
  formatos?: ("PDF" | "Excel" | "Word")[];
}>();

const emit = defineEmits<{
  pdf: [];
  excel: [];
  word: [];
}>();
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-if="!formatos || formatos.includes('PDF')"
      @click="emit('pdf')"
      :disabled="exportandoPdf"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer"
      :class="
        exportandoPdf
          ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-[#333] text-gray-400 bg-transparent'
          : 'border-gray-200 dark:border-[#333] text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] hover:bg-gray-900 dark:hover:bg-white hover:text-white dark:hover:text-gray-900 hover:border-gray-900 dark:hover:border-white'
      "
    >
      <Loader2 v-if="exportandoPdf" class="w-3.5 h-3.5 animate-spin" />
      <FileText v-else class="w-3.5 h-3.5" />
      <span>PDF</span>
    </button>
    <button
      v-if="!formatos || formatos.includes('Excel')"
      @click="emit('excel')"
      :disabled="exportandoExcel"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer"
      :class="
        exportandoExcel
          ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-[#333] text-gray-400 bg-transparent'
          : 'border-gray-200 dark:border-[#333] text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] hover:bg-gray-900 dark:hover:bg-white hover:text-white dark:hover:text-gray-900 hover:border-gray-900 dark:hover:border-white'
      "
    >
      <Loader2 v-if="exportandoExcel" class="w-3.5 h-3.5 animate-spin" />
      <Sheet v-else class="w-3.5 h-3.5" />
      <span>Excel</span>
    </button>
    <button
      v-if="!formatos || formatos.includes('Word')"
      @click="emit('word')"
      :disabled="exportandoWord"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer"
      :class="
        exportandoWord
          ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-[#333] text-gray-400 bg-transparent'
          : 'border-gray-200 dark:border-[#333] text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1a1a1a] hover:bg-gray-900 dark:hover:bg-white hover:text-white dark:hover:text-gray-900 hover:border-gray-900 dark:hover:border-white'
      "
    >
      <Loader2 v-if="exportandoWord" class="w-3.5 h-3.5 animate-spin" />
      <FileType2 v-else class="w-3.5 h-3.5" />
      <span>Word</span>
    </button>
  </div>
</template>

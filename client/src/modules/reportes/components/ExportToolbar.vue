<script setup lang="ts">
import { FileText, Sheet, FileType2, Loader2 } from "lucide-vue-next";

defineProps<{
  exportandoPdf?: boolean;
  exportandoExcel?: boolean;
  exportandoWord?: boolean;
}>();

const emit = defineEmits<{
  pdf: [];
  excel: [];
  word: [];
}>();
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <button
      @click="emit('pdf')"
      :disabled="exportandoPdf"
      class="export-btn group"
      style="--color: #EF4444; --color-glow: rgba(239,68,68,0.25)"
    >
      <Loader2 v-if="exportandoPdf" class="w-4 h-4 animate-spin" />
      <FileText v-else class="w-4 h-4" />
      <span>PDF</span>
    </button>

    <button
      @click="emit('excel')"
      :disabled="exportandoExcel"
      class="export-btn group"
      style="--color: #22C55E; --color-glow: rgba(34,197,94,0.25)"
    >
      <Loader2 v-if="exportandoExcel" class="w-4 h-4 animate-spin" />
      <Sheet v-else class="w-4 h-4" />
      <span>Excel</span>
    </button>

    <button
      @click="emit('word')"
      :disabled="exportandoWord"
      class="export-btn group"
      style="--color: #3B82F6; --color-glow: rgba(59,130,246,0.25)"
    >
      <Loader2 v-if="exportandoWord" class="w-4 h-4 animate-spin" />
      <FileType2 v-else class="w-4 h-4" />
      <span>Word</span>
    </button>
  </div>
</template>

<style scoped>
.export-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.25rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border: 1.5px solid var(--color);
  color: var(--color);
  background: transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}
.export-btn:hover:not(:disabled) {
  background: var(--color);
  color: #fff;
  box-shadow: 0 0 20px var(--color-glow), 0 4px 12px rgba(0,0,0,0.3);
  transform: translateY(-1px);
}
.export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.export-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%);
  transform: translateX(-100%);
  transition: transform 0.5s ease;
}
.export-btn:hover:not(:disabled)::after {
  transform: translateX(100%);
}
</style>

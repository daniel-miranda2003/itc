<script setup lang="ts">
import { computed } from "vue";
import {
  X,
  FileText,
  Sheet,
  FileType2,
  Download,
  AlertTriangle,
} from "lucide-vue-next";

export interface PreviewColumna {
  label: string;
}

export interface PreviewFila {
  celdas: (string | number | null)[];
}

const props = defineProps<{
  visible: boolean;
  formato: "PDF" | "Excel" | "Word" | null;
  error?: string | null;
  urlDocumento?: string | null;
  titulo?: string;
  periodoS?: string;
  generadoEn?: string;
  columnas?: PreviewColumna[];
  filas?: PreviewFila[];
}>();

const emit = defineEmits<{
  close: [];
  descargar: [];
}>();

const icono = computed(() => {
  if (!props.formato) return FileText;
  return { PDF: FileText, Excel: Sheet, Word: FileType2 }[props.formato];
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        class="absolute inset-0 bg-black/60 backdrop-blur-sm"
        @click="emit('close')"
      />
      <div
        class="relative bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl shadow-2xl w-full max-w-6xl mx-4 flex flex-col min-h-[85vh] max-h-[95vh]"
      >
        <div
          class="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100 dark:border-[#222] shrink-0"
        >
          <h2
            class="text-sm font-black uppercase tracking-wider text-gray-800 dark:text-gray-200"
          >
            {{ titulo || "Reporte" }}
          </h2>
          <button
            @click="emit('close')"
            class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#222] transition-colors"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
        <div
          v-if="error"
          class="mx-6 mt-3 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center gap-2 text-xs font-bold shrink-0"
        >
          <AlertTriangle class="w-4 h-4 shrink-0" />
          {{ error }}
        </div>
        <div
          v-if="formato"
          class="flex-1 p-6 pt-2 overflow-hidden flex flex-col"
        >
          <iframe
            v-if="formato === 'PDF' && urlDocumento"
            :src="urlDocumento"
            class="flex-1 w-full rounded-xl border border-gray-200 dark:border-[#2a2a2a]"
          />
          <div v-else class="flex-1 overflow-y-auto">
            <div
              class="bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-[#2a2a2a] rounded-xl overflow-hidden shadow-sm"
            >
              <div
                class="bg-[var(--p-primary-900)] px-5 py-3 flex items-center gap-4"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0"
                >
                  <component :is="icono" class="w-5 h-5 text-white" />
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-bold text-white truncate">
                    Instituto Técnico Columbia
                  </p>
                  <p class="text-[10px] text-white/70 font-medium truncate">
                    {{ titulo || "Reporte" }}
                  </p>
                </div>
              </div>
              <div
                class="px-5 py-2.5 flex justify-between text-[10px] border-b border-gray-100 dark:border-[#222]"
                style="color: var(--color-text-tertiary)"
              >
                <span class="font-semibold"
                  >Período: {{ periodoS || "—" }}</span
                >
                <span class="font-semibold">{{ generadoEn || "" }}</span>
              </div>

              <div v-if="columnas && columnas.length" class="overflow-x-auto">
                <table class="w-full text-[11px] text-left">
                  <thead>
                    <tr
                      class="bg-[var(--p-primary-900)] text-white font-bold uppercase text-[10px]"
                    >
                      <th
                        v-for="(col, i) in columnas"
                        :key="i"
                        class="px-4 py-2.5 whitespace-nowrap"
                      >
                        {{ col.label }}
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-[#222]">
                    <tr
                      v-for="(fila, ri) in filas"
                      :key="ri"
                      class="hover:bg-gray-50 dark:hover:bg-white/5"
                      :class="
                        ri % 2 === 1 ? 'bg-gray-50/50 dark:bg-white/[0.02]' : ''
                      "
                    >
                      <td
                        v-for="(celda, ci) in fila.celdas"
                        :key="ci"
                        class="px-4 py-2.5 text-gray-700 dark:text-gray-300"
                      >
                        {{ celda ?? "—" }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="p-8 text-center">
                <p class="text-xs text-gray-400">
                  Sin datos para mostrar en la vista previa
                </p>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="formato"
          class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-[#222] shrink-0"
        >
          <button
            @click="emit('close')"
            class="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#222] transition-colors"
          >
            Cancelar
          </button>
          <button
            @click="emit('descargar')"
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-gray-900 dark:bg-white dark:text-gray-900 hover:opacity-80 transition-opacity border border-transparent"
          >
            <Download class="w-3.5 h-3.5" />
            Descargar {{ formato }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

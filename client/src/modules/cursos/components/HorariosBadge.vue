<script setup lang="ts">
import { ref } from "vue";
import type { Horario } from "@/modules/cursos/types";
import Dialog from "primevue/dialog";
import { Clock } from "lucide-vue-next";

const props = defineProps<{
  horarios: Horario[];
  cursoNombre?: string;
}>();

const showModal = ref(false);

const DIA_LABEL: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
};

const resumen = computed(() => {
  if (!props.horarios?.length) return null;
  return props.horarios
    .slice(0, 2)
    .map(
      (h) =>
        `${DIA_LABEL[h.diaSemana] ?? h.diaSemana} ${h.horaInicio}–${h.horaFin}`,
    )
    .join(" · ");
});

import { computed } from "vue";
</script>

<template>
  <div>
    <div
      v-if="!horarios?.length"
      class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-400 text-[10px] font-black uppercase tracking-wide"
    >
      Sin horario
    </div>
    <button
      v-else
      @click.stop="showModal = true"
      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase tracking-wide hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer"
    >
      <Clock class="w-3 h-3 shrink-0" />
      <span class="truncate max-w-[150px]">{{ resumen }}</span>
      <span v-if="horarios.length > 2" class="opacity-60"
        >+{{ horarios.length - 2 }}</span
      >
    </button>

    <Dialog
      v-model:visible="showModal"
      :header="`Horarios – ${cursoNombre ?? ''}`"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[440px] custom-dialog"
    >
      <div class="space-y-2 py-2">
        <div
          v-for="h in horarios"
          :key="h.id"
          class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
        >
          <div
            class="w-8 h-8 rounded-lg bg-gray-900 dark:bg-white flex items-center justify-center shrink-0"
          >
            <Clock class="w-4 h-4 text-white dark:text-gray-900" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-black text-sm text-gray-900 dark:text-white">{{
                DIA_LABEL[h.diaSemana] ?? h.diaSemana
              }}</span>
              <span class="text-xs text-gray-500 font-bold"
                >{{ h.horaInicio }} – {{ h.horaFin }}</span
              >
            </div>
            <p class="text-[11px] text-gray-400 truncate">
              {{ h.aula ? `${h.aula.codigo} · ${h.aula.nombre}` : "—" }}
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

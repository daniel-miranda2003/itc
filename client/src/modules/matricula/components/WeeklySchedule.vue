<script setup lang="ts">
import type { HorarioMatricula } from "@/modules/matricula/types";

const props = defineProps<{
  horarios: HorarioMatricula[];
}>();

const diasSemana = [
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
  "DOMINGO",
];
const diasLabels: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

const getHorariosForDia = (dia: string) => {
  return props.horarios.filter((h) => h.diaSemana === dia);
};

const getDiaColor = (index: number) => {
  const colors = [
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  ];
  return colors[index % colors.length];
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Horario Semanal
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <div class="overflow-x-auto">
      <div class="grid grid-cols-7 gap-2 min-w-[600px]">
        <div v-for="(dia, index) in diasSemana" :key="dia" class="space-y-2">
          <div
            :class="[
              'text-center py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider',
              getDiaColor(index),
            ]"
          >
            {{ diasLabels[dia] }}
          </div>
          <div class="space-y-2">
            <div
              v-for="horario in getHorariosForDia(dia)"
              :key="horario.id"
              class="p-3 rounded-lg border border-gray-100 dark:border-white/5 bg-white dark:bg-white/5"
            >
              <p class="text-xs font-bold text-gray-700 dark:text-gray-300">
                {{ horario.horaInicio }} - {{ horario.horaFin }}
              </p>
              <p
                v-if="horario.aula"
                class="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-medium"
              >
                {{ horario.aula.nombre || horario.aula.codigo }}
              </p>
            </div>
            <div
              v-if="getHorariosForDia(dia).length === 0"
              class="p-3 rounded-lg border border-dashed border-gray-100 dark:border-white/5 text-center"
            >
              <p
                class="text-[10px] text-gray-300 dark:text-gray-600 font-medium"
              >
                Sin clases
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

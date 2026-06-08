<script setup lang="ts">
import { ref, computed } from "vue";
import {
  Search,
  UserCheck,
  Loader2,
  XCircle,
  BookOpen,
  Calendar,
  Clock,
} from "lucide-vue-next";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import type { Estudiante } from "@/modules/matricula/types";
import { matriculaService } from "@/modules/matricula/services/matriculaService";

const emit = defineEmits<{
  "student-found": [estudiante: Estudiante];
}>();

const ci = ref("");
const searching = ref(false);
const foundStudent = ref<Estudiante | null>(null);
const notFound = ref(false);

const searchStudent = async () => {
  if (!ci.value || ci.value.length < 4) return;
  searching.value = true;
  notFound.value = false;
  foundStudent.value = null;
  try {
    const response = await matriculaService.checkCiExists(ci.value);
    if (response.exists && response.estudiante) {
      foundStudent.value = response.estudiante;
      emit("student-found", response.estudiante);
    } else {
      notFound.value = true;
    }
  } catch {
    notFound.value = true;
  } finally {
    searching.value = false;
  }
};

const now = new Date();

const cursosActuales = computed(() => {
  if (!foundStudent.value?.matriculas) return [];
  return foundStudent.value.matriculas.filter((m) => {
    const curso = m.paralelo?.cursos;
    if (!curso?.fechaInicio) return false;
    const inicio = new Date(curso.fechaInicio);
    if (isNaN(inicio.getTime())) return false;
    if (inicio > now) return false;
    if (curso.fechaFin) {
      const fin = new Date(curso.fechaFin);
      if (!isNaN(fin.getTime()) && fin < now) return false;
    }
    return true;
  });
});

const cursosPasados = computed(() => {
  if (!foundStudent.value?.matriculas) return [];
  return foundStudent.value.matriculas.filter((m) => {
    const curso = m.paralelo?.cursos;
    if (!curso?.fechaInicio) return true;
    const inicio = new Date(curso.fechaInicio);
    if (isNaN(inicio.getTime())) return true;
    if (!curso.fechaFin) return false;
    const fin = new Date(curso.fechaFin);
    if (isNaN(fin.getTime())) return false;
    return fin < now;
  });
});
</script>

<template>
  <div class="space-y-8">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Buscar Estudiante
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <p class="text-sm text-gray-500 dark:text-gray-400 text-center">
      Ingrese la cédula de identidad del estudiante que desea inscribir en un
      nuevo curso
    </p>

    <div class="flex gap-3 max-w-lg mx-auto">
      <div class="relative flex-1">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10"
        />
        <InputText
          v-model="ci"
          @keyup.enter="searchStudent"
          placeholder="Ej: 1234567"
          class="w-full !pl-10 !py-3 !rounded-xl !text-sm !bg-white dark:!bg-[#1a1a1a] !border !border-gray-200 dark:!border-white/10"
        />
      </div>
      <Button
        @click="searchStudent"
        :loading="searching"
        :disabled="ci.length < 4"
        class="!bg-primary-600 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !rounded-xl shadow-lg hover:!bg-primary-700 transition-all"
      >
        <Search v-if="!searching" class="w-4 h-4 mr-2" />
        Buscar
      </Button>
    </div>

    <div v-if="searching" class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 text-primary-500 animate-spin" />
    </div>

    <div
      v-else-if="notFound"
      class="flex flex-col items-center text-center py-8 px-6 bg-red-50/50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-800/30 max-w-lg mx-auto"
    >
      <div
        class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4"
      >
        <XCircle class="w-8 h-8 text-red-500" />
      </div>
      <p class="text-sm font-bold text-gray-900 dark:text-white mb-1">
        Estudiante no encontrado
      </p>
      <p class="text-xs text-gray-500 dark:text-gray-400">
        No existe un estudiante registrado con la cédula "{{ ci }}"
      </p>
    </div>

    <div
      v-else-if="foundStudent"
      class="flex flex-col items-center text-center py-8 px-6 bg-primary-50/50 dark:bg-primary-900/10 rounded-2xl border border-primary-100 dark:border-primary-800/30 max-w-lg mx-auto"
    >
      <div
        class="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4 shadow-lg"
      >
        <UserCheck class="w-10 h-10 text-primary-600 dark:text-primary-400" />
      </div>
      <h3 class="text-lg font-black text-gray-900 dark:text-white mb-1">
        {{ foundStudent.nombre }} {{ foundStudent.apellido }}
        {{ foundStudent.segundoApellido }}
      </h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">
        {{ foundStudent.ci }}
      </p>
      <p class="text-xs text-gray-400 dark:text-gray-500 mb-6">
        {{ foundStudent.correo }} | {{ foundStudent.telefono }}
      </p>
      <div
        class="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 mb-2 bg-white dark:bg-[#1a1a1a] px-4 py-2 rounded-lg border border-gray-100 dark:border-white/5"
      >
        <UserCheck class="w-3.5 h-3.5" />
        <span class="font-semibold"
          >Estudiante ya registrado en el sistema</span
        >
      </div>

      <div v-if="cursosActuales.length > 0" class="w-full mb-2 space-y-2">
        <p
          class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5"
        >
          <BookOpen class="w-3.5 h-3.5" />
          Cursos actualmente activos
        </p>
        <div
          v-for="mat in cursosActuales"
          :key="mat.id"
          class="flex flex-col w-full bg-white dark:bg-[#1a1a1a] px-4 py-3 rounded-xl border border-gray-100 dark:border-white/5 shadow-sm"
        >
          <div class="flex items-start justify-between w-full mb-1">
            <div class="text-left">
              <div class="flex items-center gap-2 flex-wrap">
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ mat.paralelo?.cursos?.nombre ?? "Sin nombre" }}
                </p>
                <span
                  v-if="mat.paralelo?.cursos?.periodos_academicos?.nombre"
                  class="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-[10px] font-medium text-gray-600 dark:text-gray-400"
                >
                  {{ mat.paralelo.cursos.periodos_academicos.nombre }}
                </span>
              </div>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {{ mat.paralelo?.docente?.nombre }}
                {{ mat.paralelo?.docente?.apellido }}
              </p>
            </div>
            <div
              class="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 shrink-0 mt-0.5"
            >
              <Calendar class="w-3 h-3" />
              <span>En curso</span>
            </div>
          </div>
          <div
            v-if="mat.paralelo?.horarios?.length"
            class="flex flex-wrap gap-1.5 mt-2"
          >
            <span
              v-for="h in mat.paralelo.horarios"
              :key="h.id"
              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary-50 dark:bg-primary-900/20 text-[10px] font-medium text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-800/30"
            >
              <Clock class="w-2.5 h-2.5" />
              {{ h.diaSemana.substring(0, 3) }}
              {{ h.horaInicio.substring(0, 5) }}-{{ h.horaFin.substring(0, 5) }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="cursosPasados.length > 0" class="w-full mb-6 space-y-2">
        <p
          class="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5"
        >
          <Clock class="w-3.5 h-3.5" />
          Cursos finalizados
        </p>
        <div
          v-for="mat in cursosPasados"
          :key="mat.id"
          class="flex flex-col w-full bg-white dark:bg-[#1a1a1a] px-4 py-3 rounded-xl border border-gray-100 dark:border-white/5 shadow-sm opacity-75"
        >
          <div class="flex items-start justify-between w-full mb-1">
            <div class="text-left">
              <div class="flex items-center gap-2 flex-wrap">
                <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
                  {{ mat.paralelo?.cursos?.nombre ?? "Sin nombre" }}
                </p>
                <span
                  v-if="mat.paralelo?.cursos?.periodos_academicos?.nombre"
                  class="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-[10px] font-medium text-gray-500 dark:text-gray-400"
                >
                  {{ mat.paralelo.cursos.periodos_academicos.nombre }}
                </span>
              </div>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {{ mat.paralelo?.docente?.nombre }}
                {{ mat.paralelo?.docente?.apellido }}
              </p>
            </div>
            <div
              class="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 shrink-0 mt-0.5"
            >
              <Calendar class="w-3 h-3" />
              <span>Finalizado</span>
            </div>
          </div>
          <div
            v-if="mat.paralelo?.horarios?.length"
            class="flex flex-wrap gap-1.5 mt-2"
          >
            <span
              v-for="h in mat.paralelo.horarios"
              :key="h.id"
              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-50 dark:bg-gray-800 text-[10px] font-medium text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
            >
              <Clock class="w-2.5 h-2.5" />
              {{ h.diaSemana.substring(0, 3) }}
              {{ h.horaInicio.substring(0, 5) }}-{{ h.horaFin.substring(0, 5) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

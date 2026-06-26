<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  Clock,
  User,
  Calendar,
  MapPin,
  DollarSign,
  BookOpen,
  AlertTriangle,
} from "lucide-vue-next";
import Select from "primevue/select";
import RadioButton from "primevue/radiobutton";
import type {
  CursoSelect,
  ParaleloSelect,
  Estudiante,
} from "@/modules/matricula/types";

const props = defineProps<{
  cursos: CursoSelect[];
  paralelos: ParaleloSelect[];
  matriculaForm: {
    cursoId: string;
    paraleloId: string;
    tipoPago: "CONTADO" | "MENSUAL";
  };
  cursoCosto: number;
  loadingCursos: boolean;
  loadingParalelos: boolean;
  fieldErrors: Record<string, string>;
  getError: (field: string) => string;
  existingStudent?: Estudiante | null;
}>();

const emit = defineEmits<{
  "update:cursoId": [value: string];
  "update:paraleloId": [value: string];
  "update:tipoPago": [value: "CONTADO" | "MENSUAL"];
}>();

const turnosLabels: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

const diasLabels: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
  DOMINGO: "Dom",
};

const cursoSelected = ref<CursoSelect | null>(null);

watch(
  () => props.matriculaForm.cursoId,
  (id) => {
    if (id) {
      const found = props.cursos.find((c) => c.id === id);
      if (found) cursoSelected.value = found;
    }
  },
  { immediate: true },
);

const selectCurso = (curso: CursoSelect | null) => {
  cursoSelected.value = curso;
  emit("update:cursoId", curso?.id || "");
};

const selectedCursoObj = computed(() =>
  props.cursos.find((c) => c.id === props.matriculaForm.cursoId),
);

const paralelosTodos = computed(() => props.paralelos);

const getAvailableSpots = (p: ParaleloSelect): number | null => {
  if (!p.capacidadMaxima) return null;
  const matriculados = p.matriculasCount || 0;
  return Math.max(0, p.capacidadMaxima - matriculados);
};

const isParaleloFull = (p: ParaleloSelect): boolean => {
  if (!p.capacidadMaxima) return false;
  return (p.matriculasCount || 0) >= p.capacidadMaxima;
};

const selectClass = (field: string) => [
  "w-full",
  props.getError(field) ? "!border-red-500" : "",
];

function formatDateRaw(raw: string | undefined): string {
  if (!raw) return "";
  try {
    return new Date(raw).toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

const selectedCursoPeriodoId = computed(
  () => selectedCursoObj.value?.periodoId ?? null,
);

function getParaleloConflict(p: ParaleloSelect): string | null {
  if (!props.existingStudent?.matriculas?.length) return null;
  if (!selectedCursoPeriodoId.value) return null;
  if (!p.horarios?.length) return null;

  const now = new Date();

  for (const matricula of props.existingStudent.matriculas) {
    if (!matricula.estado) continue;
    const curso = matricula.paralelo?.cursos;
    if (!curso) continue;

    const existingPeriodoId = curso.periodos_academicos?.id;
    if (
      !existingPeriodoId ||
      existingPeriodoId !== selectedCursoPeriodoId.value
    )
      continue;
    if (curso.fechaFin && new Date(curso.fechaFin) < now) continue;
    const existingHorarios = matricula.paralelo?.horarios ?? [];
    for (const h1 of p.horarios) {
      for (const h2 of existingHorarios) {
        if (
          h1.diaSemana === h2.diaSemana &&
          timesOverlap(h1.horaInicio, h1.horaFin, h2.horaInicio, h2.horaFin)
        ) {
          return curso.nombre;
        }
      }
    }
  }
  return null;
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Selección de Curso
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <div class="flex flex-col gap-2">
      <label
        class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
      >
        Curso <span class="text-red-500">*</span>
      </label>
      <Select
        v-model="cursoSelected"
        @update:modelValue="selectCurso"
        :options="cursos"
        :loading="loadingCursos"
        optionLabel="nombre"
        filter
        :filterFields="[
          'nombre',
          'programas.nombre',
          'periodos_academicos.nombre',
        ]"
        filterPlaceholder="Buscar por nombre, programa o periodo..."
        :class="selectClass('cursoId')"
        panelClass="!rounded-xl !p-1.5 !w-[520px] !shadow-xl !border !border-gray-100 dark:!border-white/10"
        :pt="{
          root: { class: '!rounded-xl' },
          label: { class: '!py-3 !px-4 !text-sm' },
          dropdown: { class: '!w-10' },
        }"
      >
        <template #option="slotProps">
          <div
            class="px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer border-b border-gray-50 dark:border-white/5 last:border-b-0"
          >
            <div class="flex items-center gap-2.5 mb-1.5">
              <div
                class="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0"
              >
                <BookOpen
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
              </div>
              <div class="min-w-0 flex-1">
                <span
                  class="text-sm font-bold text-gray-800 dark:text-white block truncate"
                  >{{ slotProps.option.nombre }}</span
                >
              </div>
            </div>
            <div
              class="flex items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400 ml-[2.625rem]"
            >
              <div class="flex items-center gap-x-3 gap-y-1 flex-wrap min-w-0">
                <span
                  v-if="slotProps.option.programas?.nombre"
                  class="inline-flex items-center gap-1"
                >
                  <span class="w-1 h-1 rounded-full bg-primary-400"></span>
                  {{ slotProps.option.programas.nombre }}
                </span>
                <span
                  v-if="slotProps.option.periodos_academicos?.nombre"
                  class="inline-flex items-center gap-1"
                >
                  <span class="w-1 h-1 rounded-full bg-amber-400"></span>
                  {{ slotProps.option.periodos_academicos.nombre }}
                </span>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <span
                  v-if="
                    formatDateRaw(
                      slotProps.option.fechaInicioRaw ||
                        slotProps.option.fechaInicio,
                    )
                  "
                  class="inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Calendar class="w-3 h-3 text-gray-400" />
                  {{
                    formatDateRaw(
                      slotProps.option.fechaInicioRaw ||
                        slotProps.option.fechaInicio,
                    )
                  }}
                </span>
                <span
                  class="text-xs font-black text-primary-600 dark:text-primary-400 whitespace-nowrap bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-lg"
                >
                  Bs.
                  {{
                    typeof slotProps.option.costo === "number"
                      ? slotProps.option.costo.toFixed(2)
                      : Number(slotProps.option.costo || 0).toFixed(2)
                  }}
                </span>
              </div>
            </div>
          </div>
        </template>
        <template #empty>
          <div class="p-8 text-center text-gray-400 dark:text-gray-500">
            <BookOpen class="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p class="text-sm font-medium">No se encontraron cursos</p>
            <p class="text-xs mt-1">Intente con otro término de búsqueda</p>
          </div>
        </template>
        <template #footer>
          <div
            class="px-4 py-2.5 border-t border-gray-100 dark:border-white/5 text-xs text-gray-400 dark:text-gray-500 text-center font-medium"
          >
            {{ cursos.length }} curso(s) disponible(s)
          </div>
        </template>
      </Select>
      <div class="min-h-[18px]">
        <small
          v-if="getError('cursoId')"
          class="text-red-500 text-[10px] font-black uppercase ml-1"
        >
          {{ getError("cursoId") }}
        </small>
      </div>
    </div>

    <div
      v-if="selectedCursoObj"
      class="bg-gray-50 dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-white/10 space-y-3"
    >
      <div class="flex items-center gap-2">
        <BookOpen class="w-4 h-4 text-primary-500" />
        <span class="text-sm font-bold text-gray-800 dark:text-white">{{
          selectedCursoObj.nombre
        }}</span>
      </div>
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div class="flex items-center gap-2">
          <MapPin class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-gray-500 dark:text-gray-400">Programa:</span>
          <span class="font-semibold text-gray-700 dark:text-gray-300">{{
            selectedCursoObj.programas?.nombre || "—"
          }}</span>
        </div>
        <div class="flex items-center gap-2">
          <Calendar class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-gray-500 dark:text-gray-400">Periodo:</span>
          <span class="font-semibold text-gray-700 dark:text-gray-300">{{
            selectedCursoObj.periodos_academicos?.nombre || "—"
          }}</span>
        </div>
        <div class="flex items-center gap-2">
          <Clock class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-gray-500 dark:text-gray-400">Inicio:</span>
          <span class="font-semibold text-gray-700 dark:text-gray-300">{{
            formatDateRaw(
              selectedCursoObj.fechaInicioRaw || selectedCursoObj.fechaInicio,
            )
          }}</span>
        </div>
        <div class="flex items-center gap-2">
          <DollarSign class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-gray-500 dark:text-gray-400">Costo:</span>
          <span class="font-bold text-primary-600 dark:text-primary-400"
            >Bs. {{ cursoCosto.toFixed(2) }}</span
          >
        </div>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Paralelo
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <div
      v-if="!matriculaForm.cursoId"
      class="text-center py-8 text-gray-400 dark:text-gray-500"
    >
      <BookOpen class="w-8 h-8 mx-auto mb-2 opacity-50" />
      <p class="text-sm font-medium">
        Seleccione un curso para ver los paralelos disponibles
      </p>
    </div>

    <div v-else-if="loadingParalelos" class="flex justify-center py-8">
      <div
        class="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"
      ></div>
    </div>

    <div
      v-else-if="paralelosTodos.length === 0"
      class="text-center py-8 text-gray-400 dark:text-gray-500"
    >
      <AlertTriangle class="w-8 h-8 mx-auto mb-2 opacity-50" />
      <p class="text-sm font-medium">
        No hay paralelos disponibles para este curso
      </p>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div
        v-for="p in paralelosTodos"
        :key="p.id"
        @click="!isParaleloFull(p) && emit('update:paraleloId', p.id)"
        :class="[
          'relative rounded-xl border-2 p-4 transition-all cursor-pointer',
          isParaleloFull(p)
            ? 'border-red-200 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/10 opacity-60 cursor-not-allowed'
            : getParaleloConflict(p)
              ? matriculaForm.paraleloId === p.id
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 shadow-md'
                : 'border-amber-300 dark:border-amber-700/50 hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-sm'
              : matriculaForm.paraleloId === p.id
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 hover:shadow-sm',
        ]"
      >
        <div
          v-if="isParaleloFull(p)"
          class="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider"
        >
          Lleno
        </div>
        <div
          v-else-if="matriculaForm.paraleloId === p.id"
          :class="[
            'absolute -top-2 -right-2 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider',
            getParaleloConflict(p) ? 'bg-amber-500' : 'bg-primary-500',
          ]"
        >
          Seleccionado
        </div>

        <div class="flex items-center gap-2 mb-2">
          <User class="w-4 h-4 text-primary-500" />
          <span class="text-sm font-bold text-gray-800 dark:text-white">{{
            p.nombre
          }}</span>
          <span
            class="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-semibold"
          >
            {{ turnosLabels[p.turno] || p.turno }}
          </span>
        </div>

        <div class="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <div class="flex items-center gap-1">
            <span>Docente:</span>
            <span class="font-semibold text-gray-700 dark:text-gray-300">
              {{
                p.docente ? `${p.docente.nombre} ${p.docente.apellido}` : "—"
              }}
            </span>
          </div>
          <div class="flex items-center gap-1">
            <span>Capacidad:</span>
            <span
              class="font-semibold"
              :class="
                isParaleloFull(p)
                  ? 'text-red-500'
                  : 'text-gray-700 dark:text-gray-300'
              "
            >
              <template v-if="p.capacidadMaxima">
                {{ p.matriculasCount || 0 }} / {{ p.capacidadMaxima }}
                <span class="text-[10px] text-gray-400"
                  >({{ getAvailableSpots(p) }} disp.)</span
                >
              </template>
              <template v-else>Sin límite</template>
            </span>
          </div>
          <div
            v-if="p.horarios?.length"
            class="pt-1 border-t border-gray-100 dark:border-white/5 mt-1"
          >
            <div class="flex flex-wrap gap-1">
              <span
                v-for="h in p.horarios"
                :key="h.id"
                class="inline-flex items-center gap-1 bg-white dark:bg-white/5 rounded px-1.5 py-0.5 text-[10px]"
              >
                {{ diasLabels[h.diaSemana] }} {{ h.horaInicio }}-{{ h.horaFin }}
                <span class="text-gray-400">{{ h.aula?.codigo }}</span>
              </span>
            </div>
          </div>

          <!-- Conflict warning -->
          <div
            v-if="getParaleloConflict(p)"
            class="flex items-start gap-1.5 mt-2 pt-2 border-t border-amber-200 dark:border-amber-700/40"
          >
            <AlertTriangle class="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span
              class="text-amber-600 dark:text-amber-400 font-semibold leading-tight"
            >
              Conflicto con
              <span class="font-black">{{ getParaleloConflict(p) }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="min-h-[18px]">
      <small
        v-if="getError('paraleloId')"
        class="text-red-500 text-[10px] font-black uppercase ml-1"
      >
        {{ getError("paraleloId") }}
      </small>
    </div>

    <div
      v-if="
        matriculaForm.paraleloId &&
        paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
      "
      class="bg-gray-50 dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-white/10 space-y-3"
    >
      <div class="flex items-center gap-2">
        <User class="w-4 h-4 text-primary-500" />
        <span class="text-sm font-bold text-gray-800 dark:text-white">{{
          paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)?.nombre
        }}</span>
        <span
          class="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-semibold"
        >
          {{
            turnosLabels[
              paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
                ?.turno || ""
            ] ||
            paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)?.turno
          }}
        </span>
      </div>
      <div class="flex items-center gap-2 text-xs">
        <span class="text-gray-500 dark:text-gray-400">Docente:</span>
        <span class="font-semibold text-gray-700 dark:text-gray-300">
          {{
            paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
              ?.docente
              ? `${paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)?.docente?.nombre} ${paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)?.docente?.apellido}`
              : "—"
          }}
        </span>
      </div>
      <div
        v-if="
          paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
            ?.capacidadMaxima
        "
        class="flex items-center gap-2 text-xs"
      >
        <span class="text-gray-500 dark:text-gray-400">Capacidad:</span>
        <span class="font-semibold text-gray-700 dark:text-gray-300">
          {{
            paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
              ?.matriculasCount || 0
          }}
          /
          {{
            paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
              ?.capacidadMaxima
          }}
          estudiantes
        </span>
      </div>
      <div
        v-if="
          paralelosTodos.find((p) => p.id === matriculaForm.paraleloId)
            ?.horarios?.length
        "
        class="space-y-2"
      >
        <div
          class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Horarios y Aulas:
        </div>
        <div
          v-for="horario in paralelosTodos.find(
            (p) => p.id === matriculaForm.paraleloId,
          )?.horarios"
          :key="horario.id"
          class="flex items-center gap-3 text-xs bg-white dark:bg-white/5 rounded-lg p-2"
        >
          <Calendar class="w-3.5 h-3.5 text-primary-500" />
          <span class="font-semibold text-gray-700 dark:text-gray-300">{{
            diasLabels[horario.diaSemana] || horario.diaSemana
          }}</span>
          <span class="text-gray-500 dark:text-gray-400"
            >{{ horario.horaInicio }} - {{ horario.horaFin }}</span
          >
          <MapPin class="w-3.5 h-3.5 text-gray-400 ml-2" />
          <span class="font-semibold text-gray-700 dark:text-gray-300">{{
            horario.aula?.codigo || "—"
          }}</span>
          <span
            v-if="horario.aula?.capacidad"
            class="text-gray-400 dark:text-gray-500"
            >(cap: {{ horario.aula.capacidad }})</span
          >
        </div>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Método de Pago
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <div class="space-y-4">
      <div
        class="bg-gradient-to-r from-primary-50 to-primary-100/50 dark:from-primary-900/20 dark:to-primary-800/10 rounded-xl p-5 border border-primary-200 dark:border-primary-800"
      >
        <div class="flex items-center gap-3">
          <DollarSign class="w-6 h-6 text-primary-600 dark:text-primary-400" />
          <div>
            <p
              class="text-xs font-bold text-primary-600/70 dark:text-primary-400/70 uppercase tracking-wider"
            >
              Costo del Curso
            </p>
            <p
              class="text-2xl font-black text-primary-700 dark:text-primary-300"
            >
              Bs. {{ cursoCosto.toFixed(2) }}
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          @click="emit('update:tipoPago', 'CONTADO')"
          :class="[
            'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
            matriculaForm.tipoPago === 'CONTADO'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20',
          ]"
        >
          <RadioButton :modelValue="matriculaForm.tipoPago" value="CONTADO" />
          <div>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              Contado
            </p>
            <p class="text-xs text-gray-400 dark:text-gray-500">
              Pago único al inicio
            </p>
          </div>
        </div>
        <div
          @click="emit('update:tipoPago', 'MENSUAL')"
          :class="[
            'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
            matriculaForm.tipoPago === 'MENSUAL'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20',
          ]"
        >
          <RadioButton :modelValue="matriculaForm.tipoPago" value="MENSUAL" />
          <div>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              Mensual
            </p>
            <p class="text-xs text-gray-400 dark:text-gray-500">
              Pago diferido mensual
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useToast } from "primevue/usetoast";
import { apiClient } from "@/core/http/axios";
import { docentePanelService } from "@/modules/docente/services/docentePanelService";
import { useDocentePanel } from "@/modules/docente/composables/useDocentePanel";
import type {
  ParaleloInfo,
  AsistenciaInfo,
} from "@/modules/docente/types";
import Select from "primevue/select";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Popover from "primevue/popover";
import DatePicker from "primevue/datepicker";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ConfirmDialog from "primevue/confirmdialog";
import { useConfirm } from "primevue/useconfirm";
import SearchField from "@/shared/components/table/SearchField.vue";
import {
  ChevronLeft,
  ChevronRight,
  Save,
  CheckCircle2,
  GraduationCap,
  CalendarDays,
  UserCheck,
  UserX,
  UserMinus,
  Clock,
} from "lucide-vue-next";

const toast = useToast();
const confirm = useConfirm();
const { paralelos, fetchMisParalelos } = useDocentePanel();

const selectedParalelo = ref<ParaleloInfo | null>(null);
const selectedDate = ref<Date>(new Date());
const asistencias = ref<AsistenciaInfo[]>([]);
const loading = ref(false);
const saving = ref(false);
const loaded = ref(false);
const periodoActual = ref<{
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
} | null>(null);
const datePickerOp = ref();
const searchQuery = ref("");
const isDirty = ref(false);
const noHayClases = ref(false);
const validationError = ref("");

const selectedCurso = ref<string | null>(null);
const cursosUnicos = computed(() => {
  const arr = paralelos.value;
  if (!Array.isArray(arr)) return [];
  const cursos = new Map<
    string,
    { nombre: string; fechaInicio: string | null; fechaFin: string | null }
  >();
  for (const p of arr) {
    if (!cursos.has(p.cursoId)) {
      cursos.set(p.cursoId, {
        nombre: p.cursoNombre,
        fechaInicio: p.fechaInicio,
        fechaFin: p.fechaFin,
      });
    }
  }
  return Array.from(cursos.entries()).map(([id, info]) => ({ id, ...info }));
});
const paralelosFiltrados = computed(() => {
  const arr = paralelos.value;
  if (!Array.isArray(arr)) return [];
  if (!selectedCurso.value) return arr;
  return arr.filter((p) => p.cursoId === selectedCurso.value);
});

function avatarInitials(paterno: string, nombres: string): string {
  const a = (paterno || "").split(/\s+/).filter(Boolean)[0] || "";
  const n = (nombres || "").split(/\s+/).filter(Boolean)[0] || "";
  if (a && n) return (a[0] + n[0]).toUpperCase();
  if (a) return a[0].toUpperCase();
  return "?";
}

const ESTADOS = [
  {
    value: "PRESENTE",
    label: "Presente",
    bg: "bg-green-500",
    color: "#22c55a",
    text: "text-white",
    hoverBg: "hover:bg-green-400",
    ring: "ring-green-300",
    dot: "bg-green-400",
  },
  {
    value: "AUSENTE",
    label: "Ausente",
    bg: "bg-red-500",
    color: "#ef4444",
    text: "text-white",
    hoverBg: "hover:bg-red-400",
    ring: "ring-red-300",
    dot: "bg-red-400",
  },
  {
    value: "LICENCIA",
    label: "Licencia",
    bg: "bg-amber-500",
    color: "#eab308",
    text: "text-white",
    hoverBg: "hover:bg-amber-400",
    ring: "ring-amber-300",
    dot: "bg-amber-400",
  },
  {
    value: "TARDE",
    label: "Tarde",
    bg: "bg-orange-500",
    color: "#f97316",
    text: "text-white",
    hoverBg: "hover:bg-orange-400",
    ring: "ring-orange-300",
    dot: "bg-orange-400",
  },
];

const ESTADO_ICONS: Record<string, string> = {
  PRESENTE: "P",
  AUSENTE: "A",
  LICENCIA: "L",
  TARDE: "T",
};

const ESTADO_ICONS_LUCIDE: Record<string, any> = {
  PRESENTE: UserCheck,
  AUSENTE: UserX,
  LICENCIA: UserMinus,
  TARDE: Clock,
};

const filteredAsistencias = computed(() => {
  if (!searchQuery.value) return asistencias.value;
  const q = searchQuery.value.toLowerCase();
  return asistencias.value.filter(
    (a) =>
      a.estudianteNombre.toLowerCase().includes(q) ||
      a.estudiantePaterno.toLowerCase().includes(q) ||
      a.estudianteMaterno.toLowerCase().includes(q) ||
      a.estudianteNombres.toLowerCase().includes(q),
  );
});

const fechaStr = computed(() => {
  const d = selectedDate.value;
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
});

const today = new Date();

const formattedDate = computed(() => {
  if (!selectedDate.value) return "";
  return selectedDate.value.toLocaleDateString("es-BO", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});

const isToday = computed(() => {
  const d = selectedDate.value;
  return d && d.toDateString() === today.toDateString();
});

const canGoNext = computed(() => {
  const d = selectedDate.value;
  if (!d) return false;
  const next = new Date(d);
  next.setDate(next.getDate() + 1);
  return next <= today;
});

function requireSave(action: () => void) {
  if (isDirty.value) {
    confirm.require({
      message: "Tiene cambios sin guardar. Si continúa se perderán.",
      header: "Cambios sin guardar",
      icon: "pi pi-exclamation-triangle",
      rejectLabel: "Cancelar",
      acceptLabel: "Continuar",
      accept: () => {
        isDirty.value = false;
        action();
      },
    });
  } else {
    action();
  }
}

async function loadPeriodoActual() {
  try {
    const res = await apiClient.get("/periodos-academicos/actual");
    if (res.data?.success) periodoActual.value = res.data.data;
  } catch (error: any) {
    toast.add({
      severity: "warn",
      summary: "Aviso",
      detail:
        error?.response?.data?.message ||
        "No se pudo obtener el periodo actual",
      life: 3000,
    });
  }
}

const DIA_NOMBRES: Record<number, string> = {
  0: "DOMINGO",
  1: "LUNES",
  2: "MARTES",
  3: "MIERCOLES",
  4: "JUEVES",
  5: "VIERNES",
  6: "SABADO",
};

async function loadAsistencias() {
  if (!selectedParalelo.value || !fechaStr.value) return;
  loading.value = true;
  loaded.value = false;
  noHayClases.value = false;
  validationError.value = "";
  asistencias.value = [];
  const minDelay = new Promise((r) => setTimeout(r, 350));
  try {
    const hoy = new Date(fechaStr.value + "T00:00:00");
    const diaSemana = DIA_NOMBRES[hoy.getDay()];
    const [diasRes] = await Promise.all([
      docentePanelService.asistencias
        .diasClase(selectedParalelo.value.id)
        .catch(() => ({ success: false, data: [] })),
      minDelay,
    ]);

    if (diasRes?.success) {
      const tieneClase = diasRes.data.some(
        (d: any) => d.diaSemana === diaSemana,
      );
      if (!tieneClase) {
        noHayClases.value = true;
        loaded.value = true;
        return;
      }
    }

    const [listRes] = await Promise.all([
      docentePanelService.asistencias.list(
        selectedParalelo.value.id,
        fechaStr.value,
      ),
      minDelay,
    ]);

    if (listRes?.success) {
      const sorted = [...(listRes.data || [])].sort((a, b) =>
        a.estudianteNombre.localeCompare(b.estudianteNombre),
      );
      asistencias.value = sorted;
      loaded.value = true;
    }
  } catch (error: any) {
    const msg = error.response?.data?.message || "";
    if (msg.includes("vigencia") || msg.includes("feriado")) {
      validationError.value = msg;
    } else {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: msg || "Error al cargar asistencias",
        life: 5000,
      });
    }
    asistencias.value = [];
  } finally {
    loading.value = false;
  }
}

function setEstado(estudianteId: string, estado: string) {
  const idx = asistencias.value.findIndex(
    (a) => a.estudianteId === estudianteId,
  );
  if (idx !== -1) {
    asistencias.value[idx] = {
      ...asistencias.value[idx],
      estadoAsistencia:
        asistencias.value[idx].estadoAsistencia === estado ? "" : estado,
    };
    asistencias.value = [...asistencias.value];
    isDirty.value = true;
  }
}

function markAllAs(estado: string) {
  asistencias.value = asistencias.value.map((a) => ({
    ...a,
    estadoAsistencia: estado,
  }));
  isDirty.value = true;
}

function prevDay() {
  requireSave(() => {
    const d = new Date(selectedDate.value);
    d.setDate(d.getDate() - 1);
    selectedDate.value = d;
  });
}

function nextDay() {
  requireSave(() => {
    const d = new Date(selectedDate.value);
    d.setDate(d.getDate() + 1);
    if (d <= today) selectedDate.value = d;
  });
}

function goToToday() {
  requireSave(() => {
    selectedDate.value = new Date();
  });
}

function toggleDatePicker(event: Event) {
  if (isDirty.value) {
    requireSave(() => {
      datePickerOp.value.toggle(event);
    });
  } else {
    datePickerOp.value.toggle(event);
  }
}

function onDateSelect() {
  isDirty.value = false;
  datePickerOp.value.hide();
}

const counts = computed(() => {
  const c: Record<string, number> = {
    PRESENTE: 0,
    AUSENTE: 0,
    LICENCIA: 0,
    TARDE: 0,
    SIN_ASIGNAR: 0,
  };
  for (const a of asistencias.value) {
    if (a.estadoAsistencia && c[a.estadoAsistencia] !== undefined)
      c[a.estadoAsistencia]++;
    else c["SIN_ASIGNAR"]++;
  }
  return c;
});

async function guardar() {
  if (!selectedParalelo.value || !fechaStr.value) return;
  const sinAsignar = asistencias.value.filter((a) => !a.estadoAsistencia);
  if (sinAsignar.length > 0) {
    toast.add({
      severity: "warn",
      summary: "Estudiantes sin asignar",
      detail: `${sinAsignar.length} estudiante(s) no tienen estado. Se guardarán como Presente.`,
      life: 4000,
    });
  }
  executeSave();
}

async function executeSave() {
  if (!selectedParalelo.value || !fechaStr.value) return;
  saving.value = true;
  try {
    const res = await docentePanelService.asistencias.save(
      selectedParalelo.value.id,
      {
        fecha: fechaStr.value,
        registros: asistencias.value.map((a) => ({
          estudianteId: a.estudianteId,
          estadoAsistencia: a.estadoAsistencia || "PRESENTE",
        })),
      },
    );
    if (res?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Asistencias guardadas correctamente",
        life: 3000,
      });
      isDirty.value = false;
      await loadAsistencias();
    }
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al guardar asistencias",
      life: 5000,
    });
  } finally {
    saving.value = false;
  }
}

watch(selectedParalelo, (newVal, oldVal) => {
  if (newVal && oldVal && isDirty.value) {
    requireSave(() => {
      loaded.value = false;
      asistencias.value = [];
      loadAsistencias();
    });
  } else if (newVal) {
    loaded.value = false;
    asistencias.value = [];
    loadAsistencias();
  }
});

watch(selectedDate, (oldVal) => {
  if (oldVal && isDirty.value) {
    requireSave(() => {
      loadAsistencias();
    });
  } else if (selectedParalelo.value) {
    loadAsistencias();
  }
});

watch(selectedCurso, () => {
  selectedParalelo.value = null;
  asistencias.value = [];
  loaded.value = false;
});

onMounted(() => {
  fetchMisParalelos();
  loadPeriodoActual();
});
</script>

<template>
  <div class="p-4 lg:p-6 w-full space-y-6">
    <ConfirmDialog />

    <div
      class="bg-white dark:bg-[#161616] rounded-2xl p-5 border border-gray-200 dark:border-[#222] flex flex-wrap items-center gap-4 shadow-sm"
    >
      <div class="min-w-0">
        <h1 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          Asistencias
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Registro de asistencia por paralelo.
        </p>
      </div>
      <div
        v-if="periodoActual"
        class="ml-auto shrink-0 flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800/30"
      >
        <CalendarDays class="w-4 h-4 text-primary-600 dark:text-primary-400" />
        <span
          class="text-xs font-semibold text-primary-700 dark:text-primary-300"
        >
          Gestión Actual:
          <span class="uppercase">{{ periodoActual.nombre }}</span>
        </span>
      </div>
    </div>

    <div
      class="bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222] overflow-hidden shadow-sm"
    >
      <div
        class="p-5 border-b border-gray-100 dark:border-[#222] flex flex-col lg:flex-row lg:items-end gap-4"
      >
        <div class="min-w-0" style="min-width: 180px">
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >
            Curso
          </label>
          <Select
            v-model="selectedCurso"
            :options="cursosUnicos"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Filtrar por curso"
            filter
            filterPlaceholder="Buscar curso..."
            class="w-full"
            :loading="!paralelos.length"
            :disabled="!paralelos.length"
            clearable
            emptyFilterMessage="Sin resultados"
            emptyMessage="No hay cursos disponibles"
          >
            <template #option="slotProps">
              <div class="flex flex-col py-0.5">
                <span class="font-medium">{{ slotProps.option.nombre }}</span>
                <span
                  v-if="slotProps.option.fechaInicio"
                  class="text-[11px] text-gray-400 mt-0.5"
                >
                  {{
                    new Date(slotProps.option.fechaInicio).toLocaleDateString(
                      "es-BO",
                    )
                  }}
                  &rarr;
                  {{
                    slotProps.option.fechaFin
                      ? new Date(slotProps.option.fechaFin).toLocaleDateString(
                          "es-BO",
                        )
                      : "..."
                  }}
                </span>
              </div>
            </template>
          </Select>
        </div>
        <div class="flex-1 min-w-0">
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >
            Paralelo
          </label>
          <Select
            v-model="selectedParalelo"
            :options="paralelosFiltrados"
            optionLabel="nombre"
            placeholder="Seleccionar paralelo"
            class="w-full"
            :loading="!paralelos.length"
            :disabled="!paralelosFiltrados.length"
            emptyFilterMessage="Sin resultados"
            emptyMessage="No hay paralelos disponibles"
          >
            <template #option="slotProps">
              <div class="flex flex-col py-0.5">
                <span class="font-medium">{{ slotProps.option.nombre }}</span>
                <span class="text-[11px] text-gray-400 mt-0.5">
                  {{ slotProps.option.turno }} &middot;
                  {{ slotProps.option.estudiantesCount }} estud.
                  {{
                    slotProps.option.modalidadNombre
                      ? "&middot; " + slotProps.option.modalidadNombre
                      : ""
                  }}
                </span>
                <span
                  v-if="slotProps.option.fechaInicio"
                  class="text-[11px] text-gray-400"
                >
                  {{
                    new Date(slotProps.option.fechaInicio).toLocaleDateString(
                      "es-BO",
                    )
                  }}
                  &rarr;
                  {{
                    slotProps.option.fechaFin
                      ? new Date(slotProps.option.fechaFin).toLocaleDateString(
                          "es-BO",
                        )
                      : "..."
                  }}
                </span>
              </div>
            </template>
          </Select>
        </div>

        <div class="shrink-0">
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >
            Fecha
          </label>
          <div class="flex items-center gap-2">
            <button
              @click="prevDay"
              class="shrink-0 w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#333] transition-colors"
            >
              <ChevronLeft class="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>

            <button
              @click="toggleDatePicker"
              class="flex flex-col items-center justify-center py-2 px-4 rounded-xl bg-gray-50 dark:bg-[#1e1e1e] hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors border border-transparent hover:border-gray-200 dark:hover:border-[#333] cursor-pointer min-w-0"
              style="min-width: 220px"
            >
              <span
                class="text-sm font-semibold text-gray-900 dark:text-white leading-tight whitespace-nowrap"
              >
                {{ formattedDate }}
              </span>
              <span
                class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 leading-tight whitespace-nowrap"
              >
                {{
                  isToday
                    ? "Hoy — haz clic para cambiar"
                    : "Haz clic para cambiar fecha"
                }}
              </span>
            </button>

            <button
              @click="nextDay"
              :disabled="!canGoNext"
              class="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
              :class="
                canGoNext
                  ? 'bg-gray-100 dark:bg-[#222] hover:bg-gray-200 dark:hover:bg-[#333] text-gray-600 dark:text-gray-400'
                  : 'bg-gray-50 dark:bg-[#1a1a1a] text-gray-300 dark:text-gray-600 cursor-not-allowed'
              "
            >
              <ChevronRight class="w-4 h-4" />
            </button>

            <button
              v-if="!isToday"
              @click="goToToday"
              class="shrink-0 px-3 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
            >
              Hoy
            </button>
          </div>

          <Popover ref="datePickerOp" :style="{ maxWidth: '320px' }">
            <div class="p-2">
              <DatePicker
                v-model="selectedDate"
                :maxDate="today"
                inline
                @date-select="onDateSelect"
              />
            </div>
          </Popover>
        </div>
      </div>

      <div v-if="!selectedParalelo" class="p-12 text-center">
        <div
          class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 dark:bg-[#1e1e1e] flex items-center justify-center"
        >
          <GraduationCap class="w-8 h-8 text-gray-300 dark:text-gray-600" />
        </div>
        <p class="text-base font-semibold text-gray-900 dark:text-white">
          Selecciona un paralelo
        </p>
        <p
          class="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xs mx-auto"
        >
          Elige un paralelo para comenzar a registrar asistencias
        </p>
      </div>

      <template v-else-if="loading">
        <div class="p-5 table-datatable-wrapper">
          <DataTable :value="Array(5).fill({})" class="table-datatable">
            <Column header="#">
              <template #body><Skeleton width="1.2rem" /></template>
            </Column>
            <Column header="Estudiante">
              <template #body>
                <div class="flex items-center gap-3">
                  <Skeleton shape="circle" size="2.25rem" />
                  <Skeleton width="14rem" height="1rem" />
                </div>
              </template>
            </Column>
            <Column header="P">
              <template #body
                ><div class="flex justify-center">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                    borderRadius="0.5rem"
                  /></div
              ></template>
            </Column>
            <Column header="A">
              <template #body
                ><div class="flex justify-center">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                    borderRadius="0.5rem"
                  /></div
              ></template>
            </Column>
            <Column header="L">
              <template #body
                ><div class="flex justify-center">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                    borderRadius="0.5rem"
                  /></div
              ></template>
            </Column>
            <Column header="T">
              <template #body
                ><div class="flex justify-center">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                    borderRadius="0.5rem"
                  /></div
              ></template>
            </Column>
          </DataTable>
        </div>
      </template>

      <template v-else-if="asistencias.length > 0">
        <div
          class="px-5 py-4 border-b border-gray-100 dark:border-[#222] bg-gray-50/50 dark:bg-[#111] flex flex-wrap items-center gap-2"
        >
          <span
            class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1"
          >
            Marcar todos:
          </span>
          <Button
            v-for="estado in ESTADOS"
            :key="estado.value"
            :style="{ backgroundColor: estado.color }"
            class="!text-white !min-w-max !whitespace-nowrap !text-xs !py-1.5 !px-3 !rounded-lg !border-0 transition-all duration-150 hover:opacity-80"
            @click="markAllAs(estado.value)"
          >
            <span
              class="w-3.5 h-3.5 mr-1.5 inline-flex items-center justify-center text-[10px] font-bold rounded bg-black/10 dark:bg-white/10"
              >{{ ESTADO_ICONS[estado.value] }}</span
            >
            {{ estado.label }}
          </Button>
        </div>

        <div class="p-5">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-1 mb-4">
            <span
              class="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"
            >
              <span class="w-2 h-2 rounded-full bg-green-400"></span>
              Presentes:
              <strong class="text-gray-700 dark:text-gray-200">{{
                counts.PRESENTE
              }}</strong>
            </span>
            <span
              class="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"
            >
              <span class="w-2 h-2 rounded-full bg-red-400"></span>
              Ausentes:
              <strong class="text-gray-700 dark:text-gray-200">{{
                counts.AUSENTE
              }}</strong>
            </span>
            <span
              class="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"
            >
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              Licencias:
              <strong class="text-gray-700 dark:text-gray-200">{{
                counts.LICENCIA
              }}</strong>
            </span>
            <span
              class="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"
            >
              <span class="w-2 h-2 rounded-full bg-orange-400"></span>
              Tardes:
              <strong class="text-gray-700 dark:text-gray-200">{{
                counts.TARDE
              }}</strong>
            </span>
            <span class="flex items-center gap-1.5 text-xs text-gray-400">
              <span
                class="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600"
              ></span>
              Sin asignar:
              <strong class="text-gray-500 dark:text-gray-400">{{
                counts.SIN_ASIGNAR
              }}</strong>
            </span>
            <span class="ml-auto text-xs text-gray-400 dark:text-gray-500">
              {{ asistencias.length }} estudiante{{
                asistencias.length !== 1 ? "s" : ""
              }}
            </span>
            <span
              v-if="isDirty"
              class="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md"
            >
              Sin guardar
            </span>
          </div>

          <div class="table-list-toolbar !border-none !px-0">
            <div class="table-toolbar-row">
              <SearchField
                v-model="searchQuery"
                placeholder="Buscar estudiante por nombre..."
              />
            </div>
          </div>
          <DataTable
            :value="filteredAsistencias"
            sortField="estudianteNombre"
            :sortOrder="1"
            :paginator="true"
            :rows="10"
            class="table-datatable"
            dataKey="estudianteId"
            responsiveLayout="scroll"
          >
            <Column header="#" headerStyle="width: 3.5rem">
              <template #body="slotProps">
                <span class="table-entity-sub font-medium">{{
                  (slotProps.index + 1).toString().padStart(2, "0")
                }}</span>
              </template>
            </Column>
            <Column
              field="estudianteNombre"
              header="Estudiante"
              sortable
              headerStyle="min-width: 16rem"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full bg-gray-900 dark:bg-white flex items-center justify-center text-white dark:text-gray-900 text-xs font-bold shrink-0 shadow-sm"
                  >
                    {{
                      avatarInitials(
                        slotProps.data.estudiantePaterno,
                        slotProps.data.estudianteNombres,
                      )
                    }}
                  </div>
                  <div class="min-w-0 leading-tight">
                    <span class="table-entity-name">{{
                      slotProps.data.estudiantePaterno
                    }}</span>
                    <span
                      v-if="slotProps.data.estudianteMaterno"
                      class="table-entity-name ml-1"
                      >{{ slotProps.data.estudianteMaterno }}</span
                    >
                    <span class="table-entity-name ml-1.5">{{
                      slotProps.data.estudianteNombres
                    }}</span>
                  </div>
                </div>
              </template>
            </Column>
            <Column
              v-for="estado in ESTADOS"
              :key="estado.value"
              headerStyle="width: 5rem"
            >
              <template #header>
                <div class="flex flex-col items-center gap-1 cursor-default">
                  <component
                    :is="ESTADO_ICONS_LUCIDE[estado.value]"
                    class="w-4 h-4"
                    :class="estado.dot.replace('bg-', 'text-')"
                  />
                  <span class="text-[10px] font-semibold leading-tight">{{
                    estado.label
                  }}</span>
                </div>
              </template>
              <template #body="slotProps">
                <div class="flex justify-center">
                  <button
                    @click="
                      setEstado(slotProps.data.estudianteId, estado.value)
                    "
                    class="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 text-xs font-bold"
                    :class="[
                      slotProps.data.estadoAsistencia === estado.value
                        ? `${estado.bg} ${estado.text} shadow-sm ring-2 ${estado.ring} ring-offset-2 dark:ring-offset-[#161616]`
                        : 'bg-gray-50 dark:bg-[#222] text-gray-400 dark:text-gray-500 ' +
                          estado.hoverBg +
                          ' hover:text-white hover:shadow-sm',
                    ]"
                    :title="estado.label"
                  >
                    {{ ESTADO_ICONS[estado.value] }}
                  </button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>

        <div
          class="px-5 py-4 border-t border-gray-100 dark:border-[#222] flex justify-end bg-gray-50/50 dark:bg-[#111]"
        >
          <Button
            :loading="saving"
            @click="guardar"
            class="!bg-[var(--p-primary-700)] !text-white !border-none !min-w-max !whitespace-nowrap !px-6 !rounded-xl !shadow-md hover:!shadow-lg !transition-all"
          >
            <Save class="w-4 h-4 mr-2" />
            {{ saving ? "Guardando..." : "Guardar Asistencias" }}
          </Button>
        </div>
      </template>

      <div v-else-if="validationError" class="p-12 text-center">
        <div
          class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 dark:bg-red-900/10 flex items-center justify-center"
        >
          <CalendarDays class="w-8 h-8 text-red-400 dark:text-red-500" />
        </div>
        <p class="text-base font-semibold text-red-600 dark:text-red-400">
          Fecha no válida
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {{ validationError }}
        </p>
      </div>

      <div v-else-if="noHayClases" class="p-12 text-center">
        <div
          class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center"
        >
          <CalendarDays class="w-8 h-8 text-amber-500 dark:text-amber-400" />
        </div>
        <p class="text-base font-semibold text-gray-900 dark:text-white">
          No se puede tomar asistencia
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Este día no hay clases programadas en este paralelo
        </p>
      </div>

      <div
        v-else-if="loaded && asistencias.length === 0"
        class="p-12 text-center"
      >
        <div
          class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 dark:bg-[#1e1e1e] flex items-center justify-center"
        >
          <CheckCircle2 class="w-8 h-8 text-gray-300 dark:text-gray-600" />
        </div>
        <p class="text-base font-semibold text-gray-900 dark:text-white">
          No hay estudiantes en este paralelo
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Este paralelo no tiene estudiantes registrados
        </p>
      </div>
    </div>
  </div>
</template>

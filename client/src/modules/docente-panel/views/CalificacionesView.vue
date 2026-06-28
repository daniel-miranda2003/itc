<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useToast } from "primevue/usetoast";
import { useConfirm } from "primevue/useconfirm";
import { apiClient } from "@/core/http/axios";
import { docentePanelService } from "@/modules/docente-panel/services/docentePanelService";
import { useDocentePanel } from "@/modules/docente-panel/composables/useDocentePanel";
import type {
  ParaleloInfo,
  ActividadInfo,
  CalificacionInfo,
  PoliticaCalificacionInfo,
} from "@/modules/docente-panel/types";
import Select from "primevue/select";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import Textarea from "primevue/textarea";
import Calendar from "primevue/calendar";
import ToggleSwitch from "primevue/toggleswitch";
import Skeleton from "primevue/skeleton";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ConfirmDialog from "primevue/confirmdialog";
import SearchField from "@/shared/components/table/SearchField.vue";
import {
  Plus,
  Save,
  Eye,
  BookOpen,
  GraduationCap,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BarChart3,
  Pencil,
  CalendarDays,
  Users,
} from "lucide-vue-next";

const toast = useToast();
const confirm = useConfirm();
const { paralelos, fetchMisParalelos } = useDocentePanel();

const selectedCurso = ref<string | null>(null);
const selectedParalelo = ref<ParaleloInfo | null>(null);
const actividades = ref<ActividadInfo[]>([]);
const selectedActividad = ref<ActividadInfo | null>(null);
const calificaciones = ref<CalificacionInfo[]>([]);
const politicas = ref<PoliticaCalificacionInfo | null>(null);
const periodoActual = ref<{
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
} | null>(null);

const loadingActividades = ref(false);
const loadingCalif = ref(false);
const saving = ref(false);
const publishing = ref(false);
const searchQuery = ref("");

const showActividadDialog = ref(false);
const editingActividad = ref<ActividadInfo | null>(null);
const formActividad = ref({
  titulo: "",
  descripcion: "",
  tipo: "OTRO" as string,
  pesoPct: null as number | null,
  fechaEntrega: null as Date | null,
  publicada: false,
});

const TIPOS = [
  {
    value: "EXAMEN",
    label: "Examen",
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  },
  {
    value: "PRACTICA",
    label: "Práctica",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  {
    value: "TAREA",
    label: "Tarea",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  {
    value: "PROYECTO",
    label: "Proyecto",
    color:
      "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  },
  {
    value: "OTRO",
    label: "Otro",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
];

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

const getTipoBadge = (tipo: string) =>
  TIPOS.find((t) => t.value === tipo) || TIPOS[4];

const totalCalif = computed(() => calificaciones.value.length);
const promedio = computed(() => {
  if (calificaciones.value.length === 0) return 0;
  const sum = calificaciones.value.reduce(
    (acc, c) => acc + (c.puntaje || 0),
    0,
  );
  return (sum / calificaciones.value.length).toFixed(1);
});
const aprobados = computed(() => {
  if (!politicas.value) return 0;
  return calificaciones.value.filter(
    (c) => (c.puntaje || 0) >= politicas.value!.puntajeMinAprobacion,
  ).length;
});
const reprobados = computed(() => totalCalif.value - aprobados.value);

const filteredCalificaciones = computed(() => {
  if (!searchQuery.value) return calificaciones.value;
  const q = searchQuery.value.toLowerCase();
  return calificaciones.value.filter(
    (c) =>
      c.estudianteNombre.toLowerCase().includes(q) ||
      c.estudianteApellido.toLowerCase().includes(q),
  );
});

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

async function loadActividades() {
  if (!selectedParalelo.value) return;
  loadingActividades.value = true;
  try {
    const res = await docentePanelService.actividades.list(
      selectedParalelo.value.id,
    );
    if (res?.success) {
      const oldId = selectedActividad.value?.id;
      actividades.value = res.data;
      if (oldId) {
        const match = res.data.find((a: ActividadInfo) => a.id === oldId);
        if (match) {
          selectedActividad.value = match;
        }
      }
    }
  } catch {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Error al cargar actividades",
      life: 3000,
    });
  } finally {
    loadingActividades.value = false;
  }
}

async function loadPoliticas() {
  if (!selectedParalelo.value) return;
  try {
    const res = await docentePanelService.calificaciones.politicas(
      selectedParalelo.value.id,
    );
    if (res?.success) politicas.value = res.data;
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error?.response?.data?.message ||
        "Error al cargar políticas de calificación",
      life: 3000,
    });
  }
}

async function loadCalificaciones() {
  if (!selectedActividad.value) return;
  loadingCalif.value = true;
  try {
    const res = await docentePanelService.calificaciones.list(
      selectedActividad.value.id,
    );
    if (res?.success) calificaciones.value = res.data;
  } catch {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Error al cargar calificaciones",
      life: 3000,
    });
  } finally {
    loadingCalif.value = false;
  }
}

function openNewActividad() {
  editingActividad.value = null;
  formActividad.value = {
    titulo: "",
    descripcion: "",
    tipo: "OTRO",
    pesoPct: null,
    fechaEntrega: null,
    publicada: false,
  };
  showActividadDialog.value = true;
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  if (!isNaN(d.getTime())) return d;
  const parsed = Date.parse(
    value.replace(
      /(\d+) de (\w+) de (\d+),? (\d+):(\d+)/,
      (_, day, month, year, hour, min) => {
        const meses: Record<string, string> = {
          enero: "01",
          febrero: "02",
          marzo: "03",
          abril: "04",
          mayo: "05",
          junio: "06",
          julio: "07",
          agosto: "08",
          septiembre: "09",
          octubre: "10",
          noviembre: "11",
          diciembre: "12",
        };
        return `${year}-${meses[month.toLowerCase()] || "01"}-${day.padStart(2, "0")}T${hour.padStart(2, "0")}:${min}:00`;
      },
    ),
  );
  return isNaN(parsed) ? null : new Date(parsed);
}

function openEditActividad(act: ActividadInfo) {
  editingActividad.value = act;
  formActividad.value = {
    titulo: act.titulo,
    descripcion: act.descripcion || "",
    tipo: act.tipo,
    pesoPct: act.pesoPct ?? null,
    fechaEntrega: parseDate(act.fechaEntrega),
    publicada: act.publicada,
  };
  showActividadDialog.value = true;
}

async function saveActividad() {
  if (!selectedParalelo.value) return;
  saving.value = true;
  try {
    if (editingActividad.value) {
      const res = await docentePanelService.actividades.update(
        editingActividad.value.id,
        {
          titulo: formActividad.value.titulo,
          descripcion: formActividad.value.descripcion || null,
          tipo: formActividad.value.tipo,
          pesoPct: formActividad.value.pesoPct ?? null,
          fechaEntrega: formActividad.value.fechaEntrega?.toISOString() || null,
          publicada: formActividad.value.publicada,
        },
      );
      if (res?.success) {
        toast.add({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad actualizada",
          life: 3000,
        });
      }
    } else {
      const res = await docentePanelService.actividades.create(
        selectedParalelo.value.id,
        {
          titulo: formActividad.value.titulo,
          descripcion: formActividad.value.descripcion || undefined,
          tipo: formActividad.value.tipo,
          pesoPct: formActividad.value.pesoPct ?? undefined,
          fechaEntrega:
            formActividad.value.fechaEntrega?.toISOString() || undefined,
          publicada: formActividad.value.publicada,
        },
      );
      if (res?.success) {
        toast.add({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad creada",
          life: 3000,
        });
      }
    }
    showActividadDialog.value = false;
    await loadActividades();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al guardar actividad",
      life: 5000,
    });
  } finally {
    saving.value = false;
  }
}

function confirmDeshabilitar(act: ActividadInfo) {
  confirm.require({
    message: `¿Deshabilitar "${act.titulo}"? Se ocultará de la lista de actividades.`,
    header: "Deshabilitar actividad",
    icon: "pi pi-exclamation-triangle",
    rejectLabel: "Cancelar",
    acceptLabel: "Deshabilitar",
    accept: () => deshabilitarActividad(act),
  });
}

async function deshabilitarActividad(act: ActividadInfo) {
  try {
    const res = await docentePanelService.actividades.update(act.id, {
      estado: false,
    });
    if (res?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Actividad deshabilitada",
        life: 3000,
      });
      await loadActividades();
    }
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error.response?.data?.message || "Error al deshabilitar actividad",
      life: 5000,
    });
  }
}

function toggleActividad(act: ActividadInfo) {
  if (selectedActividad.value?.id === act.id) {
    selectedActividad.value = null;
  } else {
    selectedActividad.value = act;
  }
}

function updatePuntaje(estudianteId: string, val: number) {
  const idx = calificaciones.value.findIndex(
    (c) => c.estudianteId === estudianteId,
  );
  if (idx !== -1) calificaciones.value[idx].puntaje = val;
}

function gradeInputClass(puntaje: number): Record<string, boolean> {
  if (!politicas.value || puntaje <= 0) return {};
  return {
    "!border-green-400 !bg-green-50 dark:!bg-green-900/10":
      puntaje >= politicas.value.puntajeMinAprobacion,
    "!border-red-400 !bg-red-50 dark:!bg-red-900/10":
      puntaje < politicas.value.puntajeMinAprobacion,
  };
}

function setAllPuntajes(val: number) {
  calificaciones.value.forEach((c) => (c.puntaje = val));
}

function confirmSave() {
  confirm.require({
    message: "¿Estás seguro de guardar las calificaciones?",
    header: "Confirmar guardado",
    icon: "pi pi-exclamation-triangle",
    accept: () => saveCalificaciones(),
  });
}

async function saveCalificaciones() {
  if (!selectedActividad.value) return;
  saving.value = true;
  try {
    const res = await docentePanelService.calificaciones.save(
      selectedActividad.value.id,
      {
        registros: calificaciones.value.map((c) => ({
          estudianteId: c.estudianteId,
          puntaje: c.puntaje || 0,
        })),
      },
    );
    if (res?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Calificaciones guardadas",
        life: 3000,
      });
    }
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error.response?.data?.message || "Error al guardar calificaciones",
      life: 5000,
    });
  } finally {
    saving.value = false;
  }
}

async function publishCalificaciones() {
  if (!selectedActividad.value) return;
  publishing.value = true;
  try {
    const res = await docentePanelService.calificaciones.publish(
      selectedActividad.value.id,
    );
    if (res?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Calificaciones publicadas",
        life: 3000,
      });
      await loadActividades();
      await loadCalificaciones();
    }
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al publicar",
      life: 5000,
    });
  } finally {
    publishing.value = false;
  }
}

watch(selectedCurso, () => {
  selectedParalelo.value = null;
  actividades.value = [];
  selectedActividad.value = null;
  calificaciones.value = [];
  politicas.value = null;
});

watch(selectedParalelo, () => {
  actividades.value = [];
  selectedActividad.value = null;
  calificaciones.value = [];
  politicas.value = null;
  if (selectedParalelo.value) {
    loadActividades();
    loadPoliticas();
  }
});

watch(selectedActividad, () => {
  calificaciones.value = [];
  if (selectedActividad.value) loadCalificaciones();
});

onMounted(() => {
  fetchMisParalelos();
  loadPeriodoActual();
});
</script>

<template>
  <div class="p-4 lg:p-6 w-full space-y-6">
    <div
      class="bg-white dark:bg-[#161616] rounded-2xl p-5 border border-gray-200 dark:border-[#222] flex flex-wrap items-center gap-4 shadow-sm"
    >
      <div class="min-w-0">
        <h1 class="text-xl font-bold text-gray-900 dark:text-white mt-1">
          Gestión de Calificaciones
        </h1>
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
          Para gestionar actividades y calificaciones
        </p>
      </div>

      <template v-else>
        <div
          class="p-5 border-b border-gray-100 dark:border-[#222] flex items-center justify-between gap-3 flex-wrap"
        >
          <h2
            class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2"
          >
            <BookOpen class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            Actividades
            <span class="text-sm font-normal text-gray-400"
              >({{ actividades.length }})</span
            >
          </h2>
          <Button
            @click="openNewActividad"
            class="!bg-[var(--p-primary-700)] !text-white !border-none !min-w-max !whitespace-nowrap !text-sm !rounded-xl"
          >
            <Plus class="w-4 h-4 mr-1.5" />
            Nueva Actividad
          </Button>
        </div>

        <div v-if="loadingActividades" class="p-5 space-y-2">
          <Skeleton v-for="i in 3" :key="i" height="72px" borderRadius="12px" />
        </div>

        <div v-else-if="actividades.length === 0" class="p-10 text-center">
          <div
            class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gray-50 dark:bg-[#1e1e1e] flex items-center justify-center"
          >
            <FileText class="w-7 h-7 text-gray-300 dark:text-gray-600" />
          </div>
          <p class="text-base font-semibold text-gray-900 dark:text-white">
            No hay actividades
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Crea una actividad para empezar a calificar
          </p>
        </div>

        <div v-else class="divide-y divide-gray-100 dark:divide-[#222]">
          <div
            v-for="act in actividades"
            :key="act.id"
            @click="toggleActividad(act)"
            class="flex items-center gap-4 p-4 cursor-pointer transition-colors"
            :class="
              selectedActividad?.id === act.id
                ? 'bg-primary-50 dark:bg-primary-900/10'
                : 'hover:bg-gray-50 dark:hover:bg-[#1a1a1a]'
            "
          >
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm"
              :class="
                act.tipo === 'EXAMEN'
                  ? 'bg-red-500'
                  : act.tipo === 'PRACTICA'
                    ? 'bg-blue-500'
                    : act.tipo === 'TAREA'
                      ? 'bg-green-500'
                      : act.tipo === 'PROYECTO'
                        ? 'bg-violet-500'
                        : 'bg-gray-500'
              "
            >
              {{ act.titulo.charAt(0) }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span
                  class="font-semibold text-gray-900 dark:text-white truncate"
                  >{{ act.titulo }}</span
                >
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="getTipoBadge(act.tipo).color"
                  >{{ act.tipo }}</span
                >
                <span
                  v-if="act.publicada"
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                  >Publicada</span
                >
                <span
                  v-else
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                  >No publicada</span
                >
              </div>
              <div class="flex items-center gap-3 mt-1 text-xs text-gray-400">
                <span v-if="act.pesoPct !== null && act.pesoPct !== undefined"
                  >Peso: {{ act.pesoPct }}%</span
                >
                <span v-if="act.fechaEntrega">{{
                  parseDate(act.fechaEntrega)?.toLocaleDateString("es-EC") ||
                  act.fechaEntrega
                }}</span>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button
                @click.stop="openEditActividad(act)"
                class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                title="Editar actividad"
              >
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button
                @click.stop="confirmDeshabilitar(act)"
                class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                title="Deshabilitar actividad"
              >
                <XCircle class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="selectedActividad"
          class="border-t border-gray-200 dark:border-[#222]"
        >
          <div
            class="p-5 bg-gray-50/50 dark:bg-[#111] border-b border-gray-100 dark:border-[#222]"
          >
            <div
              class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <h3
                  class="font-bold text-gray-900 dark:text-white flex items-center gap-2"
                >
                  <BarChart3
                    class="w-4 h-4 text-primary-600 dark:text-primary-400"
                  />
                  {{ selectedActividad.titulo }}
                </h3>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ selectedActividad.descripcion || "Sin descripción" }}
                  <span v-if="selectedActividad.pesoPct !== null">
                    &middot; Peso: {{ selectedActividad.pesoPct }}%</span
                  >
                </p>
              </div>
              <div class="flex items-center gap-2">
                <Button
                  @click="confirmSave"
                  :loading="saving"
                  class="!bg-[var(--p-primary-700)] !text-white !border-none !min-w-max !whitespace-nowrap !text-sm !rounded-xl"
                >
                  <Save class="w-3.5 h-3.5 mr-1.5" />
                  Guardar
                </Button>
                <Button
                  v-if="!selectedActividad.publicada"
                  @click="publishCalificaciones"
                  :loading="publishing"
                  class="!bg-green-600 !text-white !border-none !min-w-max !whitespace-nowrap !text-sm !rounded-xl"
                >
                  <Eye class="w-3.5 h-3.5 mr-1.5" />
                  Publicar
                </Button>
              </div>
            </div>

            <div
              v-if="politicas"
              class="flex flex-wrap items-center gap-3 mt-4"
            >
              <div
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 text-xs"
              >
                <CheckCircle2 class="w-3.5 h-3.5 text-green-500 shrink-0" />
                Nota mín: <strong>{{ politicas.puntajeMinAprobacion }}</strong>
              </div>
              <div
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 text-xs"
              >
                <AlertTriangle class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                Asistencia mín:
                <strong>{{ politicas.asistenciaMinPct }}%</strong>
              </div>
              <div
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs"
              >
                Promedio: <strong>{{ promedio }}</strong>
              </div>
              <div
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs"
              >
                Aprobados: <strong>{{ aprobados }}</strong>
              </div>
              <div
                class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs"
              >
                Reprobados: <strong>{{ reprobados }}</strong>
              </div>
            </div>
          </div>

          <div v-if="loadingCalif" class="p-5 table-datatable-wrapper">
            <DataTable :value="Array(5).fill({})" class="table-datatable">
              <Column header="#">
                <template #body><Skeleton width="1.2rem" /></template>
              </Column>
              <Column header="Estudiante">
                <template #body>
                  <div class="flex items-center gap-3">
                    <Skeleton shape="circle" size="2.25rem" />
                    <Skeleton width="12rem" height="1rem" />
                  </div>
                </template>
              </Column>
              <Column header="Puntaje">
                <template #body
                  ><div class="flex justify-center">
                    <Skeleton
                      width="6rem"
                      height="2rem"
                      borderRadius="0.5rem"
                    /></div
                ></template>
              </Column>
              <Column header="Estado">
                <template #body
                  ><div class="flex justify-center">
                    <Skeleton
                      width="5rem"
                      height="1.2rem"
                      borderRadius="0.5rem"
                    /></div
                ></template>
              </Column>
            </DataTable>
          </div>

          <div v-else-if="calificaciones.length > 0">
            <div class="table-list-toolbar !border-none !px-5">
              <div class="table-toolbar-row">
                <SearchField
                  v-model="searchQuery"
                  placeholder="Buscar estudiante..."
                />
                <div class="flex items-center gap-1 ml-4">
                  <Button
                    @click="
                      setAllPuntajes(politicas?.puntajeMinAprobacion ?? 0)
                    "
                    title="Poner nota mínima a todos"
                    class="!text-xs !py-1 !px-2 !rounded-lg !border !border-gray-200 dark:!border-[#333] !bg-white dark:!bg-[#222] !text-gray-600 dark:!text-gray-300 !min-w-max"
                    >Mín {{ politicas?.puntajeMinAprobacion ?? 0 }}</Button
                  >
                  <Button
                    @click="setAllPuntajes(Number(promedio))"
                    title="Poner promedio a todos"
                    class="!text-xs !py-1 !px-2 !rounded-lg !border !border-gray-200 dark:!border-[#333] !bg-white dark:!bg-[#222] !text-gray-600 dark:!text-gray-300 !min-w-max"
                    >Prom. {{ promedio }}</Button
                  >
                  <Button
                    @click="setAllPuntajes(0)"
                    title="Poner 0 a todos"
                    class="!text-xs !py-1 !px-2 !rounded-lg !border !border-gray-200 dark:!border-[#333] !bg-white dark:!bg-[#222] !text-gray-600 dark:!text-gray-300 !min-w-max"
                    >0</Button
                  >
                </div>
                <div
                  class="ml-auto flex items-center gap-2 text-xs text-gray-400"
                >
                  <Users class="w-3.5 h-3.5" />
                  {{ calificaciones.length }} estudiante{{
                    calificaciones.length !== 1 ? "s" : ""
                  }}
                </div>
              </div>
            </div>

            <DataTable
              :value="filteredCalificaciones"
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
                headerStyle="min-width: 14rem"
              >
                <template #body="slotProps">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm"
                    >
                      {{
                        (
                          slotProps.data.estudianteApellido ||
                          slotProps.data.estudianteNombre
                        ).charAt(0)
                      }}
                    </div>
                    <div class="min-w-0 leading-tight">
                      <span class="table-entity-name"
                        >{{ slotProps.data.estudianteApellido }}
                        {{ slotProps.data.estudianteNombre }}</span
                      >
                    </div>
                  </div>
                </template>
              </Column>
              <Column
                field="puntaje"
                header="Puntaje"
                sortable
                headerStyle="width: 9rem"
              >
                <template #body="slotProps">
                  <div class="flex justify-center">
                    <div class="relative">
                      <InputNumber
                        :modelValue="slotProps.data.puntaje"
                        @update:modelValue="
                          (val) =>
                            updatePuntaje(slotProps.data.estudianteId, val ?? 0)
                        "
                        :min="0"
                        :max="100"
                        :minFractionDigits="1"
                        :maxFractionDigits="1"
                        class="w-24"
                        :class="gradeInputClass(slotProps.data.puntaje)"
                        fluid
                      />
                      <span
                        v-if="slotProps.data.puntaje > 0 && politicas"
                        class="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-[#1e1e1e]"
                        :class="
                          slotProps.data.puntaje >=
                          politicas.puntajeMinAprobacion
                            ? 'bg-green-500'
                            : 'bg-red-500'
                        "
                      />
                    </div>
                  </div>
                </template>
              </Column>
              <Column header="Estado" headerStyle="width: 8rem">
                <template #body="slotProps">
                  <div class="flex justify-center">
                    <div v-if="slotProps.data.puntaje > 0 && politicas">
                      <span
                        v-if="
                          slotProps.data.puntaje >=
                          politicas.puntajeMinAprobacion
                        "
                        class="inline-flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400"
                      >
                        <CheckCircle2 class="w-3.5 h-3.5" /> Aprobado
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400"
                      >
                        <XCircle class="w-3.5 h-3.5" /> Reprobado
                      </span>
                    </div>
                    <span v-else class="text-xs text-gray-400">&mdash;</span>
                  </div>
                </template>
              </Column>
            </DataTable>
          </div>

          <div v-else class="p-10 text-center">
            <div
              class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gray-50 dark:bg-[#1e1e1e] flex items-center justify-center"
            >
              <FileText class="w-7 h-7 text-gray-300 dark:text-gray-600" />
            </div>
            <p class="text-base font-semibold text-gray-900 dark:text-white">
              Sin calificaciones
            </p>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
              No hay estudiantes registrados en esta actividad
            </p>
          </div>
        </div>
      </template>
    </div>

    <Dialog
      v-model:visible="showActividadDialog"
      :header="editingActividad ? 'Editar Actividad' : 'Nueva Actividad'"
      :modal="true"
      class="w-full max-w-lg"
      :style="{ borderRadius: '16px' }"
    >
      <div class="space-y-4">
        <div>
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1"
            >Título *</label
          >
          <InputText
            v-model="formActividad.titulo"
            class="w-full"
            placeholder="Ej: Examen Parcial 1"
          />
        </div>
        <div>
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1"
            >Descripción</label
          >
          <Textarea
            v-model="formActividad.descripcion"
            class="w-full"
            rows="3"
            placeholder="Descripción de la actividad..."
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label
              class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1"
              >Tipo</label
            >
            <Select
              v-model="formActividad.tipo"
              :options="TIPOS"
              optionLabel="label"
              optionValue="value"
              class="w-full"
            />
          </div>
          <div>
            <label
              class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1"
              >Peso (%)</label
            >
            <InputNumber
              v-model="formActividad.pesoPct"
              :min="0"
              :max="100"
              class="w-full"
              fluid
            />
          </div>
        </div>
        <div>
          <label
            class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1"
            >Fecha de entrega</label
          >
          <Calendar v-model="formActividad.fechaEntrega" class="w-full" />
        </div>
        <div
          v-if="editingActividad"
          class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-[#222]"
        >
          <div>
            <p class="text-sm font-medium text-gray-900 dark:text-white">
              Publicar actividad
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Los estudiantes podrán ver esta actividad
            </p>
          </div>
          <ToggleSwitch v-model="formActividad.publicada" />
        </div>
      </div>
      <template #footer>
        <Button
          label="Cancelar"
          @click="showActividadDialog = false"
          class="!text-gray-600 !bg-gray-100 dark:!bg-[#222] dark:!text-gray-300 !border-none !rounded-xl"
        />
        <Button
          :label="editingActividad ? 'Actualizar' : 'Crear'"
          :loading="saving"
          @click="saveActividad"
          class="!bg-[var(--p-primary-700)] !text-white !border-none !rounded-xl"
        />
      </template>
    </Dialog>
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useToast } from "primevue/usetoast";
import { adminPanelService } from "@/modules/admin-panel/services/adminPanelService";
import type {
  AdminParaleloInfo,
  AdminActividadInfo,
  AdminCalificacionInfo,
  AdminPoliticaCalificacionInfo,
} from "@/modules/admin-panel/types";
import Select from "primevue/select";
import Button from "primevue/button";
import InputNumber from "primevue/inputnumber";
import Skeleton from "primevue/skeleton";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import SearchField from "@/shared/components/table/SearchField.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import {
  FileText,
  GraduationCap,
  School,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronRight,
  ChevronDown,
} from "lucide-vue-next";

const toast = useToast();
const { can } = usePermiso();
const paralelos = ref<AdminParaleloInfo[]>([]);
const loadingParalelos = ref(true);
const selectedCurso = ref<string | null>(null);
const selectedPeriodo = ref<string | null>(null);

const periodosUnicos = computed(() => {
  const set = new Set<string>();
  for (const p of paralelos.value) {
    if (p.periodoNombre) set.add(p.periodoNombre);
  }
  return Array.from(set).sort();
});
const selectedParalelo = ref<AdminParaleloInfo | null>(null);
const actividades = ref<AdminActividadInfo[]>([]);
const selectedActividad = ref<AdminActividadInfo | null>(null);
const calificaciones = ref<AdminCalificacionInfo[]>([]);
const politicas = ref<AdminPoliticaCalificacionInfo | null>(null);
const loadingActividades = ref(false);
const loadingCalif = ref(false);
const saving = ref(false);
const publishing = ref(false);
const searchQuery = ref("");
const isDirty = ref(false);

const TIPO_CONFIG: Record<string, { color: string; bg: string }> = {
  EXAMEN: {
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-100 dark:bg-red-900/20",
  },
  PRACTICA: {
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-900/20",
  },
  TAREA: {
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-100 dark:bg-green-900/20",
  },
  PROYECTO: {
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-100 dark:bg-violet-900/20",
  },
  OTRO: {
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-100 dark:bg-gray-900/20",
  },
};

const TIPO_LABEL: Record<string, string> = {
  EXAMEN: "Examen",
  PRACTICA: "Práctica",
  TAREA: "Tarea",
  PROYECTO: "Proyecto",
  OTRO: "Otro",
};

const cursosUnicos = computed(() => {
  const map = new Map<string, string>();
  for (const p of paralelos.value) {
    if (selectedPeriodo.value && p.periodoNombre !== selectedPeriodo.value)
      continue;
    if (!map.has(p.cursoId)) map.set(p.cursoId, p.cursoNombre);
  }
  return Array.from(map.entries()).map(([id, nombre]) => ({ id, nombre }));
});

const paralelosFiltrados = computed(() => {
  let filtered = paralelos.value;
  if (selectedPeriodo.value) {
    filtered = filtered.filter(
      (p) => p.periodoNombre === selectedPeriodo.value,
    );
  }
  if (selectedCurso.value) {
    filtered = filtered.filter((p) => p.cursoId === selectedCurso.value);
  }
  return filtered;
});

const filteredCalificaciones = computed(() => {
  if (!searchQuery.value) return calificaciones.value;
  const q = searchQuery.value.toLowerCase();
  return calificaciones.value.filter(
    (c) =>
      c.estudianteNombre.toLowerCase().includes(q) ||
      c.estudianteApellido.toLowerCase().includes(q),
  );
});

const puntajeMinimo = computed(
  () => politicas.value?.puntajeMinAprobacion ?? 51,
);
const promedio = computed(() => {
  if (!calificaciones.value.length) return 0;
  const total = calificaciones.value.reduce((s, c) => s + c.puntaje, 0);
  return Math.round((total / calificaciones.value.length) * 10) / 10;
});
const aprobados = computed(
  () =>
    calificaciones.value.filter((c) => c.puntaje >= puntajeMinimo.value).length,
);
const reprobados = computed(
  () =>
    calificaciones.value.filter(
      (c) => c.puntaje > 0 && c.puntaje < puntajeMinimo.value,
    ).length,
);
const sinNota = computed(
  () => calificaciones.value.filter((c) => c.puntaje === 0).length,
);

const sortedActividades = computed(() => {
  return [...actividades.value].sort((a, b) => {
    const dateA = a.fechaEntrega || a.creadoEn;
    const dateB = b.fechaEntrega || b.creadoEn;
    if (!dateA) return 1;
    if (!dateB) return -1;
    return dateB.localeCompare(dateA);
  });
});

function toggleActividad(act: AdminActividadInfo) {
  if (selectedActividad.value?.id === act.id) {
    selectedActividad.value = null;
    calificaciones.value = [];
  } else {
    selectedActividad.value = act;
    loadCalificaciones();
  }
}

function formatearFecha(fecha: string | null | undefined): string {
  if (!fecha) return "";
  const d = new Date(fecha);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString("es-BO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  return fecha.split(",")[0];
}

function nombreCompleto(
  estudianteNombre: string,
  estudianteApellido: string,
): string {
  const parts = (estudianteNombre || "").split(/\s+/).filter(Boolean);
  const paterno = parts[0] || "";
  const nombres = parts.slice(1).join(" ");
  const materno = estudianteApellido || "";
  return [paterno, materno, nombres].filter(Boolean).join(" ");
}

function avatarInitials(estudianteNombre: string): string {
  const parts = (estudianteNombre || "").split(/\s+/).filter(Boolean);
  const paterno = parts[0] || "";
  const primerNombre = parts[1] || "";
  if (paterno && primerNombre)
    return (paterno[0] + primerNombre[0]).toUpperCase();
  if (paterno) return paterno[0].toUpperCase();
  return "?";
}

function gradeInputClass(puntaje: number): string {
  const min = puntajeMinimo.value;
  if (puntaje === 0) return "";
  return puntaje >= min
    ? "!text-green-600 dark:!text-green-400 font-bold"
    : "!text-red-600 dark:!text-red-400 font-bold";
}

async function loadParalelos() {
  loadingParalelos.value = true;
  try {
    const res = await adminPanelService.listarParalelos();
    if (res.success) paralelos.value = res.data;
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al cargar paralelos",
      life: 4000,
    });
  } finally {
    loadingParalelos.value = false;
  }
}

async function loadActividades() {
  if (!selectedParalelo.value) return;
  loadingActividades.value = true;
  selectedActividad.value = null;
  calificaciones.value = [];
  try {
    const res = await adminPanelService.actividadesDeParalelo(
      selectedParalelo.value.id,
    );
    if (res.success) actividades.value = res.data;
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al cargar actividades",
      life: 4000,
    });
  } finally {
    loadingActividades.value = false;
  }
}

async function loadCalificaciones() {
  if (!selectedActividad.value) return;
  loadingCalif.value = true;
  isDirty.value = false;
  try {
    const res = await adminPanelService.calificacionesDeActividad(
      selectedActividad.value.id,
    );
    if (res.success) calificaciones.value = res.data;
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al cargar calificaciones",
      life: 4000,
    });
  } finally {
    loadingCalif.value = false;
  }
}

async function loadPoliticas() {
  if (!selectedParalelo.value) return;
  try {
    const res = await adminPanelService.politicasCalificacion(
      selectedParalelo.value.id,
    );
    if (res.success) politicas.value = res.data;
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al cargar políticas",
      life: 4000,
    });
  }
}

async function saveCalificaciones() {
  if (!selectedActividad.value) return;
  saving.value = true;
  try {
    const registros = calificaciones.value.map((c) => ({
      estudianteId: c.estudianteId,
      puntaje: c.puntaje,
      retroalimentacion: c.retroalimentacion || undefined,
    }));
    await adminPanelService.guardarCalificaciones(selectedActividad.value.id, {
      registros,
    });
    toast.add({
      severity: "success",
      summary: "Guardado",
      detail: "Calificaciones guardadas",
      life: 3000,
    });
    isDirty.value = false;
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al guardar",
      life: 4000,
    });
  } finally {
    saving.value = false;
  }
}

async function publishCalificaciones() {
  if (!selectedActividad.value) return;
  publishing.value = true;
  try {
    await adminPanelService.publicarCalificaciones(selectedActividad.value.id);
    toast.add({
      severity: "success",
      summary: "Publicado",
      detail: "Calificaciones publicadas",
      life: 3000,
    });
    await loadActividades();
    await loadCalificaciones();
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al publicar",
      life: 4000,
    });
  } finally {
    publishing.value = false;
  }
}

async function unpublishCalificaciones() {
  if (!selectedActividad.value) return;
  publishing.value = true;
  try {
    await adminPanelService.despublicarCalificaciones(
      selectedActividad.value.id,
    );
    toast.add({
      severity: "success",
      summary: "Despublicado",
      detail: "Calificaciones despublicadas",
      life: 3000,
    });
    await loadActividades();
    await loadCalificaciones();
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al despublicar",
      life: 4000,
    });
  } finally {
    publishing.value = false;
  }
}

watch(selectedParalelo, () => {
  if (selectedParalelo.value) {
    loadActividades();
    loadPoliticas();
  } else {
    actividades.value = [];
    selectedActividad.value = null;
    calificaciones.value = [];
    politicas.value = null;
  }
});

watch(selectedPeriodo, () => {
  selectedCurso.value = null;
  selectedParalelo.value = null;
});

onMounted(loadParalelos);
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          Calificaciones
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de calificaciones por paralelo y actividad
        </p>
      </div>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div>
        <label
          class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >Gestión</label
        >
        <Select
          v-model="selectedPeriodo"
          :options="periodosUnicos"
          placeholder="Todas las gestiones"
          class="w-full"
          showClear
        />
      </div>
      <div>
        <label
          class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >Curso</label
        >
        <Select
          v-model="selectedCurso"
          :options="cursosUnicos"
          optionLabel="nombre"
          optionValue="id"
          placeholder="Todos los cursos"
          class="w-full"
          showClear
          filter
        />
      </div>
      <div>
        <label
          class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >Paralelo</label
        >
        <Select
          v-model="selectedParalelo"
          :options="paralelosFiltrados"
          optionLabel="nombre"
          placeholder="Seleccionar paralelo"
          class="w-full"
          :loading="loadingParalelos"
          :disabled="loadingParalelos"
          showClear
          filter
        >
          <template #option="slotProps">
            <div class="flex flex-col gap-0.5 py-0.5">
              <div class="flex items-center gap-2">
                <School class="w-4 h-4 text-gray-400 shrink-0" />
                <span class="font-medium">{{ slotProps.option.nombre }}</span>
                <span class="text-xs text-gray-400">—</span>
                <span class="text-sm">{{ slotProps.option.cursoNombre }}</span>
              </div>
              <div class="flex items-center gap-1.5 text-xs text-gray-400 ml-6">
                <span>{{ slotProps.option.docenteNombre }}</span>
                <span>·</span>
                <span>{{ slotProps.option.turno }}</span>
                <span>·</span>
                <span>{{ slotProps.option.periodoNombre }}</span>
              </div>
            </div>
          </template>
        </Select>
      </div>
    </div>

    <template v-if="loadingActividades">
      <Skeleton height="300px" borderRadius="16px" />
    </template>
    <template v-else-if="!selectedParalelo">
      <div
        class="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <GraduationCap class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Selecciona un paralelo
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Elige un curso y paralelo para administrar calificaciones
        </p>
      </div>
    </template>
    <template v-else-if="actividades.length === 0">
      <div
        class="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <FileText class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Sin actividades
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Este paralelo no tiene actividades registradas
        </p>
      </div>
    </template>
    <template v-else>
      <div class="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-4">
        <!-- Col 1: Activities list -->
        <div
          class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl overflow-hidden shadow-sm"
        >
          <div class="px-5 py-3 border-b border-gray-100 dark:border-[#222]">
            <span
              class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >Actividades</span
            >
          </div>
          <div
            class="max-h-[calc(100vh-18rem)] overflow-y-auto divide-y divide-gray-100 dark:divide-[#222]"
          >
            <div
              v-for="act in sortedActividades"
              :key="act.id"
              @click="toggleActividad(act)"
              class="flex items-center gap-2 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors duration-150"
              :class="
                selectedActividad?.id === act.id
                  ? 'bg-gray-50 dark:bg-[#1a1a1a]'
                  : ''
              "
            >
              <component
                :is="
                  selectedActividad?.id === act.id ? ChevronDown : ChevronRight
                "
                class="w-4 h-4 text-gray-400 shrink-0"
              />
              <span
                class="flex-1 font-semibold text-sm text-gray-900 dark:text-white truncate"
              >
                {{ act.titulo }}
              </span>
              <span
                class="text-[10px] text-gray-400 whitespace-nowrap shrink-0"
              >
                {{ formatearFecha(act.creadoEn) }}
              </span>
            </div>
          </div>
        </div>
        <!-- Col 2: Grades content -->
        <div
          class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl overflow-hidden shadow-sm"
        >
          <template v-if="!selectedActividad">
            <div
              class="flex flex-col items-center justify-center h-full min-h-[300px] text-center"
            >
              <FileText
                class="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4"
              />
              <p class="text-sm text-gray-400 dark:text-gray-500">
                Selecciona una actividad
              </p>
            </div>
          </template>
          <template v-else>
            <!-- Activity details header -->
            <div
              class="px-5 py-3 border-b border-gray-100 dark:border-[#222] space-y-1.5"
            >
              <h2 class="text-base font-bold text-gray-900 dark:text-white">
                {{ selectedActividad.titulo }}
              </h2>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  class="shrink-0 px-2 py-0.5 rounded text-[9px] font-bold"
                  :class="
                    (TIPO_CONFIG[selectedActividad.tipo] || TIPO_CONFIG['OTRO'])
                      .bg +
                    ' ' +
                    (TIPO_CONFIG[selectedActividad.tipo] || TIPO_CONFIG['OTRO'])
                      .color
                  "
                >
                  {{
                    TIPO_LABEL[selectedActividad.tipo] || selectedActividad.tipo
                  }}
                </span>
                <span class="text-[10px] text-gray-400 shrink-0">
                  <span class="font-semibold text-gray-500 dark:text-gray-400"
                    >Entrega:</span
                  >
                  {{
                    formatearFecha(
                      selectedActividad.fechaEntrega ||
                        selectedActividad.creadoEn,
                    )
                  }}
                </span>
                <span
                  v-if="selectedActividad.publicada"
                  class="shrink-0 text-[9px] font-bold text-green-600 dark:text-green-400"
                >
                  Publicado
                </span>
                <span
                  v-else
                  class="shrink-0 text-[9px] font-bold text-gray-400 dark:text-gray-500"
                >
                  No publicado
                </span>
                <span
                  v-if="selectedActividad.docenteNombre"
                  class="shrink-0 text-[10px] text-gray-500 dark:text-gray-400"
                >
                  <span class="font-semibold">Docente:</span>
                  {{ selectedActividad.docenteNombre }}
                </span>
              </div>
            </div>

            <template v-if="loadingCalif">
              <Skeleton height="300px" borderRadius="0" />
            </template>
            <template v-else-if="calificaciones.length === 0">
              <div
                class="flex flex-col items-center justify-center h-full min-h-[300px] text-center"
              >
                <GraduationCap
                  class="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4"
                />
                <p class="text-sm text-gray-400 dark:text-gray-500">
                  Esta actividad no tiene estudiantes asociados
                </p>
              </div>
            </template>
            <template v-else>
              <!-- Stats + actions bar -->
              <div
                class="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-gray-100 dark:border-[#222]"
              >
                <div
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10"
                >
                  <CheckCircle2
                    class="w-3.5 h-3.5 text-green-600 dark:text-green-400"
                  />
                  <span
                    class="text-xs font-bold text-green-700 dark:text-green-300"
                    >{{ aprobados }}</span
                  >
                  <span class="text-[10px] text-gray-500 dark:text-gray-400"
                    >Aprob</span
                  >
                </div>
                <div
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
                >
                  <XCircle class="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  <span
                    class="text-xs font-bold text-red-700 dark:text-red-300"
                    >{{ reprobados }}</span
                  >
                  <span class="text-[10px] text-gray-500 dark:text-gray-400"
                    >Reprob</span
                  >
                </div>
                <div
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e]"
                >
                  <AlertTriangle class="w-3.5 h-3.5 text-gray-400" />
                  <span
                    class="text-xs font-bold text-gray-900 dark:text-white"
                    >{{ sinNota }}</span
                  >
                  <span class="text-[10px] text-gray-500 dark:text-gray-400"
                    >Sin nota</span
                  >
                </div>
                <div
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e]"
                >
                  <GraduationCap class="w-3.5 h-3.5 text-gray-400" />
                  <span
                    class="text-xs font-bold text-gray-900 dark:text-white"
                    >{{ promedio }}</span
                  >
                  <span class="text-[10px] text-gray-500 dark:text-gray-400"
                    >Prom</span
                  >
                </div>
                <div
                  v-if="politicas"
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/10"
                >
                  <span
                    class="text-[10px] text-blue-600 dark:text-blue-400 font-bold"
                    >Mín {{ puntajeMinimo }}</span
                  >
                </div>
                <span
                  v-if="isDirty"
                  class="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded"
                >
                  Sin guardar
                </span>
                <div class="flex-1" />
                <Button
                  v-if="can('calificaciones:editar')"
                  :label="
                    selectedActividad?.publicada ? 'Despublicar' : 'Publicar'
                  "
                  :icon="
                    selectedActividad?.publicada ? 'pi pi-undo' : 'pi pi-send'
                  "
                  @click="
                    selectedActividad?.publicada
                      ? unpublishCalificaciones()
                      : publishCalificaciones()
                  "
                  :loading="publishing"
                  class="!font-black !text-[10px] !uppercase !tracking-widest !px-3 !py-1.5 !rounded-lg"
                  :class="
                    selectedActividad?.publicada
                      ? '!bg-gray-500 !text-white !border-none'
                      : '!bg-amber-500 !text-white !border-none'
                  "
                />
                <Button
                  v-if="can('calificaciones:editar')"
                  label="Guardar"
                  icon="pi pi-save"
                  @click="saveCalificaciones"
                  :loading="saving"
                  :disabled="!isDirty"
                  class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-[10px] !uppercase !tracking-widest !px-3 !py-1.5 !rounded-lg"
                />
                <PermisoBadge
                  v-else-if="can('calificaciones:listar')"
                />
              </div>
              <!-- Search field -->
              <div
                class="px-5 py-3 border-b border-gray-100 dark:border-[#222]"
              >
                <SearchField
                  v-model="searchQuery"
                  placeholder="Buscar estudiante..."
                  class="max-w-xs"
                />
              </div>
              <!-- Students table -->
              <DataTable
                :value="filteredCalificaciones"
                class="table-datatable"
                dataKey="estudianteId"
                responsiveLayout="scroll"
                sortField="estudianteNombre"
                :sortOrder="1"
              >
                <Column header="#" headerStyle="width: 3rem">
                  <template #body="slotProps">
                    <span class="table-entity-sub font-medium">
                      {{ (slotProps.index + 1).toString().padStart(2, "0") }}
                    </span>
                  </template>
                </Column>
                <Column
                  field="estudianteNombre"
                  header="Estudiante"
                  sortable
                  headerStyle="min-width: 12rem"
                >
                  <template #body="slotProps">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm"
                      >
                        {{ avatarInitials(slotProps.data.estudianteNombre) }}
                      </div>
                      <div class="min-w-0 leading-tight">
                        <span class="table-entity-name text-sm">{{
                          nombreCompleto(
                            slotProps.data.estudianteNombre,
                            slotProps.data.estudianteApellido,
                          )
                        }}</span>
                      </div>
                    </div>
                  </template>
                </Column>
                <Column field="puntaje" header="Nota" headerStyle="width: 8rem">
                  <template #body="slotProps">
                    <div class="flex items-center justify-center gap-2">
                      <InputNumber
                        :modelValue="slotProps.data.puntaje"
                        @update:modelValue="
                          (val) => {
                            slotProps.data.puntaje = val ?? 0;
                            isDirty = true;
                          }
                        "
                        :min="0"
                        :max="100"
                        class="w-20"
                        fluid
                        :input-class="
                          '!text-center !font-bold !text-xs ' +
                          gradeInputClass(slotProps.data.puntaje)
                        "
                      />
                      <div
                        class="w-2 h-2 rounded-full shrink-0"
                        :class="
                          slotProps.data.puntaje >= puntajeMinimo
                            ? 'bg-green-500'
                            : slotProps.data.puntaje > 0
                              ? 'bg-red-500'
                              : 'bg-gray-300 dark:bg-gray-600'
                        "
                      />
                    </div>
                  </template>
                </Column>
                <Column header="Retroalimentación">
                  <template #body="slotProps">
                    <input
                      :value="slotProps.data.retroalimentacion"
                      @input="
                        slotProps.data.retroalimentacion = (
                          $event.target as HTMLInputElement
                        ).value;
                        isDirty = true;
                      "
                      placeholder="Sin retroalimentación"
                      class="w-full bg-transparent text-xs text-gray-600 dark:text-gray-400 border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-[var(--p-primary-700)] dark:focus:border-[var(--p-primary-400)] outline-none transition-colors py-1"
                    />
                  </template>
                </Column>
                <Column header="Estado" headerStyle="width: 7rem">
                  <template #body="slotProps">
                    <div class="flex justify-center">
                      <span
                        v-if="slotProps.data.publicada"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                      >
                        <CheckCircle2 class="w-2.5 h-2.5" /> Publicado
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                      >
                        No publicado
                      </span>
                    </div>
                  </template>
                </Column>
              </DataTable>
            </template>
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

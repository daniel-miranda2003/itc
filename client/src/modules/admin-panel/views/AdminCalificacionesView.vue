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
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import Textarea from "primevue/textarea";
import Calendar from "primevue/calendar";
import Skeleton from "primevue/skeleton";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import SearchField from "@/shared/components/table/SearchField.vue";
import ConfirmDialog from "primevue/confirmdialog";
import {
  FileText,
  GraduationCap,
  School,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-vue-next";

const toast = useToast();
const paralelos = ref<AdminParaleloInfo[]>([]);
const loadingParalelos = ref(true);
const selectedCurso = ref<string | null>(null);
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

const showActividadDialog = ref(false);
const editingActividad = ref<AdminActividadInfo | null>(null);
const formActividad = ref({
  titulo: "",
  descripcion: "",
  tipo: "OTRO" as string,
  pesoPct: null as number | null,
  fechaEntrega: null as Date | null,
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
    if (!map.has(p.cursoId)) map.set(p.cursoId, p.cursoNombre);
  }
  return Array.from(map.entries()).map(([id, nombre]) => ({ id, nombre }));
});

const paralelosFiltrados = computed(() => {
  if (!selectedCurso.value) return paralelos.value;
  return paralelos.value.filter((p) => p.cursoId === selectedCurso.value);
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

function gradeInputClass(puntaje: number): string {
  const min = puntajeMinimo.value;
  if (puntaje === 0) return "";
  return puntaje >= min
    ? "!text-green-600 dark:!text-green-400 font-bold"
    : "!text-red-600 dark:!text-red-400 font-bold";
}

function openNewActividad() {
  editingActividad.value = null;
  formActividad.value = {
    titulo: "",
    descripcion: "",
    tipo: "OTRO",
    pesoPct: null,
    fechaEntrega: null,
  };
  showActividadDialog.value = true;
}

async function saveActividad() {
  if (!selectedParalelo.value) return;
  try {
    const payload: any = { ...formActividad.value };
    if (payload.fechaEntrega)
      payload.fechaEntrega = (payload.fechaEntrega as Date).toISOString();
    else payload.fechaEntrega = undefined;

    if (editingActividad.value) {
      await adminPanelService.actualizarActividad(
        editingActividad.value.id,
        payload,
      );
      toast.add({
        severity: "success",
        summary: "Actualizado",
        detail: "Actividad actualizada",
        life: 3000,
      });
    } else {
      await adminPanelService.crearActividad(
        selectedParalelo.value.id,
        payload,
      );
      toast.add({
        severity: "success",
        summary: "Creada",
        detail: "Actividad creada exitosamente",
        life: 3000,
      });
    }
    showActividadDialog.value = false;
    await loadActividades();
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err?.response?.data?.message || "Error al guardar actividad",
      life: 4000,
    });
  }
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

watch(selectedActividad, () => {
  if (selectedActividad.value) loadCalificaciones();
  else calificaciones.value = [];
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

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        >
          <template #option="slotProps">
            <div class="flex items-center gap-2">
              <School class="w-4 h-4 text-gray-400" />
              <span class="font-medium">{{ slotProps.option.nombre }}</span>
              <span class="text-xs text-gray-400 ml-1">{{
                slotProps.option.cursoNombre
              }}</span>
            </div>
          </template>
        </Select>
      </div>
      <div>
        <label
          class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >Actividad</label
        >
        <div class="flex gap-2">
          <Select
            v-model="selectedActividad"
            :options="actividades"
            optionLabel="titulo"
            placeholder="Seleccionar actividad"
            class="w-full"
            :loading="loadingActividades"
            :disabled="!selectedParalelo || loadingActividades"
            showClear
          >
            <template #option="slotProps">
              <div class="flex items-center gap-2">
                <FileText class="w-4 h-4 text-gray-400" />
                <span class="font-medium text-sm truncate">{{
                  slotProps.option.titulo
                }}</span>
                <span
                  class="shrink-0 px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="
                    (TIPO_CONFIG[slotProps.option.tipo] || TIPO_CONFIG['OTRO'])
                      .bg +
                    ' ' +
                    (TIPO_CONFIG[slotProps.option.tipo] || TIPO_CONFIG['OTRO'])
                      .color
                  "
                >
                  {{
                    TIPO_LABEL[slotProps.option.tipo] || slotProps.option.tipo
                  }}
                </span>
              </div>
            </template>
          </Select>
        </div>
      </div>
    </div>

    <div
      v-if="selectedParalelo && !loadingActividades && actividades.length > 0"
      class="flex gap-2 flex-wrap"
    >
      <Button
        v-for="act in actividades"
        :key="act.id"
        @click="selectedActividad = act"
        class="!rounded-xl !px-4 !py-2 !text-xs !font-bold !border"
        :class="
          selectedActividad?.id === act.id
            ? '!bg-[var(--p-primary-700)] !text-white !border-[var(--p-primary-700)]'
            : '!bg-transparent !text-gray-600 dark:!text-gray-400 !border-gray-200 dark:!border-[#333] hover:!bg-gray-50 dark:hover:!bg-[#222]'
        "
      >
        <span class="mr-1.5">{{ act.titulo }}</span>
        <span class="opacity-60 text-[10px]"
          >({{ act.publicada ? "Pub" : "No pub" }})</span
        >
      </Button>
    </div>

    <div
      v-if="selectedActividad && calificaciones.length"
      class="flex flex-wrap items-center gap-3"
    >
      <div
        class="flex items-center gap-2 px-4 py-2 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10"
      >
        <CheckCircle2 class="w-4 h-4 text-green-600 dark:text-green-400" />
        <span class="text-sm font-bold text-green-700 dark:text-green-300">{{
          aprobados
        }}</span>
        <span class="text-xs text-gray-500 dark:text-gray-400">Aprobados</span>
      </div>
      <div
        class="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
      >
        <XCircle class="w-4 h-4 text-red-600 dark:text-red-400" />
        <span class="text-sm font-bold text-red-700 dark:text-red-300">{{
          reprobados
        }}</span>
        <span class="text-xs text-gray-500 dark:text-gray-400">Reprobados</span>
      </div>
      <div
        class="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e]"
      >
        <AlertTriangle class="w-4 h-4 text-gray-400" />
        <span class="text-sm font-bold text-gray-900 dark:text-white">{{
          sinNota
        }}</span>
        <span class="text-xs text-gray-500 dark:text-gray-400">Sin nota</span>
      </div>
      <div
        class="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e]"
      >
        <GraduationCap class="w-4 h-4 text-gray-400" />
        <span class="text-sm font-bold text-gray-900 dark:text-white">{{
          promedio
        }}</span>
        <span class="text-xs text-gray-500 dark:text-gray-400">Promedio</span>
      </div>
      <div
        v-if="politicas"
        class="flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/10"
      >
        <span class="text-xs text-blue-600 dark:text-blue-400 font-bold"
          >Mín {{ puntajeMinimo }} pts</span
        >
      </div>
      <span
        v-if="isDirty"
        class="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md"
      >
        Sin guardar
      </span>
      <div class="flex-1" />
      <Button
        :label="selectedActividad?.publicada ? 'Despublicar' : 'Publicar'"
        :icon="selectedActividad?.publicada ? 'pi pi-undo' : 'pi pi-send'"
        @click="
          selectedActividad?.publicada
            ? unpublishCalificaciones()
            : publishCalificaciones()
        "
        :loading="publishing"
        class="!font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
        :class="
          selectedActividad?.publicada
            ? '!bg-gray-500 !text-white !border-none'
            : '!bg-amber-500 !text-white !border-none'
        "
      />
      <Button
        label="Guardar"
        icon="pi pi-save"
        @click="saveCalificaciones"
        :loading="saving"
        :disabled="!isDirty"
        class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
      />
    </div>

    <template v-if="loadingCalif">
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
    <template v-else-if="!loadingActividades && actividades.length === 0">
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
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2 mb-6">
          Este paralelo no tiene actividades registradas
        </p>
        <Button
          label="Crear Actividad"
          icon="pi pi-plus"
          @click="openNewActividad"
          class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
        />
      </div>
    </template>
    <template v-else-if="!selectedActividad">
      <div
        class="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <FileText class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Selecciona una actividad
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Elige una actividad de la lista superior para ver sus calificaciones
        </p>
      </div>
    </template>
    <template v-else-if="calificaciones.length === 0">
      <div
        class="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <GraduationCap class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Sin estudiantes
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Esta actividad no tiene estudiantes asociados
        </p>
      </div>
    </template>
    <template v-else>
      <div
        class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl overflow-hidden shadow-sm"
      >
        <div
          class="p-4 border-b border-gray-100 dark:border-[#222] flex items-center gap-3"
        >
          <SearchField
            v-model="searchQuery"
            placeholder="Buscar estudiante..."
            class="flex-1 max-w-xs"
          />
        </div>
        <DataTable
          :value="filteredCalificaciones"
          class="table-datatable"
          dataKey="estudianteId"
          responsiveLayout="scroll"
          sortField="estudianteNombre"
          :sortOrder="1"
        >
          <Column header="#" headerStyle="width: 3.5rem">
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
            headerStyle="min-width: 14rem"
          >
            <template #body="slotProps">
              <div class="flex items-center gap-3">
                <div
                  class="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm"
                >
                  {{ (slotProps.data.estudianteNombre || "?").charAt(0) }}
                </div>
                <div class="min-w-0 leading-tight">
                  <span class="table-entity-name">{{
                    slotProps.data.estudianteNombre
                  }}</span>
                  <span class="table-entity-name ml-1">{{
                    slotProps.data.estudianteApellido
                  }}</span>
                </div>
              </div>
            </template>
          </Column>
          <Column field="puntaje" header="Nota" headerStyle="width: 9rem">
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
                  class="w-24"
                  fluid
                  :input-class="
                    '!text-center !font-bold !text-sm ' +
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
                class="w-full bg-transparent text-sm text-gray-600 dark:text-gray-400 border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-[var(--p-primary-700)] dark:focus:border-[var(--p-primary-400)] outline-none transition-colors py-1"
              />
            </template>
          </Column>
          <Column header="Estado" headerStyle="width: 8rem">
            <template #body="slotProps">
              <div class="flex justify-center">
                <span
                  v-if="slotProps.data.publicada"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                >
                  <CheckCircle2 class="w-3 h-3" /> Publicada
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                >
                  No publicada
                </span>
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </template>

    <Dialog
      v-model:visible="showActividadDialog"
      header="Actividad"
      :modal="true"
      class="!w-[90vw] !max-w-[500px]"
      :draggable="false"
      :style="{ overflowX: 'hidden' }"
    >
      <div class="space-y-4 py-4 !overflow-x-hidden">
        <div>
          <label
            class="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1"
            >Título</label
          >
          <InputText
            v-model="formActividad.titulo"
            class="!w-full"
            placeholder="Nombre de la actividad"
          />
        </div>
        <div>
          <label
            class="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1"
            >Descripción</label
          >
          <Textarea
            v-model="formActividad.descripcion"
            class="!w-full"
            rows="3"
            placeholder="Descripción opcional"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label
              class="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1"
              >Tipo</label
            >
            <Select
              v-model="formActividad.tipo"
              :options="TIPOS"
              optionLabel="label"
              optionValue="value"
              class="!w-full"
            >
              <template #option="slotProps">
                <span
                  class="px-2 py-0.5 rounded text-xs font-bold"
                  :class="slotProps.option.color"
                  >{{ slotProps.option.label }}</span
                >
              </template>
            </Select>
          </div>
          <div>
            <label
              class="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1"
              >Peso (%)</label
            >
            <InputNumber
              v-model="formActividad.pesoPct"
              :min="0"
              :max="100"
              class="!w-full"
            />
          </div>
        </div>
        <div>
          <label
            class="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1"
            >Fecha de Entrega</label
          >
          <Calendar
            v-model="formActividad.fechaEntrega"
            showIcon
            class="!w-full"
          />
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="showActividadDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            label="Guardar"
            @click="saveActividad"
            class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
    <ConfirmDialog />
  </div>
</template>

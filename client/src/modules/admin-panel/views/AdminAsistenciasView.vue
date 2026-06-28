<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useToast } from "primevue/usetoast";
import { adminPanelService } from "@/modules/admin-panel/services/adminPanelService";
import type {
  AdminParaleloInfo,
  AdminAsistenciaInfo,
} from "@/modules/admin-panel/types";
import Select from "primevue/select";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import DatePicker from "primevue/datepicker";
import SearchField from "@/shared/components/table/SearchField.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  CalendarDays,
  UserCheck,
  UserX,
  UserMinus,
  Clock,
  School,
  Users,
} from "lucide-vue-next";

const toast = useToast();
const { can } = usePermiso();

const paralelos = ref<AdminParaleloInfo[]>([]);
const loadingParalelos = ref(true);
const selectedParalelo = ref<AdminParaleloInfo | null>(null);
const selectedDate = ref<Date>(new Date());
const asistencias = ref<AdminAsistenciaInfo[]>([]);
const loading = ref(false);
const saving = ref(false);
const loaded = ref(false);
const searchQuery = ref("");
const isDirty = ref(false);
const noHayClases = ref(false);
const validationError = ref("");
const editMode = ref(false);
const selectedCurso = ref<string | null>(null);
const selectedPeriodo = ref<string | null>(null);

const periodosUnicos = computed(() => {
  const set = new Set<string>();
  for (const p of paralelos.value) {
    if (p.periodoNombre) set.add(p.periodoNombre);
  }
  return Array.from(set).sort();
});

function enableEdit() {
  editMode.value = true;
}

function cancelEdit() {
  editMode.value = false;
}

function avatarInitials(
  estudianteNombre: string,
  estudianteNombres: string,
): string {
  const apellidoPaterno =
    (estudianteNombre || "").split(/\s+/).filter(Boolean)[0] || "";
  const primerNombre =
    (estudianteNombres || "").split(/\s+/).filter(Boolean)[0] || "";
  if (apellidoPaterno && primerNombre)
    return (apellidoPaterno[0] + primerNombre[0]).toUpperCase();
  if (apellidoPaterno) return apellidoPaterno[0].toUpperCase();
  return "?";
}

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
    icon: UserCheck,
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
    icon: UserX,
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
    icon: UserMinus,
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
    icon: Clock,
  },
];

const ESTADO_ICONS: Record<string, string> = {
  PRESENTE: "P",
  AUSENTE: "A",
  LICENCIA: "L",
  TARDE: "T",
};

const filteredAsistencias = computed(() => {
  if (!searchQuery.value) return asistencias.value;
  const q = searchQuery.value.toLowerCase();
  return asistencias.value.filter(
    (a) =>
      a.estudianteNombre.toLowerCase().includes(q) ||
      a.estudiantePaterno.toLowerCase().includes(q),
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
  return selectedDate.value.toLocaleDateString("es-EC", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});
const canGoNext = computed(() => {
  const d = selectedDate.value;
  return d && d.toDateString() !== today.toDateString();
});

const resumen = computed(() => {
  const total = asistencias.value.length;
  const presentes = asistencias.value.filter(
    (a) => a.estadoAsistencia === "PRESENTE",
  ).length;
  const ausentes = asistencias.value.filter(
    (a) => a.estadoAsistencia === "AUSENTE",
  ).length;
  const licencias = asistencias.value.filter(
    (a) => a.estadoAsistencia === "LICENCIA",
  ).length;
  const tardes = asistencias.value.filter(
    (a) => a.estadoAsistencia === "TARDE",
  ).length;
  return { total, presentes, ausentes, licencias, tardes };
});

function setEstado(asistencia: AdminAsistenciaInfo, estado: string) {
  if (asistencia.estadoAsistencia === estado) return;
  asistencia.estadoAsistencia = estado;
  isDirty.value = true;
}

function markAllAs(estado: string) {
  asistencias.value = asistencias.value.map((a) => ({
    ...a,
    estadoAsistencia: estado,
  }));
  isDirty.value = true;
}

function goToDate(days: number) {
  const d = new Date(selectedDate.value);
  d.setDate(d.getDate() + days);
  selectedDate.value = d;
}

function goToToday() {
  selectedDate.value = new Date();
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

async function loadAsistencias() {
  if (!selectedParalelo.value || !selectedDate.value) return;
  loading.value = true;
  loaded.value = false;
  noHayClases.value = false;
  validationError.value = "";
  isDirty.value = false;
  asistencias.value = [];

  try {
    const res = await adminPanelService.asistenciasDeParalelo(
      selectedParalelo.value.id,
      fechaStr.value,
    );
    if (res.success) {
      asistencias.value = res.data;
      loaded.value = true;
    }
  } catch (err: any) {
    const msg = err?.response?.data?.message || "";
    if (msg.includes("No hay clases") || msg.includes("no tiene horarios")) {
      noHayClases.value = true;
    } else if (msg.includes("vigencia")) {
      validationError.value = msg;
    } else if (msg.includes("feriado")) {
      validationError.value = msg;
    } else {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: msg || "Error al cargar asistencias",
        life: 4000,
      });
    }
  } finally {
    loading.value = false;
    if (noHayClases.value || validationError.value) {
      loaded.value = false;
    } else {
      loaded.value = true;
    }
  }
}

async function saveAsistencias() {
  if (!selectedParalelo.value) return;
  saving.value = true;
  try {
    const registros = asistencias.value
      .filter((a) => a.estadoAsistencia)
      .map((a) => ({
        estudianteId: a.estudianteId,
        estadoAsistencia: a.estadoAsistencia,
      }));
    await adminPanelService.guardarAsistencias(selectedParalelo.value.id, {
      fecha: fechaStr.value,
      registros,
    });
    toast.add({
      severity: "success",
      summary: "Guardado",
      detail: "Asistencias guardadas correctamente",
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

watch(selectedParalelo, () => {
  if (selectedParalelo.value) loadAsistencias();
  else {
    asistencias.value = [];
    loaded.value = false;
  }
});
watch(selectedDate, () => {
  if (selectedParalelo.value) loadAsistencias();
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
          Asistencias
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de asistencias por paralelo
        </p>
      </div>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
      <div>
        <label
          class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"
          >Fecha</label
        >
        <DatePicker
          v-model="selectedDate"
          dateFormat="dd/mm/yy"
          class="w-full"
          :disabled="!selectedParalelo"
        />
      </div>
    </div>

    <div v-if="selectedParalelo" class="flex items-center gap-3 px-1">
      <button
        @click="goToDate(-1)"
        class="shrink-0 w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#333] transition-colors"
      >
        <ChevronLeft class="w-4 h-4 text-gray-600 dark:text-gray-400" />
      </button>
      <div class="text-center flex-1">
        <p
          class="text-sm font-bold text-gray-700 dark:text-gray-300"
          v-if="selectedDate"
        >
          {{ formattedDate }}
        </p>
      </div>
      <button
        @click="goToDate(1)"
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
        v-if="canGoNext"
        @click="goToToday"
        class="shrink-0 px-3 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
      >
        Hoy
      </button>
    </div>

    <div v-if="selectedParalelo && loaded" class="space-y-3">
      <div class="flex flex-wrap items-center gap-3">
        <div
          class="flex items-center gap-2 px-4 py-2 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10"
        >
          <UserCheck class="w-4 h-4 text-green-600 dark:text-green-400" />
          <span class="text-sm font-bold text-green-700 dark:text-green-300">{{
            resumen.presentes
          }}</span>
          <span class="text-xs text-gray-500 dark:text-gray-400"
            >Presentes</span
          >
        </div>
        <div
          class="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
        >
          <UserX class="w-4 h-4 text-red-600 dark:text-red-400" />
          <span class="text-sm font-bold text-red-700 dark:text-red-300">{{
            resumen.ausentes
          }}</span>
          <span class="text-xs text-gray-500 dark:text-gray-400">Ausentes</span>
        </div>
        <div
          class="flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10"
        >
          <UserMinus class="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span class="text-sm font-bold text-amber-700 dark:text-amber-300">{{
            resumen.licencias
          }}</span>
          <span class="text-xs text-gray-500 dark:text-gray-400"
            >Licencias</span
          >
        </div>
        <div
          class="flex items-center gap-2 px-4 py-2 rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/10"
        >
          <Clock class="w-4 h-4 text-orange-600 dark:text-orange-400" />
          <span
            class="text-sm font-bold text-orange-700 dark:text-orange-300"
            >{{ resumen.tardes }}</span
          >
          <span class="text-xs text-gray-500 dark:text-gray-400">Tardes</span>
        </div>
        <div
          class="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1e1e1e]"
        >
          <GraduationCap class="w-4 h-4 text-gray-400" />
          <span class="text-sm font-bold text-gray-900 dark:text-white">{{
            resumen.total
          }}</span>
          <span class="text-xs text-gray-500 dark:text-gray-400">Total</span>
        </div>
        <span
          v-if="isDirty"
          class="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md"
        >
          Sin guardar
        </span>
        <div class="flex-1" />
        <Button
          v-if="editMode"
          label="Cancelar"
          icon="pi pi-times"
          @click="cancelEdit"
          class="!text-gray-600 dark:!text-gray-400 !bg-gray-200 dark:!bg-[#333] !border-none !font-bold !text-xs !uppercase !tracking-wider !px-5 !py-3 !rounded-xl"
        />
        <Button
          v-if="!editMode && can('asistencias:editar')"
          label="Editar"
          icon="pi pi-pencil"
          @click="enableEdit"
          class="!bg-[var(--p-primary-700)] !text-white !border-none !font-bold !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
        />
        <PermisoBadge
          v-else-if="!editMode && can('asistencias:listar')"
        />
        <Button
          v-if="editMode && can('asistencias:editar')"
          label="Guardar"
          icon="pi pi-save"
          @click="saveAsistencias"
          :loading="saving"
          :disabled="!isDirty"
          class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
        />
      </div>

      <div
        v-if="editMode && asistencias.length > 0"
        class="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1e1e1e] border border-gray-200 dark:border-[#333]"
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
    </div>

    <template v-if="loading">
      <Skeleton height="300px" borderRadius="16px" />
    </template>
    <template v-else-if="noHayClases">
      <div
        class="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <CalendarDays class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-600 dark:text-gray-300">
          No hay clases este día
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2 max-w-md">
          El paralelo seleccionado no tiene horarios programados para
          {{ formattedDate }}.
        </p>
      </div>
    </template>
    <template v-else-if="validationError">
      <div
        class="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-[#161616] rounded-2xl border border-red-200 dark:border-red-900/30"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-red-50 dark:bg-red-900/10 flex items-center justify-center mb-5"
        >
          <CalendarDays class="w-10 h-10 text-red-400 dark:text-red-500" />
        </div>
        <h3 class="text-xl font-bold text-red-600 dark:text-red-400">
          Fecha no válida
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md">
          {{ validationError }}
        </p>
      </div>
    </template>
    <template v-else-if="!selectedParalelo">
      <div
        class="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <UserCheck class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Selecciona un paralelo
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Elige un curso y paralelo para gestionar asistencias
        </p>
      </div>
    </template>
    <template v-else-if="loaded && asistencias.length === 0">
      <div
        class="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-[#161616] rounded-2xl border border-gray-200 dark:border-[#222]"
      >
        <div
          class="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-[#1e1e1e] flex items-center justify-center mb-5"
        >
          <Users class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <h3 class="text-xl font-bold text-gray-500 dark:text-gray-400">
          Sin estudiantes registrados
        </h3>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Este paralelo no tiene estudiantes matriculados
        </p>
      </div>
    </template>
    <template v-else-if="asistencias.length > 0">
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
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-100 dark:border-[#222]">
                <th
                  class="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400"
                >
                  Estudiante
                </th>
                <th
                  class="text-center px-2 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 w-28"
                  v-for="est in [
                    { value: 'PRESENTE', label: 'Presente' },
                    { value: 'AUSENTE', label: 'Ausente' },
                    { value: 'LICENCIA', label: 'Licencia' },
                    { value: 'TARDE', label: 'Tarde' },
                  ]"
                  :key="est.value"
                >
                  {{ est.label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="asis in filteredAsistencias"
                :key="asis.estudianteId"
                class="border-b border-gray-50 dark:border-[#1a1a1a] hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
              >
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300"
                    >
                      {{
                        avatarInitials(
                          asis.estudianteNombre,
                          asis.estudianteNombres,
                        )
                      }}
                    </div>
                    <span
                      class="font-medium text-sm text-gray-900 dark:text-white"
                      >{{ asis.estudianteNombre }}</span
                    >
                  </div>
                </td>
                <td
                  class="px-2 py-3 text-center"
                  v-for="est in ESTADOS"
                  :key="est.value"
                >
                  <button
                    @click="editMode && setEstado(asis, est.value)"
                    :disabled="!editMode"
                    class="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 font-bold text-xs"
                    :class="[
                      asis.estadoAsistencia === est.value
                        ? est.bg + ' ' + est.text + ' ring-2 ' + est.ring
                        : editMode
                          ? 'bg-transparent text-gray-300 dark:text-gray-600 hover:bg-gray-100 dark:hover:bg-[#222]'
                          : 'bg-transparent text-gray-200 dark:text-gray-700',
                    ]"
                  >
                    <component :is="est.icon" class="w-5 h-5" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

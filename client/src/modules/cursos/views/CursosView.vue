<script setup lang="ts">
import { estadoChips } from "@/shared/constants/table";
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useCursos } from "@/modules/cursos/composables/useCursos";
import type { Curso } from "@/modules/cursos/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import Tag from "primevue/tag";
import Dialog from "primevue/dialog";
import ToggleSwitch from "primevue/toggleswitch";
import Select from "primevue/select";
import { cursoService } from "@/modules/cursos/services/cursoService";
import DetalleCursoDialog from "@/modules/cursos/components/DetalleCursoDialog.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  Plus,
  LayoutGrid,
  List,
  Calendar,
  Clock,
  DollarSign,
  Eye,
  Edit2,
  Shield,
} from "lucide-vue-next";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
const router = useRouter();
const { can } = usePermiso();
const toast = useToast();
const estadoChipItems = estadoChips();
const {
  cursos,
  loading,
  lazyParams,
  isTableView,
  periodos,
  programas,
  aulas,
  docentes,
  loadingFilters,
  fetchCursos,
  onFilter,
  onSort,
} = useCursos();

const selectedCursos = ref<Curso[]>([]);
const detalleVisible = ref(false);
const cursoDetalle = ref<Curso | null>(null);
const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedCursos = computed(() =>
  cursos.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);
const statusDialog = ref(false);
const cursoToToggle = ref<Curso | null>(null);
const deleteDialog = ref(false);
const cursoToDelete = ref<Curso | null>(null);
const summaryMetrics = computed(() => {
  const activosPag = cursos.value.filter((c) => c.estado).length;
  const inactivosPag = cursos.value.filter((c) => !c.estado).length;
  return [
    { label: "Total en catálogo", value: cursos.value?.length || 0 },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

onMounted(async () => {
  await fetchCursos();
});

const goToRegister = () => router.push("/cursos/registro");
const editCurso = (curso: Curso) => router.push(`/cursos/editar/${curso.id}`);

const abrirDetalle = (curso: Curso) => {
  cursoDetalle.value = curso;
  detalleVisible.value = true;
};

const totalHorariosCurso = (curso: Curso) =>
  curso.paralelos?.reduce((a, p) => a + (p.horarios?.length ?? 0), 0) ?? 0;

const paralelosResumen = (curso: Curso) => {
  const ps = curso.paralelos ?? [];
  if (!ps.length) return "Sin paralelos";
  const codigos = ps.map((p) => p.codigo).filter(Boolean);
  const head = codigos.slice(0, 3).join(", ");
  const extra = codigos.length > 3 ? ` +${codigos.length - 3}` : "";
  return `Paralelos: ${head}${extra}`;
};

const horariosResumen = (curso: Curso) => {
  const n = totalHorariosCurso(curso);
  return n > 0 ? `${n} bloques de horario` : "Sin horarios definidos";
};

const confirmToggleStatus = (curso: Curso) => {
  cursoToToggle.value = curso;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!cursoToToggle.value) return;
  try {
    const newState = !cursoToToggle.value.estado;
    await cursoService.update(cursoToToggle.value.id, { estado: newState });
    toast.add({
      severity: "success",
      summary: "Estado actualizado",
      detail: `Curso ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    cursoToToggle.value = null;
    fetchCursos();
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al cambiar estado",
      life: 3000,
    });
  }
};

const confirmBulkDisable = async () => {
  if (!selectedCursos.value.length) return;
  try {
    await cursoService.bulkDisable(selectedCursos.value.map((c) => c.id));
    toast.add({
      severity: "success",
      summary: "Listo",
      detail: "Cursos deshabilitados",
      life: 3000,
    });
    selectedCursos.value = [];
    fetchCursos();
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error",
      life: 3000,
    });
  }
};

const executeDelete = async () => {
  if (!cursoToDelete.value) return;
  try {
    await cursoService.delete(cursoToDelete.value.id);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Curso eliminado",
      life: 3000,
    });
    deleteDialog.value = false;
    cursoToDelete.value = null;
    detalleVisible.value = false;
    selectedCursos.value = [];
    fetchCursos();
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al eliminar",
      life: 3000,
    });
  }
};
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
          Gestión de Cursos
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de cursos académicos, paralelos y horarios.
        </p>
      </div>
      <div class="flex items-center gap-3">
        <div
          class="flex bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333] rounded-xl overflow-hidden shadow-sm"
        >
          <Button
            @click="isTableView = true"
            variant="text"
            :class="[
              '!p-2.5 !rounded-none transition-all',
              isTableView
                ? '!bg-gray-100 dark:!bg-[#262626] !text-gray-900 dark:!text-white'
                : '!text-gray-400',
            ]"
          >
            <template #icon><List class="w-5 h-5" /></template>
          </Button>
          <Button
            @click="isTableView = false"
            variant="text"
            :class="[
              '!p-2.5 !rounded-none transition-all',
              !isTableView
                ? '!bg-gray-100 dark:!bg-[#262626] !text-gray-900 dark:!text-white'
                : '!text-gray-400',
            ]"
          >
            <template #icon><LayoutGrid class="w-5 h-5" /></template>
          </Button>
        </div>
        <Button
          v-if="can('cursos:crear')"
          @click="goToRegister"
          label="Nuevo Curso"
          class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedCursos.length > 0 && can('cursos:editar')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedCursos.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Cursos Seleccionados</span
        >
      </div>
      <Button
        @click="confirmBulkDisable"
        label="Deshabilitar"
        severity="danger"
        class="!font-black !rounded-xl !px-6"
      />
    </div>

    <div class="table-list-card">
      <SummaryBar :metrics="summaryMetrics" />

      <div class="table-list-toolbar">
        <div class="table-toolbar-row">
          <SearchField
            v-model="lazyParams.filters.global.value"
            placeholder="Buscar por nombre de curso…"
            @input="onFilter"
          />
          <RowsPerPage
            v-model="rowsPerPage"
            label="Filas"
            @update:model-value="cardPage = 0"
          />
        </div>
        <div class="table-toolbar-row">
          <FilterChips
            v-model="lazyParams.filters.estado"
            :chips="estadoChipItems"
            @change="onFilter"
          />
        </div>
        <div class="table-toolbar-row">
          <div class="flex flex-wrap items-center gap-3 w-full">
            <div class="filter-group">
              <label class="filter-label">Gestión</label>
              <Select
                v-model="lazyParams.periodoId"
                :options="periodos"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todas"
                showClear
                @change="onFilter"
                :loading="loadingFilters"
                class="filter-select"
              />
            </div>
            <div class="filter-group">
              <label class="filter-label">Programa</label>
              <Select
                v-model="lazyParams.programaId"
                :options="programas"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todos"
                showClear
                @change="onFilter"
                :loading="loadingFilters"
                class="filter-select"
              />
            </div>
            <div class="filter-group">
              <label class="filter-label">Aula</label>
              <Select
                v-model="lazyParams.aulaId"
                :options="aulas"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todas"
                showClear
                @change="onFilter"
                :loading="loadingFilters"
                class="filter-select"
              >
                <template #option="slotProps">
                  <div class="flex items-center gap-2">
                    <span class="font-medium">{{
                      slotProps.option.codigo
                    }}</span>
                    <span class="text-gray-400 text-sm">·</span>
                    <span>{{ slotProps.option.nombre }}</span>
                  </div>
                </template>
              </Select>
            </div>
            <div class="filter-group">
              <label class="filter-label">Docente</label>
              <Select
                v-model="lazyParams.docenteId"
                :options="docentes"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todos"
                showClear
                @change="onFilter"
                :loading="loadingFilters"
                class="filter-select"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-6 table-datatable-wrapper">
        <DataTable :value="Array(rowsPerPage).fill({})" class="table-datatable">
          <Column selectionMode="multiple" headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 3.5rem"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="Curso"
            ><template #body><Skeleton width="200px" /></template
          ></Column>
          <Column header="Estado"
            ><template #body><Skeleton width="72px" /></template
          ></Column>
          <Column header="Registro" class="hidden lg:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="Últ. Actividad" class="hidden xl:table-cell"
            ><template #body><Skeleton width="120px" /></template
          ></Column>
          <Column header="Responsable" class="hidden 2xl:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="" headerStyle="width: 7.5rem"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
        </DataTable>
      </div>

      <div v-else>
        <div
          v-if="cursos.length === 0"
          class="flex flex-col items-center justify-center py-16 px-4 text-center"
        >
          <div
            class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
          >
            <svg
              class="w-10 h-10 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
            Sin datos
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            No se encontraron cursos registrados.
          </p>
        </div>
        <div
          v-else-if="isTableView"
          class="table-datatable-wrapper animate-in fade-in duration-500"
        >
          <DataTable
            v-model:selection="selectedCursos"
            :value="cursos"
            :sortField="lazyParams.sortField"
            :sortOrder="lazyParams.sortOrder"
            @sort="onSort($event as any)"
            :paginator="true"
            :rows="rowsPerPage"
            class="table-datatable"
            dataKey="id"
            responsiveLayout="scroll"
          >
            <Column
              v-if="can('cursos:editar')"
              selectionMode="multiple" headerStyle="width: 3rem" />
            <Column header="#" headerStyle="width: 3.5rem">
              <template #body="slotProps">
                <span class="table-entity-sub font-medium">{{
                  (slotProps.index + 1).toString().padStart(2, "0")
                }}</span>
              </template>
            </Column>
            <Column field="nombre" header="Curso" sortable>
              <template #body="slotProps">
                <EntityCell
                  :initial="slotProps.data.nombre"
                  :title="slotProps.data.nombre"
                  :subtitles="[
                    `Bs. ${slotProps.data.costo} · ${slotProps.data.modalidad?.nombre ?? '—'}`,
                    `${slotProps.data.programa?.nombre ?? 'Programa —'} · ${slotProps.data.periodo?.nombre ?? 'Período —'}`,
                    `${slotProps.data.fechaInicio} – ${slotProps.data.fechaFin}`,
                    paralelosResumen(slotProps.data),
                    horariosResumen(slotProps.data),
                  ]"
                  :row-index="slotProps.index"
                />
              </template>
            </Column>
            <Column field="estado" header="ESTADO" sortable>
              <template #body="slotProps">
                <StatusPill
                  :active="slotProps.data.estado"
                  :readonly="!can('cursos:editar')"
                  @click="
                    can('cursos:editar') &&
                    confirmToggleStatus(slotProps.data)
                  "
                />
              </template>
            </Column>
            <Column
              field="creadoEn"
              header="REGISTRO"
              sortable
              class="hidden lg:table-cell"
            >
              <template #body="slotProps">
                <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                  slotProps.data.creadoEn
                }}</span>
              </template>
            </Column>
            <Column
              field="actualizadoEn"
              header="ÚLT. ACTIVIDAD"
              sortable
              class="hidden xl:table-cell"
            >
              <template #body="slotProps">
                <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                  slotProps.data.actualizadoEn
                }}</span>
              </template>
            </Column>
            <Column
              field="creadoPor"
              header="RESPONSABLE"
              class="hidden 2xl:table-cell"
            >
              <template #body="slotProps">
                <span class="text-[10px] font-black text-gray-400 uppercase">{{
                  slotProps.data.creadoPorUser?.nombreUsuario || "SISTEMA"
                }}</span>
              </template>
            </Column>
            <Column header="" headerStyle="width: 10rem; text-align: right">
              <template #body="slotProps">
                <div class="flex items-center gap-1 justify-end">
                  <PermisoBadge
                    v-if="!can('cursos:ver') && can('cursos:listar')" />
                  <button
                    v-if="can('cursos:ver')"
                    @click.stop="abrirDetalle(slotProps.data)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('cursos:editar') && can('cursos:listar')" />
                  <button
                    v-if="can('cursos:editar')"
                    @click.stop="editCurso(slotProps.data)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
                  >
                    <Edit2 class="w-3.5 h-3.5 shrink-0" />
                    <span>Editar</span>
                  </button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>

        <div v-else class="animate-in zoom-in-95 duration-500">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            <div
              v-for="curso in paginatedCursos"
              :key="curso.id"
              class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer"
              :class="[
                'border-l-[3px]',
                curso.estado
                  ? 'border-l-primary-500'
                  : 'border-l-gray-300 dark:border-l-gray-600',
              ]"
              @click="abrirDetalle(curso)"
            >
              <div class="flex justify-between items-start mb-4">
                <div
                  :class="[
                    'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                    curso.estado
                      ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                      : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                  ]"
                >
                  {{ curso.nombre?.charAt(0).toUpperCase() }}
                </div>
                <Tag
                  :value="curso.estado ? '● Activo' : 'Inactivo'"
                  :severity="curso.estado ? 'secondary' : 'secondary'"
                  class="!text-[9px] !font-black shrink-0"
                  :class="
                    curso.estado
                      ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                      : ''
                  "
                />
              </div>

              <h3
                class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
              >
                {{ curso.nombre }}
              </h3>
              <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-4">
                {{ curso.modalidad?.nombre }} · {{ curso.periodo?.nombre }}
              </p>

              <div
                class="flex flex-col gap-2 mb-4 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Calendar class="w-3 h-3" /> Registro
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >
                    {{ curso.creadoEn }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Clock class="w-3 h-3" /> Actualizado
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >
                    {{ curso.actualizadoEn }}
                  </span>
                </div>
                <div
                  v-if="curso.actualizadoPorUser"
                  class="flex items-center justify-between"
                >
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Shield class="w-3 h-3" /> Responsable
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >
                    {{ curso.actualizadoPorUser?.nombreUsuario || "—" }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Calendar class="w-3 h-3" /> Paralelos
                  </div>
                  <span
                    class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
                  >
                    {{ curso.paralelos?.length ?? 0 }} activos
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Clock class="w-3 h-3" /> Horarios
                  </div>
                  <span
                    class="text-[11px] font-bold"
                    :class="
                      totalHorariosCurso(curso) > 0
                        ? 'text-[#1D9E75]'
                        : 'text-gray-400'
                    "
                  >
                    {{
                      totalHorariosCurso(curso) > 0
                        ? totalHorariosCurso(curso) + " bloques"
                        : "Sin horarios"
                    }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <DollarSign class="w-3 h-3" /> Costo
                  </div>
                  <span
                    class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
                    >Bs. {{ curso.costo }}</span
                  >
                </div>
              </div>

              <div
                class="mt-auto flex justify-between items-center pt-3 border-t border-gray-50 dark:border-white/5"
              >
                <button
                  @click.stop="
                    can('cursos:editar') && confirmToggleStatus(curso)
                  "
                  class="flex items-center gap-1.5 cursor-pointer group/toggle"
                >
                  <ToggleSwitch
                    :modelValue="curso.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                  <span
                    :class="[
                      'text-xs font-black uppercase transition-colors',
                      curso.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                    ]"
                    >{{ curso.estado ? "Activo" : "Inactivo" }}</span
                  >
                </button>
                <div class="flex items-center gap-1.5">
                  <PermisoBadge
                    v-if="!can('cursos:ver') && can('cursos:listar')" />
                  <button
                    v-if="can('cursos:ver')"
                    @click.stop="abrirDetalle(curso)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('cursos:editar') && can('cursos:listar')" />
                  <button
                    v-if="can('cursos:editar')"
                    @click.stop="editCurso(curso)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
                  >
                    <Edit2 class="w-3.5 h-3.5 shrink-0" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <PaginationBar
            :total="cursos.length"
            :page="cardPage"
            :rows-per-page="rowsPerPage"
            @update:page="cardPage = $event"
          />
        </div>
      </div>
    </div>

    <DetalleCursoDialog
      v-model:visible="detalleVisible"
      :curso="cursoDetalle"
      @edit="
        editCurso(cursoDetalle!);
        detalleVisible = false;
      "
    />

    <Dialog
      v-model:visible="deleteDialog"
      header="Eliminar curso"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Eliminar definitivamente el curso
          <span class="font-bold text-gray-900 dark:text-white">{{
            cursoToDelete?.nombre
          }}</span
          >? Esta acción no se puede deshacer.
        </p>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="deleteDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            label="Eliminar"
            severity="danger"
            @click="executeDelete"
            class="!font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="statusDialog"
      header="Confirmar Acción"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estás seguro de que deseas
          {{ cursoToToggle?.estado ? "desactivar" : "activar" }} el curso
          <span class="font-bold text-gray-900 dark:text-white">{{
            cursoToToggle?.nombre
          }}</span
          >?
        </p>
        <p
          v-if="cursoToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          El curso ya no será visible para matriculación.
        </p>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="statusDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            :label="cursoToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              cursoToToggle?.estado
                ? '!bg-red-600 hover:!bg-red-700'
                : '!bg-green-600 hover:!bg-green-700',
            ]"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
:deep(.custom-dialog .p-dialog-header) {
  padding: 2.5rem 2.5rem 0 2.5rem;
  font-weight: 900;
  font-size: 1.75rem;
  letter-spacing: -0.04em;
}
.dark :deep(.custom-dialog .p-dialog-header),
.dark :deep(.custom-dialog .p-dialog-content),
.dark :deep(.custom-dialog .p-dialog-footer) {
  background: #161616;
  color: white;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 170px;
  flex: 1 1 0%;
}

.filter-label {
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
  padding-left: 4px;
}

.filter-select :deep(.p-select-label) {
  font-size: 13px;
  font-weight: 600;
  padding-top: 6px;
  padding-bottom: 6px;
}

.filter-select :deep(.p-select-dropdown) {
  width: 2rem;
}

.filter-select :deep(.p-select-clear-icon) {
  font-size: 12px;
}
</style>

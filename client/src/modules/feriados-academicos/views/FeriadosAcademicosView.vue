<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import InputNumber from "primevue/inputnumber";
import ToggleSwitch from "primevue/toggleswitch";
import { useToast } from "primevue/usetoast";
import {
  Plus,
  LayoutGrid,
  List,
  Edit2,
  Eye,
  Calendar,
  Clock,
  Shield,
} from "lucide-vue-next";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import DetalleFeriadoDialog from "@/modules/feriados-academicos/components/DetalleFeriadoDialog.vue";
import { useFeriadosAcademicos } from "@/modules/feriados-academicos/composables/useFeriadosAcademicos";
import { feriadoAcademicoService } from "@/modules/feriados-academicos/services/feriadoAcademicoService";
import type { FeriadoAcademico } from "@/modules/feriados-academicos/types";
import { estadoChips } from "@/shared/constants/table";

const toast = useToast();
const { can } = usePermiso();
const { items, loading, lazyParams, fetchItems, onFilter, onSort } =
  useFeriadosAcademicos();

const estadoChipItems = estadoChips();

const selectedItems = ref<FeriadoAcademico[]>([]);
const isTableView = ref(true);
const itemDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedItems = computed(() =>
  items.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);
const itemForm = ref<{
  id?: string;
  mes: number | null;
  dia: number | null;
  nombre: string;
  estado: boolean;
}>({ mes: null, dia: null, nombre: "", estado: true });
const serverErrors = ref<Record<string, string>>({});
const statusDialog = ref(false);
const itemToToggle = ref<FeriadoAcademico | null>(null);
const viewDialog = ref(false);
const itemView = ref<FeriadoAcademico | null>(null);

const summaryMetrics = computed(() => {
  const activosPag = items.value.filter((i) => i.estado).length;
  const inactivosPag = items.value.filter((i) => !i.estado).length;
  return [
    { label: "Total en catálogo", value: items.value?.length || 0 },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

const viewItem = (item: FeriadoAcademico) => {
  itemView.value = item;
  viewDialog.value = true;
};

const meses = [
  { label: "Enero", value: 1 },
  { label: "Febrero", value: 2 },
  { label: "Marzo", value: 3 },
  { label: "Abril", value: 4 },
  { label: "Mayo", value: 5 },
  { label: "Junio", value: 6 },
  { label: "Julio", value: 7 },
  { label: "Agosto", value: 8 },
  { label: "Septiembre", value: 9 },
  { label: "Octubre", value: 10 },
  { label: "Noviembre", value: 11 },
  { label: "Diciembre", value: 12 },
];

onMounted(async () => {
  await fetchItems();
});

const openNew = () => {
  itemForm.value = { mes: null, dia: null, nombre: "", estado: true };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  itemDialog.value = true;
};

const editItem = (item: FeriadoAcademico) => {
  itemForm.value = {
    id: item.id,
    mes: item.mes,
    dia: item.dia,
    nombre: item.nombre,
    estado: item.estado,
  };
  editMode.value = true;
  serverErrors.value = {};
  itemDialog.value = true;
};

const saveItem = async () => {
  submitted.value = true;
  serverErrors.value = {};
  if (!itemForm.value.nombre || !itemForm.value.mes || !itemForm.value.dia) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "Complete todos los campos obligatorios",
      life: 3000,
    });
    return;
  }
  try {
    if (editMode.value) {
      await feriadoAcademicoService.update(itemForm.value.id!, {
        mes: itemForm.value.mes!,
        dia: itemForm.value.dia!,
        nombre: itemForm.value.nombre,
        estado: itemForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Feriado actualizado",
        life: 3000,
      });
    } else {
      await feriadoAcademicoService.create({
        mes: itemForm.value.mes!,
        dia: itemForm.value.dia!,
        nombre: itemForm.value.nombre,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Feriado creado",
        life: 3000,
      });
    }
    itemDialog.value = false;
    fetchItems();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al guardar",
      life: 3000,
    });
  }
};

const confirmBulkDisable = async () => {
  if (!selectedItems.value.length) return;
  try {
    const ids = selectedItems.value.map((i) => i.id);
    await feriadoAcademicoService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Feriados deshabilitados",
      life: 3000,
    });
    selectedItems.value = [];
    fetchItems();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al deshabilitar",
      life: 3000,
    });
  }
};

const confirmToggleStatus = (item: FeriadoAcademico) => {
  itemToToggle.value = item;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!itemToToggle.value) return;
  try {
    const newState = !itemToToggle.value.estado;
    await feriadoAcademicoService.update(itemToToggle.value.id, {
      estado: newState,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Feriado ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    itemToToggle.value = null;
    fetchItems();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al cambiar estado",
      life: 3000,
    });
  }
};

const getMesNombre = (mes: number) =>
  meses.find((m) => m.value === mes)?.label || "";
const formatDate = (mes: number, dia: number) =>
  `${dia} de ${getMesNombre(mes)}`;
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
          Feriados Académicos
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Calendario de días no laborables.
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
            ><template #icon><List class="w-5 h-5" /></template
          ></Button>
          <Button
            @click="isTableView = false"
            variant="text"
            :class="[
              '!p-2.5 !rounded-none transition-all',
              !isTableView
                ? '!bg-gray-100 dark:!bg-[#262626] !text-gray-900 dark:!text-white'
                : '!text-gray-400',
            ]"
            ><template #icon><LayoutGrid class="w-5 h-5" /></template
          ></Button>
        </div>
        <Button
          v-if="can('feriados_academicos:crear')"
          @click="openNew"
          label="Nuevo Feriado"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
          ><template #icon><Plus class="w-5 h-5 mr-2" /></template
        ></Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedItems.length > 0 && can('feriados_academicos:editar')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedItems.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Feriados Seleccionados</span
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
            placeholder="Buscar por nombre o fecha…"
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
      </div>

      <div v-if="loading" class="p-6 table-datatable-wrapper">
        <DataTable :value="Array(rowsPerPage).fill({})" class="table-datatable">
          <Column selectionMode="multiple" headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 3.5rem"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="Feriado"
            ><template #body><Skeleton width="150px" /></template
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
          v-if="items.length === 0"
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
            Sin datos
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            No se encontraron feriados académicos registrados.
          </p>
        </div>
        <div
          v-else-if="isTableView"
          class="table-datatable-wrapper animate-in fade-in duration-500"
        >
          <DataTable
            v-model:selection="selectedItems"
            :value="items"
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
              v-if="can('feriados_academicos:editar')"
              selectionMode="multiple" headerStyle="width: 3rem" />
            <Column header="#" headerStyle="width: 3.5rem">
              <template #body="slotProps">
                <span class="table-entity-sub font-medium">{{
                  (slotProps.index + 1).toString().padStart(2, "0")
                }}</span>
              </template>
            </Column>
            <Column field="nombre" header="Feriado" sortable>
              <template #body="slotProps">
                <EntityCell
                  :initial="slotProps.data.nombre"
                  :title="slotProps.data.nombre"
                  :subtitles="[
                    `Recurrente: ${formatDate(slotProps.data.mes, slotProps.data.dia)}`,
                  ]"
                  :row-index="slotProps.index"
                />
              </template>
            </Column>
            <Column field="estado" header="ESTADO" sortable>
              <template #body="slotProps">
                <StatusPill
                  :active="slotProps.data.estado"
                  :readonly="!can('feriados_academicos:editar')"
                  @click="
                    can('feriados_academicos:editar') &&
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
                    v-if="!can('feriados_academicos:ver') && can('feriados_academicos:listar')" />
                  <button
                    v-if="can('feriados_academicos:ver')"
                    @click.stop="viewItem(slotProps.data)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('feriados_academicos:editar') && can('feriados_academicos:listar')" />
                  <button
                    v-if="can('feriados_academicos:editar')"
                    @click.stop="editItem(slotProps.data)"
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
              v-for="item in paginatedItems"
              :key="item.id"
              class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative overflow-hidden"
              :class="[
                'border-l-[3px]',
                item.estado
                  ? 'border-l-primary-500'
                  : 'border-l-gray-300 dark:border-l-gray-600',
              ]"
            >
              <div class="flex justify-between items-start mb-4">
                <div
                  :class="[
                    'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                    item.estado
                      ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                      : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                  ]"
                >
                  {{ item.nombre?.charAt(0).toUpperCase() }}
                </div>
                <Tag
                  :value="item.estado ? '● Activo' : 'Inactivo'"
                  :severity="'secondary'"
                  class="!text-[9px] !font-black shrink-0"
                  :class="
                    item.estado
                      ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                      : ''
                  "
                />
              </div>
              <h3
                class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
              >
                {{ item.nombre }}
              </h3>
              <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-4">
                {{ formatDate(item.mes, item.dia) }}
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
                    >{{ item.creadoEn }}</span
                  >
                </div>
                <div class="flex items-center justify-between">
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Clock class="w-3 h-3" /> Actualizado
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                    >{{ item.actualizadoEn }}</span
                  >
                </div>
                <div
                  v-if="item.actualizadoPorUser"
                  class="flex items-center justify-between"
                >
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Shield class="w-3 h-3" /> Responsable
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                    >{{ item.actualizadoPorUser?.nombreUsuario || "—" }}</span
                  >
                </div>
              </div>

              <div
                class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
              >
                <button
                  @click.stop="
                    can('feriados_academicos:editar') && confirmToggleStatus(item)
                  "
                  class="flex items-center gap-1.5 cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="item.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                  <span
                    :class="[
                      'text-xs font-black uppercase transition-colors',
                      item.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                    ]"
                    >{{ item.estado ? "Activo" : "Inactivo" }}</span
                  >
                </button>
                <div class="flex items-center gap-1.5">
                  <PermisoBadge
                    v-if="!can('feriados_academicos:ver') && can('feriados_academicos:listar')" />
                  <button
                    v-if="can('feriados_academicos:ver')"
                    @click.stop="viewItem(item)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('feriados_academicos:editar') && can('feriados_academicos:listar')" />
                  <button
                    v-if="can('feriados_academicos:editar')"
                    @click.stop="editItem(item)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
                  >
                    <Edit2 class="w-3.5 h-3.5 shrink-0" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="px-6 pb-6">
            <PaginationBar
              :total="items.length"
              :page="cardPage"
              :rows-per-page="rowsPerPage"
              @update:page="cardPage = $event"
            />
          </div>
        </div>
      </div>
    </div>

    <DetalleFeriadoDialog
      :visible="viewDialog"
      :item="itemView"
      @update:visible="viewDialog = $event"
      @edit="
        viewDialog = false;
        editItem(itemView!);
      "
      @toggleStatus="
        viewDialog = false;
        confirmToggleStatus(itemView!);
      "
    />

    <Dialog
      v-model:visible="itemDialog"
      :header="editMode ? 'Editar Feriado' : 'Nuevo Feriado'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
      :dismissableMask="false"
    >
      <div class="flex flex-col gap-6 py-4 overflow-y-auto overflow-x-hidden">
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
              >Mes <span class="text-red-500">*</span></label
            >
            <Select
              v-model="itemForm.mes"
              :options="meses"
              optionLabel="label"
              optionValue="value"
              placeholder="Mes"
              :invalid="submitted && !itemForm.mes"
              class="w-full !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner [&_.p-select-label]:!py-3.5 [&_.p-select-label]:!text-sm"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
              >Día <span class="text-red-500">*</span></label
            >
            <InputNumber
              v-model="itemForm.dia"
              :min="1"
              :max="31"
              placeholder="Día"
              :invalid="submitted && !itemForm.dia"
              class="w-full [&_input]:!rounded-2xl [&_input]:!bg-gray-50 dark:[&_input]:!bg-[#1a1a1a] [&_input]:!border-none shadow-inner [&_input]:!py-3.5 [&_input]:!text-sm"
            />
          </div>
        </div>
        <div v-if="submitted && (!itemForm.mes || !itemForm.dia)" class="ml-1">
          <small class="text-red-500 text-[10px] font-black uppercase"
            >Fecha Requerida</small
          >
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Nombre del Feriado <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="itemForm.nombre"
            placeholder="Ej: Año Nuevo"
            :invalid="submitted && !itemForm.nombre"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !itemForm.nombre"
            >Campo Requerido</small
          >
        </div>
      </div>
      <template #footer>
        <div
          class="flex gap-4 justify-end p-6 border-t border-gray-50 dark:border-[#262626]"
        >
          <Button
            label="Cancelar"
            variant="text"
            @click="itemDialog = false"
            class="!text-gray-400 !font-black !text-xs !tracking-widest !uppercase"
          />
          <Button
            label="Guardar Cambios"
            @click="saveItem"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !tracking-widest !uppercase !px-8 !py-4 !rounded-2xl !shadow-xl hover:!scale-105 transition-all"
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
          {{ itemToToggle?.estado ? "desactivar" : "activar" }} el feriado
          <span class="font-bold text-gray-900 dark:text-white">{{
            itemToToggle?.nombre
          }}</span
          >?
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
            :label="itemToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              itemToToggle?.estado
                ? '!bg-red-500 hover:!bg-red-600'
                : '!bg-green-500 hover:!bg-green-600',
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

:deep(.p-invalid)::placeholder {
  color: #9ca3af !important;
}
</style>

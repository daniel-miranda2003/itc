<script setup lang="ts">
import { estadoChips } from "@/shared/constants/table";
import { ref, onMounted, computed } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import {
  Plus,
  LayoutGrid,
  List,
  DoorOpen,
  MapPin,
  Users,
  Eye,
  Edit2,
  Calendar,
  Clock,
  Shield,
} from "lucide-vue-next";
import ToggleSwitch from "primevue/toggleswitch";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import DetalleAulaDialog from "@/modules/aulas/components/DetalleAulaDialog.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import { useAulas } from "@/modules/aulas/composables/useAulas";
import { aulaService } from "@/modules/aulas/services/aulaService";
import type { Aula, AulaForm } from "@/modules/aulas/types";
const toast = useToast();
const { can } = usePermiso();
const estadoChipItems = estadoChips();
const { items, loading, lazyParams, fetchItems, onFilter, onSort } = useAulas();
const selectedItems = ref<Aula[]>([]);
const isTableView = ref(true);
const itemDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const itemForm = ref<AulaForm>({
  codigo: "",
  nombre: "",
  ubicacion: "",
  capacidad: null,
  estado: true,
});
const serverErrors = ref<Record<string, string>>({});
const statusDialog = ref(false);
const itemToToggle = ref<Aula | null>(null);
const viewDialog = ref(false);
const itemView = ref<Aula | null>(null);
const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedItems = computed(() =>
  items.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const summaryMetrics = computed(() => {
  const activosPag = items.value.filter((i) => i.estado).length;
  const inactivosPag = items.value.filter((i) => !i.estado).length;
  return [
    { label: "Total en catálogo", value: items.value?.length || 0 },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

const viewItem = (item: Aula) => {
  itemView.value = item;
  viewDialog.value = true;
};

onMounted(async () => {
  await fetchItems();
});

const openNew = () => {
  itemForm.value = {
    codigo: "",
    nombre: "",
    ubicacion: "",
    capacidad: null,
    estado: true,
  };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  itemDialog.value = true;
};

const editItem = (item: Aula) => {
  itemForm.value = {
    id: item.id,
    codigo: item.codigo,
    nombre: item.nombre,
    ubicacion: item.ubicacion || "",
    capacidad: item.capacidad || null,
    estado: item.estado,
  };
  editMode.value = true;
  serverErrors.value = {};
  itemDialog.value = true;
};

const saveItem = async () => {
  submitted.value = true;
  serverErrors.value = {};
  if (!itemForm.value.nombre || !itemForm.value.codigo) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "Complete todos los campos obligatorios",
      life: 3000,
    });
    return;
  }
  try {
    const payload: any = {
      codigo: itemForm.value.codigo,
      nombre: itemForm.value.nombre,
    };
    if (itemForm.value.ubicacion) payload.ubicacion = itemForm.value.ubicacion;
    if (itemForm.value.capacidad) payload.capacidad = itemForm.value.capacidad;
    if (editMode.value) {
      payload.estado = itemForm.value.estado;
      await aulaService.update(itemForm.value.id!, payload);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Aula actualizada",
        life: 3000,
      });
    } else {
      await aulaService.create(payload);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Aula creada",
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
    await aulaService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Aulas deshabilitadas",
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

const confirmToggleStatus = (item: Aula) => {
  itemToToggle.value = item;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!itemToToggle.value) return;
  try {
    const newState = !itemToToggle.value.estado;
    await aulaService.update(itemToToggle.value.id, { estado: newState });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Aula ${newState ? "activada" : "desactivada"} correctamente`,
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
          Gestión de Aulas
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de espacios físicos y capacidad.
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
          v-if="can('aulas:crear')"
          @click="openNew"
          label="Nueva Aula"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
          ><template #icon><Plus class="w-5 h-5 mr-2" /></template
        ></Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedItems.length > 0 && can('aulas:editar')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedItems.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Aulas Seleccionadas</span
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
            placeholder="Buscar por código o nombre de aula…"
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
          <Column header="Aula"
            ><template #body><Skeleton width="160px" /></template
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
            Sin datos
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            No se encontraron aulas registradas. Puedes agregar una nueva
            haciendo clic en el botón de arriba.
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
              v-if="can('aulas:editar')"
              selectionMode="multiple" headerStyle="width: 3rem" />
            <Column header="#" headerStyle="width: 3.5rem">
              <template #body="slotProps">
                <span class="table-entity-sub font-medium">{{
                  (slotProps.index + 1).toString().padStart(2, "0")
                }}</span>
              </template>
            </Column>
            <Column field="nombre" header="Aula" sortable>
              <template #body="slotProps">
                <EntityCell
                  :initial="slotProps.data.nombre"
                  :title="slotProps.data.nombre"
                  :subtitles="[
                    `Código ${slotProps.data.codigo}`,
                    slotProps.data.ubicacion
                      ? `Ubicación: ${slotProps.data.ubicacion}`
                      : '',
                    slotProps.data.capacidad
                      ? `Capacidad: ${slotProps.data.capacidad} personas`
                      : '',
                  ]"
                  :row-index="slotProps.index"
                />
              </template>
            </Column>
            <Column field="estado" header="ESTADO" sortable>
              <template #body="slotProps">
                <StatusPill
                  :active="slotProps.data.estado"
                  :readonly="!can('aulas:editar')"
                  @click="
                    can('aulas:editar') &&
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
            <Column header="RESPONSABLE" class="hidden 2xl:table-cell">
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
                    v-if="!can('aulas:ver') && can('aulas:listar')" />
                  <button
                    v-if="can('aulas:ver')"
                    @click.stop="viewItem(slotProps.data)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('aulas:editar') && can('aulas:listar')" />
                  <button
                    v-if="can('aulas:editar')"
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
              class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden"
              :class="[
                'border-l-[3px]',
                item.estado
                  ? 'border-l-[#1D9E75]'
                  : 'border-l-gray-300 dark:border-l-gray-600',
              ]"
            >
              <!-- Header: avatar + badge -->
              <div class="flex justify-between items-start mb-4">
                <div
                  :class="[
                    'w-11 h-11 rounded-xl flex items-center justify-center border transition-colors shrink-0',
                    item.estado
                      ? 'bg-[#1D9E75]/10 border-[#1D9E75]/20 text-[#1D9E75]'
                      : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                  ]"
                >
                  <DoorOpen class="w-5 h-5" />
                </div>
                <Tag
                  :value="item.estado ? '● Activo' : 'Inactivo'"
                  :severity="item.estado ? 'success' : 'secondary'"
                  class="!text-[9px] !font-black shrink-0"
                />
              </div>

              <!-- Name: wraps instead of truncates -->
              <h3
                class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-1"
              >
                {{ item.nombre }}
              </h3>
              <Tag
                :value="item.codigo"
                severity="info"
                class="!text-[9px] !font-black !w-fit mb-3"
              />

              <!-- Meta info -->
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
                <div
                  v-if="item.ubicacion"
                  class="flex items-center justify-between"
                >
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <MapPin class="w-3 h-3" /> Ubicación
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                    >{{ item.ubicacion }}</span
                  >
                </div>
                <div
                  v-if="item.capacidad"
                  class="flex items-center justify-between"
                >
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Users class="w-3 h-3" /> Capacidad
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                    >{{ item.capacidad }} personas</span
                  >
                </div>
              </div>

              <!-- Footer: toggle + edit -->
              <div
                class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
              >
                <button
                  @click.stop="
                    can('aulas:editar') && confirmToggleStatus(item)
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
                    v-if="!can('aulas:ver') && can('aulas:listar')" />
                  <button
                    v-if="can('aulas:ver')"
                    @click.stop="viewItem(item)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('aulas:editar') && can('aulas:listar')" />
                  <button
                    v-if="can('aulas:editar')"
                    @click="editItem(item)"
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
            :total="items.length"
            :page="cardPage"
            :rows-per-page="rowsPerPage"
            @update:page="cardPage = $event"
          />
        </div>
      </div>
    </div>

    <DetalleAulaDialog
      :visible="viewDialog"
      :aula="itemView"
      @update:visible="viewDialog = $event"
      @edit="
        viewDialog = false;
        editItem(itemView!);
      "
    />

    <Dialog
      v-model:visible="itemDialog"
      :header="editMode ? 'Editar Aula' : 'Nueva Aula'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
      :dismissableMask="false"
    >
      <div class="flex flex-col gap-6 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Código <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="itemForm.codigo"
            placeholder="Ej: LAB-01"
            :invalid="submitted && !itemForm.codigo"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !itemForm.codigo"
            >Campo Requerido</small
          >
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Nombre <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="itemForm.nombre"
            placeholder="Ej: Laboratorio de Computación"
            :invalid="submitted && !itemForm.nombre"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !itemForm.nombre"
            >Campo Requerido</small
          >
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Ubicación
            <span class="text-gray-300 dark:text-gray-600"
              >(Opcional)</span
            ></label
          >
          <InputText
            v-model="itemForm.ubicacion"
            placeholder="Ej: Piso 2, Bloque A"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Capacidad
            <span class="text-gray-300 dark:text-gray-600"
              >(Opcional)</span
            ></label
          >
          <InputNumber
            v-model="itemForm.capacidad"
            placeholder="Ej: 30"
            :min="1"
            class="[&_input]:!py-3.5 [&_input]:!rounded-2xl [&_input]:!text-sm [&_input]:!bg-gray-50 dark:[&_input]:!bg-[#1a1a1a] [&_input]:!border-none dark:[&_input]:!text-white"
          />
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
          {{ itemToToggle?.estado ? "desactivar" : "activar" }} el aula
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

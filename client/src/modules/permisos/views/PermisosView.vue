<script setup lang="ts">
import { estadoChips } from "@/shared/constants/table";
import { ref, onMounted, computed } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import ToggleSwitch from "primevue/toggleswitch";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import Tag from "primevue/tag";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import {
  Key,
  LayoutGrid,
  List,
  Edit2,
  Calendar,
  Clock,
  Plus,
  Shield,
} from "lucide-vue-next";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import { usePermisos } from "@/modules/permisos/composables/usePermisos";
import { permisoService } from "@/modules/permisos/services/permisoService";
import type { Permiso, PermisoForm } from "@/modules/permisos/types";
const toast = useToast();
const { can } = usePermiso();
const estadoChipItems = estadoChips();
const { permisos, loading, lazyParams, fetchPermisos, onSort } = usePermisos();
const isTableView = ref(true);
const permisoDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const permisoForm = ref<PermisoForm>({
  id: "",
  nombre: "",
  descripcion: "",
  modulo: "",
  estado: true,
});
const serverErrors = ref<Record<string, string>>({});
const viewDialog = ref(false);
const permisoView = ref<Permiso | null>(null);
const statusDialog = ref(false);
const permisoToToggle = ref<Permiso | null>(null);
const selectedPermisos = ref<Permiso[]>([]);
const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedPermisos = computed(() =>
  permisos.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

onMounted(async () => {
  await fetchPermisos();
});

const openNew = () => {
  permisoForm.value = {
    id: "",
    nombre: "",
    descripcion: "",
    modulo: "",
    estado: true,
  };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  permisoDialog.value = true;
};

const editPermiso = (permiso: Permiso) => {
  permisoForm.value = {
    id: permiso.id,
    nombre: permiso.nombre,
    descripcion: permiso.descripcion || "",
    modulo: permiso.modulo || "",
    estado: permiso.estado,
  };
  editMode.value = true;
  submitted.value = false;
  serverErrors.value = {};
  permisoDialog.value = true;
};

const viewPermiso = (permiso: Permiso) => {
  permisoView.value = permiso;
  viewDialog.value = true;
};

const savePermiso = async () => {
  submitted.value = true;
  serverErrors.value = {};

  const newErrors: Record<string, string> = {};
  if (!permisoForm.value.nombre)
    newErrors.nombre = "El nombre del permiso es obligatorio";

  if (Object.keys(newErrors).length > 0) {
    serverErrors.value = newErrors;
    return;
  }

  try {
    if (editMode.value) {
      await permisoService.update(permisoForm.value.id!, {
        nombre: permisoForm.value.nombre,
        descripcion: permisoForm.value.descripcion,
        modulo: permisoForm.value.modulo,
        estado: permisoForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Permiso actualizado",
        life: 3000,
      });
    } else {
      await permisoService.create({
        nombre: permisoForm.value.nombre,
        descripcion: permisoForm.value.descripcion,
        modulo: permisoForm.value.modulo,
        estado: permisoForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Permiso creado",
        life: 3000,
      });
    }
    permisoDialog.value = false;
    fetchPermisos();
  } catch (error: any) {
    if (
      error.response?.data?.errors &&
      Array.isArray(error.response.data.errors)
    ) {
      serverErrors.value = error.response.data.errors.reduce(
        (
          acc: Record<string, string>,
          curr: { path: string; message: string },
        ) => {
          acc[curr.path] = curr.message;
          return acc;
        },
        {} as Record<string, string>,
      );
    }
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al guardar",
      life: 3000,
    });
  }
};

const confirmToggleStatus = (permiso: Permiso) => {
  permisoToToggle.value = permiso;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!permisoToToggle.value) return;
  try {
    const newState = !permisoToToggle.value.estado;
    await permisoService.update(permisoToToggle.value.id, {
      nombre: permisoToToggle.value.nombre,
      descripcion: permisoToToggle.value.descripcion,
      modulo: permisoToToggle.value.modulo,
      estado: newState,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Permiso ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    permisoToToggle.value = null;
    fetchPermisos();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al cambiar estado",
      life: 3000,
    });
  }
};

const confirmBulkDisable = async () => {
  if (!selectedPermisos.value.length) return;
  try {
    const ids = selectedPermisos.value.map((p) => p.id);
    await permisoService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Permisos deshabilitados",
      life: 3000,
    });
    selectedPermisos.value = [];
    fetchPermisos();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al deshabilitar",
      life: 3000,
    });
  }
};

const summaryMetrics = computed(() => {
  const permisosArray = permisos.value || [];
  const activosPag = permisosArray.filter((i: any) => i.estado).length;
  const inactivosPag = permisosArray.filter((i: any) => !i.estado).length;
  return [
    { label: "Total en catálogo", value: permisosArray.length },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

const onFilter = () => {
  fetchPermisos();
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
          Gestión de Permisos
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Configuración granular de accesos.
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
          v-if="can('permisos:crear')"
          @click="openNew"
          label="Nuevo Permiso"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedPermisos.length > 0 && can('permisos:editar')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedPermisos.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Permisos Seleccionados</span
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
            placeholder="Buscar permiso…"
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

      <div v-if="loading" class="p-6">
        <DataTable :value="Array(rowsPerPage).fill({})" class="p-datatable-sm">
          <Column selectionMode="multiple" headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 3.5rem"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="Nombre del Permiso"
            ><template #body><Skeleton width="200px" /></template
          ></Column>
          <Column header="Módulo"
            ><template #body><Skeleton width="120px" /></template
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
      <div
        v-else-if="permisos.length === 0"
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
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
          Sin datos
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          No se encontraron permisos registrados.
        </p>
      </div>
      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          :value="permisos"
          v-model:selection="selectedPermisos"
          :sortField="lazyParams.sortField"
          :sortOrder="lazyParams.sortOrder"
          @sort="onSort($event as any)"
          class="table-datatable"
          dataKey="id"
          responsiveLayout="scroll"
          :paginator="true"
          :rows="rowsPerPage"
        >
          <Column
            v-if="can('permisos:editar')"
            selectionMode="multiple"
            headerStyle="width: 4rem; padding-left: 1.5rem"
          ></Column>
          <Column header="#" headerStyle="width: 4rem">
            <template #body="slotProps">
              <span class="text-xs text-gray-400 font-bold tracking-tighter">{{
                (slotProps.index + 1).toString().padStart(2, "0")
              }}</span>
            </template>
          </Column>
          <Column field="nombre" header="NOMBRE DEL PERMISO" sortable>
            <template #body="slotProps">
              <div class="flex items-center gap-4 py-2">
                <div
                  class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                >
                  <Key class="w-4 h-4 text-gray-400" />
                </div>
                <div class="flex flex-col">
                  <span
                    class="font-black text-sm text-gray-900 dark:text-white"
                    >{{ slotProps.data.nombre }}</span
                  >
                  <span class="text-[10px] text-gray-400">{{
                    slotProps.data.descripcion
                  }}</span>
                </div>
              </div>
            </template>
          </Column>
          <Column field="modulo" header="MÓDULO" sortable>
            <template #body="slotProps">
              <span
                class="text-xs font-bold text-gray-500 uppercase tracking-widest"
                >{{ slotProps.data.modulo || "-" }}</span
              >
            </template>
          </Column>
          <Column field="estado" header="ESTADO" sortable>
            <template #body="slotProps">
              <div class="flex items-center gap-2.5">
                <div
                  v-if="can('permisos:editar')"
                  @click.stop="confirmToggleStatus(slotProps.data)"
                  class="cursor-pointer"
                  v-tooltip.top="
                    slotProps.data.estado ? 'Desactivar' : 'Activar'
                  "
                >
                  <ToggleSwitch
                    :modelValue="slotProps.data.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
                <ToggleSwitch
                  v-else
                  :modelValue="slotProps.data.estado"
                  readonly
                  class="scale-75 pointer-events-none"
                />
                <span
                  :class="[
                    'text-xs font-black uppercase',
                    slotProps.data.estado ? 'text-green-600' : 'text-gray-400',
                  ]"
                  >{{ slotProps.data.estado ? "Activo" : "Inactivo" }}</span
                >
              </div>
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
                  v-if="!can('permisos:ver') && can('permisos:listar')"
                />
                <button
                  v-if="can('permisos:ver')"
                  @click.stop="viewPermiso(slotProps.data)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                >
                  <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  <span>Ver</span>
                </button>
                <PermisoBadge
                  v-if="!can('permisos:editar') && can('permisos:listar')"
                />
                <button
                  v-if="can('permisos:editar')"
                  @click.stop="editPermiso(slotProps.data)"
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
      <div v-else class="animate-in fade-in duration-500">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          <div
            v-for="permiso in paginatedPermisos"
            :key="permiso.id"
            class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative overflow-hidden"
            :class="[
              'border-l-[3px]',
              permiso.estado
                ? 'border-l-primary-500'
                : 'border-l-gray-300 dark:border-l-gray-600',
            ]"
          >
            <div class="flex justify-between items-start mb-4">
              <div
                :class="[
                  'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                  permiso.estado
                    ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                    : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                ]"
              >
                {{ permiso.nombre?.charAt(0).toUpperCase() }}
              </div>
              <Tag
                :value="permiso.estado ? '● Activo' : 'Inactivo'"
                :severity="'secondary'"
                class="!text-[9px] !font-black shrink-0"
                :class="
                  permiso.estado
                    ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                    : ''
                "
              />
            </div>
            <h3
              class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
            >
              {{ permiso.nombre }}
            </h3>
            <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-1">
              {{ permiso.descripcion || "Sin descripción" }}
            </p>
            <p
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4"
            >
              {{ permiso.modulo || "General" }}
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
                  >{{ permiso.creadoEn }}</span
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
                  >{{ permiso.actualizadoEn }}</span
                >
              </div>
              <div
                v-if="permiso.actualizadoPorUser"
                class="flex items-center justify-between"
              >
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Shield class="w-3 h-3" /> Responsable
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ permiso.actualizadoPorUser?.nombreUsuario || "—" }}</span
                >
              </div>
            </div>

            <div
              class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
            >
              <button
                v-if="can('permisos:editar')"
                @click.stop="confirmToggleStatus(permiso)"
                class="flex items-center gap-1.5 cursor-pointer"
              >
                <ToggleSwitch
                  :modelValue="permiso.estado"
                  :readonly="true"
                  class="scale-75 pointer-events-none"
                />
              </button>
              <button
                v-else
                class="flex items-center gap-1.5"
              >
                <ToggleSwitch
                  :modelValue="permiso.estado"
                  readonly
                  class="scale-75 pointer-events-none"
                />
                <span
                  :class="[
                    'text-xs font-black uppercase transition-colors',
                    permiso.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                  ]"
                  >{{ permiso.estado ? "Activo" : "Inactivo" }}</span
                >
              </button>
              <div class="flex items-center gap-1.5">
                <PermisoBadge
                  v-if="!can('permisos:ver') && can('permisos:listar')"
                />
                <button
                  v-if="can('permisos:ver')"
                  @click.stop="viewPermiso(permiso)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                >
                  <svg
                    class="w-3.5 h-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <span>Ver</span>
                </button>
                <PermisoBadge
                  v-if="!can('permisos:editar') && can('permisos:listar')"
                />
                <button
                  v-if="can('permisos:editar')"
                  @click.stop="editPermiso(permiso)"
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
            :total="permisos.length"
            :page="cardPage"
            :rows-per-page="rowsPerPage"
            @update:page="cardPage = $event"
          />
        </div>
      </div>
    </div>
    <Dialog
      v-model:visible="permisoDialog"
      :header="editMode ? 'Editar Permiso' : 'Nuevo Permiso'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
    >
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Nombre <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="permisoForm.nombre"
            placeholder="ej: crear_usuario"
            :invalid="submitted && !!serverErrors.nombre"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
          />
          <small
            v-if="submitted && serverErrors.nombre"
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            >{{ serverErrors.nombre }}</small
          >
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Descripción</label
          >
          <InputText
            v-model="permisoForm.descripcion"
            placeholder="Breve descripción"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Módulo</label
          >
          <InputText
            v-model="permisoForm.modulo"
            placeholder="Ej: Usuarios"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
          />
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="permisoDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            label="Guardar"
            @click="savePermiso"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
    <Dialog
      v-model:visible="viewDialog"
      :modal="true"
      :draggable="false"
      :closable="false"
      class="!w-[95vw] !max-w-[640px] custom-dialog"
      :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
    >
      <template #header>
        <div
          class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
        >
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-gray-50 dark:bg-[#222] border border-gray-100 dark:border-[#333] text-gray-600 dark:text-gray-300"
            >
              <Key class="w-6 h-6" />
            </div>
            <div>
              <h2
                class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
              >
                {{ permisoView?.nombre }}
              </h2>
              <Tag
                :value="permisoView?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="permisoView?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Button
              v-if="can('permisos:editar')"
              @click="
                editPermiso(permisoView!);
                viewDialog = false;
              "
              label="Editar"
              size="small"
              class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-4 !py-2 !rounded-xl"
            />
            <Button
              @click="viewDialog = false"
              variant="text"
              rounded
              class="!text-gray-400 !p-2"
            >
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          </div>
        </div>
      </template>

      <div v-if="permisoView" class="overflow-auto max-h-[70vh]">
        <div class="flex flex-col gap-5 p-6">
          <div class="flex flex-col gap-1">
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Nombre</span
            >
            <span class="text-base font-black text-gray-900 dark:text-white">{{
              permisoView.nombre
            }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Descripción</span
            >
            <span
              class="text-sm font-medium text-gray-600 dark:text-gray-300"
              >{{ permisoView.descripcion || "Sin descripción" }}</span
            >
          </div>
          <div class="flex flex-col gap-1">
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Módulo</span
            >
            <span class="text-sm font-bold text-gray-900 dark:text-white">{{
              permisoView.modulo || "General"
            }}</span>
          </div>
        </div>

        <div
          class="flex items-center gap-6 px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
        >
          <div class="flex items-center gap-2">
            <Calendar class="w-3.5 h-3.5 text-gray-400" />
            <span class="text-[10px] font-black text-gray-400 uppercase"
              >Creado</span
            >
            <span
              class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
              >{{ permisoView.creadoEn }}</span
            >
          </div>
          <div class="flex items-center gap-2">
            <Clock class="w-3.5 h-3.5 text-gray-400" />
            <span class="text-[10px] font-black text-gray-400 uppercase"
              >Actualizado</span
            >
            <span
              class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
              >{{ permisoView.actualizadoEn }}</span
            >
          </div>
        </div>
        <div
          v-if="permisoView.actualizadoPorUser"
          class="px-6 py-3 border-t border-gray-100 dark:border-white/5 flex items-center gap-2"
        >
          <Shield class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Responsable</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ permisoView.actualizadoPorUser?.nombreUsuario }}</span
          >
        </div>
      </div>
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
          {{ permisoToToggle?.estado ? "desactivar" : "activar" }} el permiso
          <span class="font-bold text-gray-900 dark:text-white">{{
            permisoToToggle?.nombre
          }}</span
          >?
        </p>
        <p
          v-if="permisoToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          Los usuarios podrían perder este acceso.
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
            :label="permisoToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              permisoToToggle?.estado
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
:deep(.custom-table .p-datatable-thead > tr > th) {
  background: transparent;
  color: #a3a3a3;
  font-size: 10px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  padding: 2rem 1.5rem;
  border-bottom: 2px solid rgba(0, 0, 0, 0.02);
}

.dark :deep(.custom-table .p-datatable-thead > tr > th) {
  color: #666;
  border-bottom-color: #262626;
}

:deep(.custom-table .p-datatable-tbody > tr) {
  background: transparent;
  transition: all 0.3s;
}

:deep(.custom-table .p-datatable-tbody > tr:hover) {
  background: rgba(0, 0, 0, 0.01) !important;
}

.dark :deep(.custom-table .p-datatable-tbody > tr:hover) {
  background: rgba(255, 255, 255, 0.01) !important;
}

:deep(.custom-table .p-datatable-tbody > tr > td) {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.02);
}

.dark :deep(.custom-table .p-datatable-tbody > tr > td) {
  border-bottom-color: #262626;
}

:deep(.p-paginator) {
  background: transparent !important;
  border: none !important;
  padding: 2rem !important;
}

.dark :deep(.p-paginator) {
  color: #666 !important;
}

.dark :deep(.p-paginator .p-paginator-page),
.dark :deep(.p-paginator .p-paginator-next),
.dark :deep(.p-paginator .p-paginator-last),
.dark :deep(.p-paginator .p-paginator-first),
.dark :deep(.p-paginator .p-paginator-prev) {
  color: #666 !important;
}

.dark :deep(.p-paginator .p-highlight) {
  background: #262626 !important;
  color: white !important;
}

:deep(.p-invalid)::placeholder {
  color: #9ca3af !important;
}
</style>

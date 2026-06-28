<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import RowActions from "@/shared/components/table/RowActions.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import DetalleRolDialog from "@/modules/roles/components/DetalleRolDialog.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  Plus,
  Shield,
  LayoutGrid,
  List,
  Eye,
  Edit2,
  Calendar,
  Clock,
} from "lucide-vue-next";
import ToggleSwitch from "primevue/toggleswitch";
import { useRoles } from "@/modules/roles/composables/useRoles";
import { estadoChips } from "@/shared/constants/table";
import { rolService } from "@/modules/roles/services/rolService";
import type { Rol, RolForm } from "@/modules/roles/types";
import { usePermisos } from "@/modules/permisos/composables/usePermisos";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
const toast = useToast();
const { roles, loading, lazyParams, isTableView, fetchRoles, onSort } =
  useRoles();
const { permisos, fetchPermisos } = usePermisos();
const { can } = usePermiso();

const estadoChipItems = estadoChips();

const onFilter = () => {
  fetchRoles();
};
const rolDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const rolForm = ref<RolForm>({
  id: "",
  nombre: "",
  estado: true,
  permisos: [],
});
const serverErrors = ref<Record<string, string>>({});
const statusDialog = ref(false);
const rolToToggle = ref<Rol | null>(null);
const selectedRoles = ref<Rol[]>([]);
const viewDialog = ref(false);
const rolView = ref<Rol | null>(null);

// Paginacion
const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedRoles = computed(() =>
  roles.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

onMounted(async () => {
  await fetchRoles();
  await fetchPermisos();
});

const openNew = () => {
  rolForm.value = {
    id: "",
    nombre: "",
    estado: true,
    permisos: [],
  };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  rolDialog.value = true;
};

const viewRol = (rol: Rol) => {
  rolView.value = rol;
  viewDialog.value = true;
};

const editRol = (rol: Rol) => {
  rolForm.value = {
    id: rol.id,
    nombre: rol.nombre,
    estado: rol.estado,
    permisos: rol.permisos ? rol.permisos.map((p) => p.id) : [],
  };
  editMode.value = true;
  serverErrors.value = {};
  rolDialog.value = true;
};

const saveRol = async () => {
  submitted.value = true;
  serverErrors.value = {};

  const newErrors: Record<string, string> = {};
  if (!rolForm.value.nombre)
    newErrors.nombre = "El nombre del rol es obligatorio";

  if (Object.keys(newErrors).length > 0) {
    serverErrors.value = newErrors;
    return;
  }

  try {
    if (editMode.value) {
      await rolService.update(rolForm.value.id!, {
        nombre: rolForm.value.nombre,
        estado: rolForm.value.estado,
        permisos: rolForm.value.permisos,
      });
      toast.add({
        severity: "success",
        summary: "Exito",
        detail: "Rol actualizado",
        life: 3000,
      });
    } else {
      await rolService.create({
        nombre: rolForm.value.nombre,
        estado: rolForm.value.estado,
        permisos: rolForm.value.permisos,
      });
      toast.add({
        severity: "success",
        summary: "Exito",
        detail: "Rol creado",
        life: 3000,
      });
    }
    rolDialog.value = false;
    fetchRoles();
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

const confirmToggleStatus = (rol: Rol) => {
  rolToToggle.value = rol;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!rolToToggle.value) return;
  try {
    const newState = !rolToToggle.value.estado;
    await rolService.update(rolToToggle.value.id, {
      nombre: rolToToggle.value.nombre,
      estado: newState,
      permisos: rolToToggle.value.permisos?.map((p) => p.id) || [],
    });
    toast.add({
      severity: "success",
      summary: "Exito",
      detail: `Rol ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    rolToToggle.value = null;
    fetchRoles();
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
  if (!selectedRoles.value.length) return;
  try {
    const ids = selectedRoles.value.map((r) => r.id);
    await rolService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Exito",
      detail: "Roles deshabilitados",
      life: 3000,
    });
    selectedRoles.value = [];
    fetchRoles();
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
  const rolesArray = roles.value || [];
  const activosPag = rolesArray.filter((i: any) => i.estado).length;
  const inactivosPag = rolesArray.filter((i: any) => !i.estado).length;
  return [
    { label: "Total en catalogo", value: rolesArray.length },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div class="flex items-center gap-3">
        <div>
          <h1
            class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
          >
            Gestion de Roles
          </h1>
          <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
            Administracion de perfiles y accesos.
          </p>
        </div>
        <PermisoBadge
          v-if="
            !can('roles:crear') && !can('roles:editar') && !can('roles:estado')
          "
        />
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
          v-if="can('roles:crear')"
          @click="openNew"
          label="Nuevo Rol"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedRoles.length > 0 && can('roles:estado')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedRoles.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Roles Seleccionados</span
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
            placeholder="Buscar rol..."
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
          <Column header="Nombre del Rol"
            ><template #body><Skeleton width="180px" /></template
          ></Column>
          <Column header="Estado"
            ><template #body><Skeleton width="72px" /></template
          ></Column>
          <Column header="Registro" class="hidden lg:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="Ult. Actividad" class="hidden xl:table-cell"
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
        v-else-if="roles.length === 0"
        class="flex flex-col items-center justify-center py-16 px-4 text-center"
      >
        <div
          class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
        >
          <Shield class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
          Sin datos
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          No se encontraron roles registrados.
        </p>
      </div>

      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          v-model:selection="selectedRoles"
          :value="roles"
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
            v-if="can('roles:estado')"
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
          <Column field="nombre" header="NOMBRE DEL ROL" sortable>
            <template #body="slotProps">
              <EntityCell
                :initial="slotProps.data.nombre"
                :title="slotProps.data.nombre"
                :subtitles="['Perfil de acceso al sistema']"
                :row-index="slotProps.index"
              />
            </template>
          </Column>
          <Column field="estado" header="ESTADO" sortable>
            <template #body="slotProps">
              <StatusPill
                :active="slotProps.data.estado"
                :readonly="!can('roles:estado')"
                @click="
                  can('roles:estado') && confirmToggleStatus(slotProps.data)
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
            header="ULT. ACTIVIDAD"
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
          <Column header="" headerStyle="width: 7.5rem; text-align: right">
            <template #body="slotProps">
              <RowActions
                :showEdit="can('roles:editar')"
                @view="viewRol(slotProps.data)"
                @edit="editRol(slotProps.data)"
              />
            </template>
          </Column>
        </DataTable>
      </div>

      <div v-else class="animate-in zoom-in-95 duration-500">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          <div
            v-for="rol in paginatedRoles"
            :key="rol.id"
            class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative overflow-hidden"
            :class="[
              'border-l-[3px]',
              rol.estado
                ? 'border-l-primary-500'
                : 'border-l-gray-300 dark:border-l-gray-600',
            ]"
          >
            <div class="flex justify-between items-start mb-4">
              <div
                :class="[
                  'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                  rol.estado
                    ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                    : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                ]"
              >
                {{ rol.nombre?.charAt(0).toUpperCase() }}
              </div>
              <Tag
                :value="rol.estado ? '● Activo' : 'Inactivo'"
                :severity="'secondary'"
                class="!text-[9px] !font-black shrink-0"
                :class="
                  rol.estado
                    ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                    : ''
                "
              />
            </div>
            <h3
              class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
            >
              {{ rol.nombre }}
            </h3>
            <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-1">
              {{ rol._count?.usuarios || 0 }} usuarios
            </p>
            <p
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4"
            >
              ROL
            </p>

            <div class="flex flex-wrap gap-1 mb-4 min-h-[18px]">
              <Tag
                v-if="!rol.permisos?.length"
                severity="secondary"
                value="Sin Permisos"
                class="!text-[8px] !px-1.5 !py-0"
              />
              <Tag
                v-for="p in rol.permisos?.slice(0, 3)"
                :key="p.id"
                :value="p.nombre"
                severity="info"
                class="!text-[8px] !px-1.5 !py-0"
              />
              <span
                v-if="rol.permisos?.length > 3"
                class="text-[9px] font-black text-gray-400 ml-1 self-center"
              >
                +{{ rol.permisos.length - 3 }}
              </span>
            </div>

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
                  >{{ rol.creadoEn }}</span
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
                  >{{ rol.actualizadoEn }}</span
                >
              </div>
              <div
                v-if="rol.actualizadoPorUser"
                class="flex items-center justify-between"
              >
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Shield class="w-3 h-3" /> Responsable
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ rol.actualizadoPorUser?.nombreUsuario || "—" }}</span
                >
              </div>
            </div>

            <div
              class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
            >
              <button
                @click.stop="can('roles:estado') && confirmToggleStatus(rol)"
                class="flex items-center gap-1.5 cursor-pointer"
              >
                <ToggleSwitch
                  :modelValue="rol.estado"
                  :readonly="true"
                  class="scale-75 pointer-events-none"
                />
                <span
                  :class="[
                    'text-xs font-black uppercase transition-colors',
                    rol.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                  ]"
                  >{{ rol.estado ? "Activo" : "Inactivo" }}</span
                >
              </button>
              <div class="flex items-center gap-1.5">
                <button
                  @click.stop="viewRol(rol)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                >
                  <Eye class="w-3.5 h-3.5 shrink-0" />
                  <span>Ver</span>
                </button>
                <button
                  v-if="can('roles:editar')"
                  @click.stop="editRol(rol)"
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
          :total="roles.length"
          :page="cardPage"
          :rows-per-page="rowsPerPage"
          @update:page="cardPage = $event"
        />
      </div>
    </div>

    <DetalleRolDialog
      :visible="viewDialog"
      :rol="rolView"
      @update:visible="viewDialog = $event"
      @edit="
        viewDialog = false;
        editRol(rolView!);
      "
    />

    <Dialog
      v-model:visible="rolDialog"
      :header="editMode ? 'Editar Rol' : 'Nuevo Rol'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[500px] custom-dialog"
      :draggable="false"
    >
      <div class="flex flex-col gap-6 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Nombre del Rol <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="rolForm.nombre"
            placeholder="Ej: EDITOR"
            :disabled="rolForm.nombre === 'ADMINISTRADOR'"
            :invalid="submitted && !!serverErrors.nombre"
            class="w-full !py-3.5 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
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
            >Permisos Asignados</label
          >
          <div
            class="grid grid-cols-1 gap-2 max-h-[250px] overflow-y-auto custom-scrollbar p-1"
          >
            <div
              v-for="permiso in permisos"
              :key="permiso.id"
              class="flex items-center gap-3 p-3 rounded-2xl border border-gray-100 dark:border-[#333] hover:bg-gray-50 dark:hover:bg-[#222] cursor-pointer transition-colors"
              @click="
                rolForm.permisos.includes(permiso.id)
                  ? (rolForm.permisos = rolForm.permisos.filter(
                      (id) => id !== permiso.id,
                    ))
                  : rolForm.permisos.push(permiso.id)
              "
            >
              <div
                class="flex-shrink-0 w-5 h-5 rounded border-2 border-gray-200 dark:border-[#444] flex items-center justify-center transition-colors"
                :class="
                  rolForm.permisos.includes(permiso.id)
                    ? 'bg-gray-900 border-gray-900 dark:bg-white dark:border-white'
                    : ''
                "
              >
                <svg
                  v-if="rolForm.permisos.includes(permiso.id)"
                  class="w-3.5 h-3.5 text-white dark:text-gray-900"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="4"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div class="flex flex-col">
                <span
                  class="text-sm font-bold text-gray-900 dark:text-white leading-none"
                  >{{ permiso.nombre }}</span
                >
                <span class="text-[10px] text-gray-400 mt-0.5">{{
                  permiso.descripcion
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div
          class="flex gap-4 justify-end p-6 border-t border-gray-50 dark:border-[#262626]"
        >
          <Button
            label="Cancelar"
            variant="text"
            @click="rolDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            label="Guardar Cambios"
            @click="saveRol"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-2xl !shadow-xl hover:!scale-105 transition-all"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="statusDialog"
      header="Confirmar Accion"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estas seguro de que deseas
          {{ rolToToggle?.estado ? "desactivar" : "activar" }} el rol
          <span class="font-bold text-gray-900 dark:text-white">{{
            rolToToggle?.nombre
          }}</span
          >?
        </p>
        <p
          v-if="rolToToggle?.estado"
          class="text-[10px] text-red-500 font-black uppercase mt-2 tracking-wider"
        >
          Los usuarios con este rol podrian perder accesos.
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
            :label="rolToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              rolToToggle?.estado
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
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #333;
}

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

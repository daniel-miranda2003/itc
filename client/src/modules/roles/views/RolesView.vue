<script setup lang="ts">
import { ref, onMounted } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import ToggleSwitch from "primevue/toggleswitch";
import { useToast } from "primevue/usetoast";
import {
  Plus,
  Search,
  Shield,
  MoreVertical,
  LayoutGrid,
  List,
} from "lucide-vue-next";
import { useRoles } from "../composables/useRoles";
import { FilterMatchMode } from "@primevue/core/api";
import { rolService } from "../services/rolService";
import type { Rol, RolForm } from "../types";
import { usePermisos } from "@/modules/permisos/composables/usePermisos";

const toast = useToast();
const { roles, loading, fetchRoles } = useRoles();
const { permisos, fetchPermisos } = usePermisos();

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});
const rowsPerPage = ref(10);
const isTableView = ref(true);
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

  if (!rolForm.value.nombre) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "El nombre es obligatorio",
      life: 3000,
    });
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
        summary: "Éxito",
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
        summary: "Éxito",
        detail: "Rol creado",
        life: 3000,
      });
    }
    rolDialog.value = false;
    fetchRoles();
  } catch (error: any) {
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
      summary: "Éxito",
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
      summary: "Éxito",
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
          Gestión de Roles
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de perfiles y accesos.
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
          @click="openNew"
          label="Nuevo Rol"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedRoles.length > 0"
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

    <div
      class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden transition-all duration-500"
    >
      <div
        class="p-6 border-b border-gray-50 dark:border-white/5 bg-gradient-to-r from-gray-50/50 to-white dark:from-[#1a1a1a] dark:to-[#161616]"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="max-w-md relative group flex-1">
            <Search
              class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              v-model="filters['global'].value"
              placeholder="Buscar rol..."
              class="w-full !pl-11 !py-3 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm focus:!ring-2 focus:!ring-gray-900/5 transition-all dark:!text-white"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-sm font-bold text-gray-500 dark:text-gray-400"
              >Mostrar:</span
            >
            <Select
              v-model="rowsPerPage"
              :options="[5, 10, 20, 50]"
              class="!w-24 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm"
            />
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <DataTable :value="Array(5).fill({})" class="p-datatable-sm">
          <Column header="#"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="NOMBRE"
            ><template #body
              ><Skeleton width="120px" height="1.5rem" /></template
          ></Column>
          <Column header="PERMISOS"
            ><template #body><Skeleton width="80px" /></template
          ></Column>
          <Column header="ESTADO"
            ><template #body><Skeleton width="60px" /></template
          ></Column>
          <Column header="USUARIOS"
            ><template #body><Skeleton width="40px" /></template
          ></Column>
        </DataTable>
      </div>

      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          :value="roles"
          v-model:selection="selectedRoles"
          :paginator="true"
          :rows="rowsPerPage"
          :globalFilterFields="['nombre']"
          v-model:filters="filters"
          class="custom-table"
          dataKey="id"
          responsiveLayout="scroll"
        >
          <Column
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
              <div class="flex items-center gap-4 py-2">
                <div
                  class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                >
                  <Shield class="w-5 h-5 text-gray-400" />
                </div>
                <span
                  class="font-black text-sm text-gray-900 dark:text-white"
                  >{{ slotProps.data.nombre }}</span
                >
              </div>
            </template>
          </Column>
          <Column field="permisos" header="PERMISOS">
            <template #body="slotProps">
              <div class="flex items-center gap-1 flex-wrap">
                <Tag
                  v-if="slotProps.data.permisos?.length === 0"
                  severity="secondary"
                  value="Sin Permisos"
                  class="!text-[10px]"
                />
                <Tag
                  v-for="p in slotProps.data.permisos?.slice(0, 3)"
                  :key="p.id"
                  :value="p.nombre"
                  severity="info"
                  class="!text-[9px] !px-2 !py-0.5"
                />
                <span
                  v-if="slotProps.data.permisos?.length > 3"
                  class="text-xs font-bold text-gray-400"
                  >+{{ slotProps.data.permisos.length - 3 }}</span
                >
              </div>
            </template>
          </Column>
          <Column field="estado" header="ESTADO" sortable>
            <template #body="slotProps">
              <div class="flex items-center gap-2.5">
                <div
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
          <Column field="_count.usuarios" header="USUARIOS">
            <template #body="slotProps">
              <span class="text-sm font-black text-gray-900 dark:text-white">{{
                slotProps.data._count?.usuarios || 0
              }}</span>
            </template>
          </Column>
          <Column header="" headerStyle="width: 4rem; text-align: center">
            <template #body="slotProps">
              <Button
                @click="editRol(slotProps.data)"
                variant="text"
                rounded
                class="!text-gray-400 hover:!text-gray-900 dark:hover:!text-white"
              >
                <template #icon><MoreVertical class="w-5 h-5" /></template>
              </Button>
            </template>
          </Column>
        </DataTable>
      </div>

      <!-- Card View -->
      <div v-else class="animate-in fade-in duration-500 p-6">
        <div
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <div
            v-for="rol in roles"
            :key="rol.id"
            class="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#333] p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
          >
            <div class="flex items-start gap-4">
              <div
                class="w-12 h-12 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-lg text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
              >
                <Shield class="w-6 h-6 text-gray-400" />
              </div>
              <div class="flex-1 min-w-0">
                <h3
                  class="font-black text-gray-900 dark:text-white text-sm truncate"
                >
                  {{ rol.nombre }}
                </h3>
                <p class="text-xs text-gray-400 mt-1">
                  {{ rol._count?.usuarios || 0 }} usuarios
                </p>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap gap-1">
              <Tag
                v-if="rol.permisos?.length === 0"
                severity="secondary"
                value="Sin Permisos"
                class="!text-[10px]"
              />
              <Tag
                v-for="p in rol.permisos?.slice(0, 3)"
                :key="p.id"
                :value="p.nombre"
                severity="info"
                class="!text-[9px] !px-2 !py-0.5"
              />
              <span
                v-if="rol.permisos?.length > 3"
                class="text-xs font-bold text-gray-400"
                >+{{ rol.permisos.length - 3 }}</span
              >
            </div>

            <div
              class="flex items-center justify-between mt-4 pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2">
                <div
                  @click.stop="confirmToggleStatus(rol)"
                  class="cursor-pointer"
                  v-tooltip.top="rol.estado ? 'Desactivar' : 'Activar'"
                >
                  <ToggleSwitch
                    :modelValue="rol.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
                <span
                  :class="[
                    'text-xs font-black uppercase',
                    rol.estado ? 'text-green-600' : 'text-gray-400',
                  ]"
                >
                  {{ rol.estado ? "Activo" : "Inactivo" }}
                </span>
              </div>
              <Button
                @click="editRol(rol)"
                variant="text"
                size="small"
                class="!font-black !text-xs !p-0 !text-gray-900 dark:!text-white hover:!underline"
              >
                Editar
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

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
            >Nombre del Rol</label
          >
          <InputText
            v-model="rolForm.nombre"
            placeholder="Ej: EDITOR"
            :disabled="rolForm.nombre === 'ADMINISTRADOR'"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
          />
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
              class="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-[#333] hover:bg-gray-50 dark:hover:bg-[#222] cursor-pointer transition-colors"
              @click="
                rolForm.permisos.includes(permiso.id)
                  ? (rolForm.permisos = rolForm.permisos.filter(
                      (id) => id !== permiso.id,
                    ))
                  : rolForm.permisos.push(permiso.id)
              "
            >
              <input
                type="checkbox"
                :checked="rolForm.permisos.includes(permiso.id)"
                class="w-4 h-4 rounded text-gray-900 pointer-events-none"
              />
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

        <div
          class="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626]"
        >
          <div class="flex flex-col">
            <span class="text-sm font-black text-gray-900 dark:text-white"
              >Estado del Rol</span
            >
          </div>
          <input
            type="checkbox"
            v-model="rolForm.estado"
            class="w-6 h-6 rounded-lg cursor-pointer"
          />
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="rolDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            label="Guardar"
            @click="saveRol"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>

    <!-- Dialog for Toggle Status Confirmation -->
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
          {{ rolToToggle?.estado ? "desactivar" : "activar" }} el rol
          <span class="font-bold text-gray-900 dark:text-white">{{
            rolToToggle?.nombre
          }}</span
          >?
        </p>
        <p
          v-if="rolToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          Los usuarios con este rol podrían perder accesos.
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
</style>

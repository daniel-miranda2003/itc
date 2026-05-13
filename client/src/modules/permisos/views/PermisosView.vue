<script setup lang="ts">
import { ref, onMounted } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import ToggleSwitch from "primevue/toggleswitch";
import { useToast } from "primevue/usetoast";
import {
  Plus,
  Search,
  Key,
  MoreVertical,
  LayoutGrid,
  List,
} from "lucide-vue-next";
import { usePermisos } from "@/modules/permisos/composables/usePermisos";
import { permisoService } from "@/modules/permisos/services/permisoService";
import { FilterMatchMode } from "@primevue/core/api";
import type { Permiso, PermisoForm } from "@/modules/permisos/types";

const toast = useToast();
const { permisos, loading, fetchPermisos } = usePermisos();
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});
const rowsPerPage = ref(10);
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
const statusDialog = ref(false);
const permisoToToggle = ref<Permiso | null>(null);
const selectedPermisos = ref<Permiso[]>([]);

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
  permisoDialog.value = true;
};

const savePermiso = async () => {
  submitted.value = true;

  if (!permisoForm.value.nombre) {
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
          @click="openNew"
          label="Nuevo Permiso"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedPermisos.length > 0"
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
              placeholder="Buscar permiso..."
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
          <Column header="MÓDULO"
            ><template #body><Skeleton width="80px" /></template
          ></Column>
          <Column header="ESTADO"
            ><template #body><Skeleton width="60px" /></template
          ></Column>
        </DataTable>
      </div>

      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          :value="permisos"
          v-model:selection="selectedPermisos"
          :paginator="true"
          :rows="rowsPerPage"
          :globalFilterFields="['nombre', 'modulo']"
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
          <Column header="" headerStyle="width: 4rem; text-align: center">
            <template #body="slotProps">
              <Button
                @click="editPermiso(slotProps.data)"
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
            v-for="permiso in permisos"
            :key="permiso.id"
            class="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#333] p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
          >
            <div class="flex items-start gap-4">
              <div
                class="w-12 h-12 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-lg text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
              >
                <Key class="w-6 h-6 text-gray-400" />
              </div>
              <div class="flex-1 min-w-0">
                <h3
                  class="font-black text-gray-900 dark:text-white text-sm truncate"
                >
                  {{ permiso.nombre }}
                </h3>
                <p class="text-xs text-gray-400 mt-1 truncate">
                  {{ permiso.descripcion || "Sin descripción" }}
                </p>
              </div>
            </div>

            <div class="mt-4">
              <Tag
                :value="permiso.modulo || 'General'"
                severity="secondary"
                class="!text-[10px]"
              />
            </div>

            <div
              class="flex items-center justify-between mt-4 pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2">
                <div
                  @click.stop="confirmToggleStatus(permiso)"
                  class="cursor-pointer"
                  v-tooltip.top="permiso.estado ? 'Desactivar' : 'Activar'"
                >
                  <ToggleSwitch
                    :modelValue="permiso.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
                <span
                  :class="[
                    'text-xs font-black uppercase',
                    permiso.estado ? 'text-green-600' : 'text-gray-400',
                  ]"
                >
                  {{ permiso.estado ? "Activo" : "Inactivo" }}
                </span>
              </div>
              <Button
                @click="editPermiso(permiso)"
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
            >Nombre</label
          >
          <InputText
            v-model="permisoForm.nombre"
            placeholder="ej: crear_usuario"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
          />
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

        <div
          class="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626]"
        >
          <span class="text-sm font-black text-gray-900 dark:text-white"
            >Estado</span
          >
          <input
            type="checkbox"
            v-model="permisoForm.estado"
            class="w-6 h-6 rounded-lg cursor-pointer"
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
</style>

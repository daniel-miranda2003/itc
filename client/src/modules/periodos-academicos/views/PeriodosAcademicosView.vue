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
import DatePicker from "primevue/datepicker";
import { useToast } from "primevue/usetoast";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  CalendarDays,
  Calendar,
  Clock,
  Check,
} from "lucide-vue-next";
import { usePeriodosAcademicos } from "@/modules/periodos-academicos/composables/usePeriodosAcademicos";
import { periodoAcademicoService } from "@/modules/periodos-academicos/services/periodoAcademicoService";
import type { PeriodoAcademico } from "@/modules/periodos-academicos/types";

const toast = useToast();
const {
  items,
  totalRecords,
  loading,
  lazyParams,
  fetchItems,
  onPage,
  onFilter,
  onSort,
} = usePeriodosAcademicos();

const selectedItems = ref<PeriodoAcademico[]>([]);
const isTableView = ref(true);
const itemDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const itemForm = ref<{
  id?: string;
  nombre: string;
  fechaInicio: Date | null;
  fechaFin: Date | null;
  estado: boolean;
}>({
  nombre: "",
  fechaInicio: null,
  fechaFin: null,
  estado: true,
});
const serverErrors = ref<Record<string, string>>({});
const statusDialog = ref(false);
const itemToToggle = ref<PeriodoAcademico | null>(null);

onMounted(async () => {
  await fetchItems();
});

const openNew = () => {
  itemForm.value = {
    nombre: "",
    fechaInicio: null,
    fechaFin: null,
    estado: true,
  };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  itemDialog.value = true;
};

const editItem = (item: PeriodoAcademico) => {
  itemForm.value = {
    id: item.id,
    nombre: item.nombre,
    fechaInicio: new Date(item.fechaInicio),
    fechaFin: new Date(item.fechaFin),
    estado: item.estado,
  };
  editMode.value = true;
  serverErrors.value = {};
  itemDialog.value = true;
};

const saveItem = async () => {
  submitted.value = true;
  serverErrors.value = {};

  if (
    !itemForm.value.nombre ||
    !itemForm.value.fechaInicio ||
    !itemForm.value.fechaFin
  ) {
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
      await periodoAcademicoService.update(itemForm.value.id!, {
        nombre: itemForm.value.nombre,
        fechaInicio: itemForm.value.fechaInicio!.toISOString(),
        fechaFin: itemForm.value.fechaFin!.toISOString(),
        estado: itemForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Periodo académico actualizado",
        life: 3000,
      });
    } else {
      await periodoAcademicoService.create({
        nombre: itemForm.value.nombre,
        fechaInicio: itemForm.value.fechaInicio!.toISOString(),
        fechaFin: itemForm.value.fechaFin!.toISOString(),
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Periodo académico creado",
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

const setActualPeriod = async (item: PeriodoAcademico) => {
  try {
    await periodoAcademicoService.setActual(item.id);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Gestión establecida como actual",
      life: 3000,
    });
    fetchItems();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al establecer",
      life: 3000,
    });
  }
};

const confirmBulkDisable = async () => {
  if (!selectedItems.value.length) return;
  try {
    const ids = selectedItems.value.map((i) => i.id);
    await periodoAcademicoService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Periodos académicos deshabilitados",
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

const confirmToggleStatus = (item: PeriodoAcademico) => {
  itemToToggle.value = item;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!itemToToggle.value) return;
  try {
    const newState = !itemToToggle.value.estado;
    await periodoAcademicoService.update(itemToToggle.value.id, {
      estado: newState,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Periodo ${newState ? "activado" : "desactivado"} correctamente`,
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

const formatDate = (date: string) => new Date(date).toLocaleDateString();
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
          Periodos Académicos
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Gestión de ciclos y calendarios académicos.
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
          label="Nuevo Periodo"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedItems.length > 0"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedItems.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Periodos Seleccionados</span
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
              v-model="lazyParams.filters.global.value"
              @input="onFilter"
              placeholder="Buscar periodo..."
              class="w-full !pl-11 !py-3 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm focus:!ring-2 focus:!ring-gray-900/5 transition-all dark:!text-white"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-sm font-bold text-gray-500 dark:text-gray-400"
              >Mostrar:</span
            >
            <Select
              v-model="lazyParams.rows"
              :options="[5, 10, 20, 50]"
              @change="onFilter"
              class="!w-24 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm"
            />
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <DataTable :value="Array(5).fill({})" class="p-datatable-sm">
          <Column header="#">
            <template #body><Skeleton width="1.5rem" /></template>
          </Column>
          <Column header="NOMBRE">
            <template #body
              ><Skeleton width="150px" height="1.5rem"
            /></template>
          </Column>
          <Column header="FECHA INICIO">
            <template #body><Skeleton width="100px" /></template>
          </Column>
          <Column header="FECHA FIN">
            <template #body><Skeleton width="100px" /></template>
          </Column>
          <Column header="ESTADO">
            <template #body><Skeleton width="60px" /></template>
          </Column>
        </DataTable>
      </div>

      <div v-else>
        <div v-if="isTableView" class="animate-in fade-in duration-500">
          <DataTable
            v-model:selection="selectedItems"
            :value="items"
            lazy
            :paginator="true"
            :rows="lazyParams.rows"
            :totalRecords="totalRecords"
            :sortField="lazyParams.sortField"
            :sortOrder="lazyParams.sortOrder"
            @page="onPage"
            @sort="onSort($event as any)"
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
                <span class="text-xs text-gray-400 font-bold tracking-tighter">
                  {{
                    (
                      slotProps.index +
                      1 +
                      (lazyParams.page - 1) * lazyParams.rows
                    )
                      .toString()
                      .padStart(2, "0")
                  }}
                </span>
              </template>
            </Column>
            <Column field="nombre" header="NOMBRE" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-4 py-2">
                  <div
                    class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                  >
                    <CalendarDays class="w-5 h-5 text-gray-400" />
                  </div>
                  <span
                    class="font-black text-sm text-gray-900 dark:text-white"
                    >{{ slotProps.data.nombre }}</span
                  >
                </div>
              </template>
            </Column>
            <Column field="fechaInicio" header="FECHA INICIO" sortable>
              <template #body="slotProps">
                <div
                  class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
                >
                  <Calendar class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    formatDate(slotProps.data.fechaInicio)
                  }}</span>
                </div>
              </template>
            </Column>
            <Column field="fechaFin" header="FECHA FIN" sortable>
              <template #body="slotProps">
                <div
                  class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
                >
                  <Calendar class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    formatDate(slotProps.data.fechaFin)
                  }}</span>
                </div>
              </template>
            </Column>
            <Column field="esActual" header="GESTIÓN ACTUAL">
              <template #body="slotProps">
                <div class="flex items-center">
                  <Button
                    v-if="!slotProps.data.esActual"
                    @click="setActualPeriod(slotProps.data)"
                    icon="pi pi-check"
                    label="ESTABLECER"
                    class="!text-[10px] !font-black !py-1 !px-3 !rounded-lg !bg-gray-100 dark:!bg-[#222] !text-gray-400 !border-none hover:!bg-gray-900 hover:!text-white dark:hover:!bg-white dark:hover:!text-gray-900 transition-all"
                  />
                  <div
                    v-else
                    class="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-900/30"
                  >
                    <Check class="w-3.5 h-3.5" />
                    <span class="text-[10px] font-black uppercase">ACTUAL</span>
                  </div>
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
                      slotProps.data.estado
                        ? 'text-green-600'
                        : 'text-gray-400',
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
                <div
                  class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
                >
                  <Clock class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    formatDate(slotProps.data.creadoEn)
                  }}</span>
                </div>
              </template>
            </Column>
            <Column header="" headerStyle="width: 4rem; text-align: center">
              <template #body="slotProps">
                <Button
                  @click="editItem(slotProps.data)"
                  variant="text"
                  rounded
                  class="!text-gray-400 hover:!text-gray-900 dark:hover:!text-white transition-colors"
                  v-tooltip.top="'Editar'"
                >
                  <template #icon><MoreVertical class="w-5 h-5" /></template>
                </Button>
              </template>
            </Column>
          </DataTable>
        </div>

        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 animate-in zoom-in-95 duration-500"
        >
          <div
            v-for="item in items"
            :key="item.id"
            class="p-6 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div class="flex justify-between items-start mb-6">
              <div
                class="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-[#222] border border-gray-100 dark:border-[#333] flex items-center justify-center text-gray-400"
              >
                <CalendarDays class="w-6 h-6" />
              </div>
              <div class="flex flex-col gap-2 items-end">
                <Tag
                  v-if="item.esActual"
                  value="ACTUAL"
                  severity="success"
                  class="!text-[9px] !font-black"
                />
                <Tag
                  :value="item.estado ? 'ACTIVO' : 'INACTIVO'"
                  :severity="item.estado ? 'success' : 'secondary'"
                  class="!text-[9px] !font-black"
                />
              </div>
            </div>
            <div class="mb-4">
              <h3
                class="font-black text-gray-900 dark:text-white truncate tracking-tight text-lg leading-tight"
              >
                {{ item.nombre }}
              </h3>
              <p class="text-xs text-gray-400 font-medium mt-2">
                {{ formatDate(item.fechaInicio) }} —
                {{ formatDate(item.fechaFin) }}
              </p>
            </div>

            <div
              class="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2">
                <div
                  @click.stop="confirmToggleStatus(item)"
                  class="cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="item.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
                <span
                  :class="[
                    'text-xs font-black uppercase',
                    item.estado ? 'text-green-600' : 'text-gray-400',
                  ]"
                >
                  {{ item.estado ? "Activo" : "Inactivo" }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <Button
                  v-if="!item.esActual"
                  @click="setActualPeriod(item)"
                  label="ACTUAL"
                  variant="text"
                  class="!text-[10px] !font-black !text-gray-400 hover:!text-gray-900 dark:hover:!text-white !p-0"
                />
                <Button
                  @click="editItem(item)"
                  variant="text"
                  size="small"
                  class="!font-black !text-xs !p-0 !text-gray-900 dark:!text-white hover:!underline"
                  >Editar</Button
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Dialog
      v-model:visible="itemDialog"
      :header="editMode ? 'Editar Periodo' : 'Nuevo Periodo'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
      :dismissableMask="false"
    >
      <div class="flex flex-col gap-6 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Nombre</label
          >
          <InputText
            v-model="itemForm.nombre"
            placeholder="Ej: Semestre I-2026"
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
            >Fecha de Inicio</label
          >
          <DatePicker
            v-model="itemForm.fechaInicio"
            dateFormat="dd/mm/yy"
            :invalid="submitted && !itemForm.fechaInicio"
            placeholder="Seleccionar fecha"
            class="!rounded-2xl [&_input]:!py-3.5 [&_input]:!bg-gray-50 dark:[&_input]:!bg-[#1a1a1a] [&_input]:!border-none [&_input]:!text-sm dark:[&_input]:!text-white"
          />
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !itemForm.fechaInicio"
            >Campo Requerido</small
          >
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Fecha de Fin</label
          >
          <DatePicker
            v-model="itemForm.fechaFin"
            dateFormat="dd/mm/yy"
            :invalid="submitted && !itemForm.fechaFin"
            placeholder="Seleccionar fecha"
            class="!rounded-2xl [&_input]:!py-3.5 [&_input]:!bg-gray-50 dark:[&_input]:!bg-[#1a1a1a] [&_input]:!border-none [&_input]:!text-sm dark:[&_input]:!text-white"
          />
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !itemForm.fechaFin"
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
          {{ itemToToggle?.estado ? "desactivar" : "activar" }} el periodo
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

<script setup lang="ts">
import { estadoChips } from "@/shared/constants/table";
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useDocentes } from "@/modules/docentes/composables/useDocentes";
import type { Docente } from "@/modules/docentes/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import ToggleSwitch from "primevue/toggleswitch";
import { docenteService } from "@/modules/docentes/services/docenteService";
import Tag from "primevue/tag";
import Dialog from "primevue/dialog";
import DetalleDocenteDialog from "@/modules/docentes/components/DetalleDocenteDialog.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  Plus,
  LayoutGrid,
  List,
  Phone,
  Calendar,
  Eye,
  Edit2,
  Clock,
  Shield,
  UserCircle,
} from "lucide-vue-next";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import RowActions from "@/shared/components/table/RowActions.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
const router = useRouter();
const toast = useToast();
const estadoChipItems = estadoChips();
const { can } = usePermiso();
const {
  docentes,
  loading,
  lazyParams,
  isTableView,
  fetchDocentes,
  onFilter,
  onSort,
} = useDocentes();

const selectedDocentes = ref<Docente[]>([]);

const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedDocentes = computed(() =>
  docentes.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const summaryMetrics = computed(() => {
  const activosPag = docentes.value.filter((d) => d.estado).length;
  const inactivosPag = docentes.value.filter((d) => !d.estado).length;
  return [
    { label: "Total en catálogo", value: docentes.value?.length || 0 },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

const viewDialog = ref(false);
const docenteView = ref<Docente | null>(null);
const deleteDialog = ref(false);
const docenteToDelete = ref<Docente | null>(null);

onMounted(async () => {
  await fetchDocentes();
});

const goToRegister = () => {
  router.push("/docentes/registro");
};

const editDocente = (docente: Docente) => {
  router.push(`/docentes/editar/${docente.id}`);
};

const goToDetalle = (docente: Docente) => {
  router.push(`/docentes/detalle/${docente.id}`);
};

const viewDocente = (d: Docente) => {
  docenteView.value = d;
  viewDialog.value = true;
};

const executeDelete = async () => {
  if (!docenteToDelete.value) return;
  try {
    await docenteService.delete(docenteToDelete.value.id);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Docente eliminado",
      life: 3000,
    });
    deleteDialog.value = false;
    docenteToDelete.value = null;
    selectedDocentes.value = [];
    fetchDocentes();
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

const confirmBulkDisable = async () => {
  if (!selectedDocentes.value.length) return;
  try {
    const ids = selectedDocentes.value.map((d) => d.id);
    await docenteService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Docentes deshabilitados",
      life: 3000,
    });
    selectedDocentes.value = [];
    fetchDocentes();
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al deshabilitar",
      life: 3000,
    });
  }
};

const statusDialog = ref(false);
const docenteToToggle = ref<Docente | null>(null);

const confirmToggleStatus = (docente: Docente) => {
  docenteToToggle.value = docente;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!docenteToToggle.value) return;
  try {
    const newState = !docenteToToggle.value.estado;
    await docenteService.update(docenteToToggle.value.id, {
      ci: docenteToToggle.value.ci,
      nombre: docenteToToggle.value.nombre,
      apellido: docenteToToggle.value.apellido,
      correo: docenteToToggle.value.correo,
      telefono: docenteToToggle.value.telefono,
      genero: docenteToToggle.value.genero,
      fechaNacimiento: docenteToToggle.value.fechaNacimientoRaw
        ? new Date(docenteToToggle.value.fechaNacimientoRaw)
        : undefined,
      especialidad: docenteToToggle.value.especialidad,
      gradoAcademico: docenteToToggle.value.gradoAcademico,
      estado: newState,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Docente ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    docenteToToggle.value = null;
    fetchDocentes();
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
      <div class="flex items-center gap-3">
        <div>
          <h1
            class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
          >
            Gestión de Docentes
          </h1>
          <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
            Administración centralizada de docentes y personal académico.
          </p>
        </div>
        <PermisoBadge
          v-if="!can('docentes:crear') && !can('docentes:editar')"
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
          v-if="can('docentes:crear')"
          @click="goToRegister"
          label="Nuevo Docente"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedDocentes.length > 0 && can('docentes:editar')"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedDocentes.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Docentes Seleccionados</span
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
            placeholder="Buscar por nombre, apellido o correo…"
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
          <Column header="Docente"
            ><template #body><Skeleton width="180px" /></template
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
          v-if="docentes.length === 0"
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
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
            Sin datos
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            No se encontraron docentes registrados. Puedes agregar uno nuevo
            haciendo clic en el botón de arriba.
          </p>
        </div>
        <div
          v-else-if="isTableView"
          class="table-datatable-wrapper animate-in fade-in duration-500"
        >
          <DataTable
            v-model:selection="selectedDocentes"
            :value="docentes"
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
              v-if="can('docentes:editar')"
              selectionMode="multiple"
              headerStyle="width: 3rem"
            />
            <Column header="#" headerStyle="width: 3.5rem">
              <template #body="slotProps">
                <span class="table-entity-sub font-medium">{{
                  (slotProps.index + 1).toString().padStart(2, "0")
                }}</span>
              </template>
            </Column>
            <Column field="nombre" header="Docente" sortable>
              <template #body="slotProps">
                <EntityCell
                  :initial="slotProps.data.nombre"
                  :title="`${slotProps.data.nombre} ${slotProps.data.apellido}`"
                  :subtitles="[
                    slotProps.data.correo,
                    `${slotProps.data.especialidad || 'Sin especialidad'} · ${slotProps.data.gradoAcademico || 'Grado N/A'}`,
                    slotProps.data.telefono
                      ? `Tel. ${slotProps.data.telefono}`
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
                  :readonly="!can('docentes:editar')"
                  @click="
                    can('docentes:editar') &&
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
                <RowActions
                  :showDetail="true"
                  :showEdit="can('docentes:editar')"
                  @detail="goToDetalle(slotProps.data)"
                  @view="viewDocente(slotProps.data)"
                  @edit="editDocente(slotProps.data)"
                />
              </template>
            </Column>
          </DataTable>
        </div>
        <div v-else class="animate-in zoom-in-95 duration-500">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            <div
              v-for="docente in paginatedDocentes"
              :key="docente.id"
              class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative overflow-hidden"
              :class="[
                'border-l-[3px]',
                docente.estado
                  ? 'border-l-primary-500'
                  : 'border-l-gray-300 dark:border-l-gray-600',
              ]"
            >
              <div class="flex justify-between items-start mb-4">
                <div
                  :class="[
                    'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                    docente.estado
                      ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                      : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                  ]"
                >
                  {{ (docente.nombre?.charAt(0) ?? "").toUpperCase() }}
                </div>
                <Tag
                  :value="docente.estado ? '● Activo' : 'Inactivo'"
                  :severity="docente.estado ? 'secondary' : 'secondary'"
                  class="!text-[9px] !font-black shrink-0"
                  :class="
                    docente.estado
                      ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                      : ''
                  "
                />
              </div>
              <h3
                class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
              >
                {{ docente.nombre }} {{ docente.apellido }}
              </h3>
              <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-1">
                {{ docente.correo }}
              </p>
              <p
                class="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4"
              >
                {{ docente.especialidad || "SIN ESPECIALIDAD" }}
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
                    {{ docente.creadoEn }}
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
                    {{ docente.actualizadoEn }}
                  </span>
                </div>
                <div
                  v-if="docente.actualizadoPorUser"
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
                    {{ docente.actualizadoPorUser?.nombreUsuario || "—" }}
                  </span>
                </div>
                <div
                  v-if="docente.telefono"
                  class="flex items-center justify-between"
                >
                  <div
                    class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                  >
                    <Phone class="w-3 h-3" /> Teléfono
                  </div>
                  <span
                    class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                    >{{ docente.telefono }}</span
                  >
                </div>
              </div>

              <div
                class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
              >
                <button
                  @click.stop="
                    can('docentes:editar') && confirmToggleStatus(docente)
                  "
                  class="flex items-center gap-1.5 cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="docente.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                  <span
                    :class="[
                      'text-xs font-black uppercase transition-colors',
                      docente.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                    ]"
                    >{{ docente.estado ? "Activo" : "Inactivo" }}</span
                  >
                </button>
                <div class="flex items-center gap-1.5">
                  <PermisoBadge
                    v-if="!can('docentes:ver') && can('docentes:listar')" />
                  <button
                    v-if="can('docentes:ver')"
                    @click.stop="goToDetalle(docente)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary-500/10 text-primary-600 dark:text-primary-400 text-xs font-black hover:bg-primary-500/20 transition-colors border border-primary-200 dark:border-primary-800/30"
                  >
                    <UserCircle class="w-3.5 h-3.5 shrink-0" />
                    <span>Panel</span>
                  </button>
                  <button
                    v-if="can('docentes:ver')"
                    @click.stop="viewDocente(docente)"
                    class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  >
                    <Eye class="w-3.5 h-3.5 shrink-0" />
                    <span>Ver</span>
                  </button>
                  <PermisoBadge
                    v-if="!can('docentes:editar') && can('docentes:listar')" />
                  <button
                    v-if="can('docentes:editar')"
                    @click="editDocente(docente)"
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
            :total="docentes.length"
            :page="cardPage"
            :rows-per-page="rowsPerPage"
            @update:page="cardPage = $event"
          />
        </div>
      </div>
    </div>
    <DetalleDocenteDialog
      :visible="viewDialog"
      :docente="docenteView"
      @update:visible="viewDialog = $event"
      @edit="
        viewDialog = false;
        editDocente(docenteView!);
      "
    />
    <Dialog
      v-model:visible="deleteDialog"
      header="Eliminar docente"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Eliminar definitivamente a
          <span class="font-bold text-gray-900 dark:text-white">{{
            docenteToDelete?.nombre
          }}</span>
          {{ docenteToDelete?.apellido }}? Esta acción no se puede deshacer.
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
          {{ docenteToToggle?.estado ? "desactivar" : "activar" }} a
          <span class="font-bold text-gray-900 dark:text-white"
            >{{ docenteToToggle?.nombre }} {{ docenteToToggle?.apellido }}</span
          >?
        </p>
        <p
          v-if="docenteToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          El docente ya no podrá acceder al sistema.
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
            :label="docenteToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              docenteToToggle?.estado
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
</style>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  Plus,
  HardDrive,
  Download,
  Trash2,
  LayoutGrid,
  List,
  Calendar,
  Clock,
  Loader2,
} from "lucide-vue-next";
import { useBackups } from "@/modules/backups/composables/useBackups.ts";
import { backupService } from "@/modules/backups/services/backupService";
import CreateBackupDialog from "@/modules/backups/components/CreateBackupDialog.vue";
import BackupDetailDialog from "@/modules/backups/components/BackupDetailDialog.vue";
import type { Backup } from "@/modules/backups/types";
import { usePermiso } from "@/shared/composables/usePermiso";

const toast = useToast();
const {
  sortedBackups,
  loading,
  totalRecords,
  totalFull,
  totalIncremental,
  searchQuery,
  tipoFilter,
  isCreateDisabled,
  fetchBackups,
  createBackup,
  deleteBackup,
  retryBackup,
  cleanupOld,
} = useBackups();
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
const { can } = usePermiso();

const createDialog = ref<InstanceType<typeof CreateBackupDialog> | null>(null);
const detailDialog = ref<InstanceType<typeof BackupDetailDialog> | null>(null);
const isTableView = ref(true);
const deleteDialog = ref(false);
const backupToDelete = ref<Backup | null>(null);

const cardPage = ref(0);
const rowsPerPage = ref(10);

const paginatedBackups = computed(() =>
  sortedBackups.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const tipoChipItems = computed(() => [
  { value: undefined as string | undefined, label: "Todos" },
  { value: "FULL", label: "Completos" },
  { value: "INCREMENTAL", label: "Incrementales" },
]);

const statusSeverity = (estado: string) => {
  switch (estado) {
    case "COMPLETED":
      return "success";
    case "FAILED":
      return "danger";
    case "IN_PROGRESS":
      return "warn";
    default:
      return "info";
  }
};

const statusLabel = (estado: string) => {
  switch (estado) {
    case "COMPLETED":
      return "Completado";
    case "FAILED":
      return "Fallido";
    case "IN_PROGRESS":
      return "En Progreso";
    default:
      return estado;
  }
};

const handleCreate = async (tipo: "FULL" | "INCREMENTAL") => {
  await createBackup(tipo);
};

const confirmDelete = (backup: Backup) => {
  backupToDelete.value = backup;
  deleteDialog.value = true;
};

const executeDelete = async () => {
  if (!backupToDelete.value) return;
  await deleteBackup(backupToDelete.value.id);
  deleteDialog.value = false;
  backupToDelete.value = null;
};

const downloadBackup = async (backup: Backup) => {
  if (backup.estado !== "COMPLETED") {
    toast.add({
      severity: "warn",
      summary: "Aviso",
      detail: "El respaldo no está completado",
      life: 3000,
    });
    return;
  }
  try {
    await backupService.download(backup.id, backup.nombre);
    toast.add({
      severity: "success",
      summary: "Descarga",
      detail: "Descarga iniciada",
      life: 2000,
    });
  } catch {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Error al descargar el respaldo",
      life: 3000,
    });
  }
};

const summaryMetrics = computed(
  () =>
    [
      { label: "Total en catálogo", value: totalRecords.value },
      { label: "Completos", value: totalFull.value },
      { label: "Incrementales", value: totalIncremental.value },
    ] as const,
);

onMounted(() => {
  fetchBackups();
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
            Respaldos
          </h1>
          <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
            Administración de respaldos de base de datos.
          </p>
        </div>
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
          v-if="can('backups:eliminar')"
          label="Limpiar Antiguos"
          variant="text"
          severity="secondary"
          size="small"
          icon="pi pi-trash"
          @click="cleanupOld"
          class="!text-xs !font-bold !rounded-xl"
        />
        <Button
          v-if="can('backups:crear')"
          @click="createDialog?.open()"
          label="Nuevo Respaldo"
          :disabled="isCreateDisabled"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div class="table-list-card">
      <SummaryBar :metrics="summaryMetrics" />
      <div class="table-list-toolbar">
        <div class="table-toolbar-row">
          <SearchField v-model="searchQuery" placeholder="Buscar respaldo…" />
          <RowsPerPage
            v-model="rowsPerPage"
            label="Filas"
            @update:model-value="cardPage = 0"
          />
        </div>
        <div class="table-toolbar-row">
          <FilterChips v-model="tipoFilter" :chips="tipoChipItems" />
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <DataTable :value="Array(rowsPerPage).fill({})" class="p-datatable-sm">
          <Column selectionMode="multiple" headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 3.5rem"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="Nombre"
            ><template #body><Skeleton width="180px" /></template
          ></Column>
          <Column header="Tipo"
            ><template #body><Skeleton width="60px" /></template
          ></Column>
          <Column header="Tamaño"
            ><template #body><Skeleton width="72px" /></template
          ></Column>
          <Column header="Estado"
            ><template #body><Skeleton width="72px" /></template
          ></Column>
          <Column header="Fecha" class="hidden lg:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="" headerStyle="width: 7.5rem"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
        </DataTable>
      </div>

      <div
        v-else-if="sortedBackups.length === 0"
        class="flex flex-col items-center justify-center py-16 px-4 text-center"
      >
        <div
          class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
        >
          <HardDrive class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
          Sin respaldos
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          No se encontraron respaldos registrados.
        </p>
      </div>

      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          :value="sortedBackups"
          :paginator="true"
          :rows="rowsPerPage"
          class="table-datatable"
          dataKey="id"
          responsiveLayout="scroll"
        >
          <Column header="#" headerStyle="width: 4rem">
            <template #body="slotProps">
              <span class="text-xs text-gray-400 font-bold tracking-tighter">{{
                (slotProps.index + 1).toString().padStart(2, "0")
              }}</span>
            </template>
          </Column>
          <Column field="nombre" header="NOMBRE" sortable>
            <template #body="slotProps">
              <EntityCell
                :title="slotProps.data.nombre"
                :subtitles="[
                  slotProps.data.tipo === 'FULL' ? 'Completo' : 'Incremental',
                ]"
                :row-index="slotProps.index"
              />
            </template>
          </Column>
          <Column field="tipo" header="TIPO" sortable>
            <template #body="slotProps">
              <Tag
                :value="
                  slotProps.data.tipo === 'FULL' ? 'Completo' : 'Incremental'
                "
                :severity="slotProps.data.tipo === 'FULL' ? 'info' : 'warn'"
                class="!text-[10px] !font-black !uppercase !tracking-wider"
              />
            </template>
          </Column>
          <Column field="tamanoFormateado" header="TAMAÑO" sortable>
            <template #body="slotProps">
              <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                slotProps.data.tamanoFormateado
              }}</span>
            </template>
          </Column>
          <Column field="estado" header="ESTADO" sortable>
            <template #body="slotProps">
              <div
                v-if="slotProps.data.estado === 'IN_PROGRESS'"
                class="flex items-center gap-2"
              >
                <Loader2 class="w-3.5 h-3.5 text-amber-500 animate-spin" />
                <span
                  class="text-[10px] font-black text-amber-500 uppercase tracking-wider"
                  >En Progreso</span
                >
              </div>
              <Tag
                v-else
                :value="statusLabel(slotProps.data.estado)"
                :severity="statusSeverity(slotProps.data.estado)"
                class="!text-[10px] !font-black !uppercase !tracking-wider"
              />
            </template>
          </Column>
          <Column
            field="creadoEn"
            header="FECHA"
            sortable
            class="hidden lg:table-cell"
          >
            <template #body="slotProps">
              <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                slotProps.data.creadoEn
              }}</span>
            </template>
          </Column>
          <Column header="" headerStyle="width: 12rem; text-align: right">
            <template #body="slotProps">
              <div class="flex gap-1 justify-end">
                <Button
                  v-if="can('backups:listar')"
                  icon="pi pi-eye"
                  variant="text"
                  severity="secondary"
                  class="!w-8 !h-8 !rounded-lg"
                  @click="detailDialog?.open(slotProps.data)"
                />
                <Button
                  v-if="
                    can('backups:crear') && slotProps.data.estado === 'FAILED'
                  "
                  icon="pi pi-refresh"
                  variant="text"
                  severity="warn"
                  class="!w-8 !h-8 !rounded-lg"
                  @click="retryBackup(slotProps.data.id)"
                />
                <Button
                  v-if="
                    can('backups:descargar') &&
                    slotProps.data.estado === 'COMPLETED'
                  "
                  icon="pi pi-download"
                  variant="text"
                  severity="secondary"
                  class="!w-8 !h-8 !rounded-lg"
                  @click="downloadBackup(slotProps.data)"
                />
                <Button
                  v-if="can('backups:eliminar')"
                  icon="pi pi-trash"
                  variant="text"
                  severity="danger"
                  class="!w-8 !h-8 !rounded-lg"
                  @click="confirmDelete(slotProps.data)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </div>

      <div v-else class="animate-in zoom-in-95 duration-500">
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
          <div
            v-for="backup in paginatedBackups"
            :key="backup.id"
            class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative"
          >
            <div class="flex justify-between items-start mb-4">
              <div
                class="w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0 bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400"
              >
                {{ backup.tipo === "FULL" ? "F" : "I" }}
              </div>
              <div
                v-if="backup.estado === 'IN_PROGRESS'"
                class="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-900/10 shrink-0"
              >
                <Loader2 class="w-3 h-3 text-amber-500 animate-spin" />
                <span class="text-[9px] font-black text-amber-500 uppercase"
                  >En Progreso</span
                >
              </div>
              <Tag
                v-else
                :value="statusLabel(backup.estado)"
                :severity="statusSeverity(backup.estado)"
                class="!text-[9px] !font-black shrink-0"
              />
            </div>
            <h3
              class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5 break-all"
            >
              {{ backup.nombre }}
            </h3>
            <p class="text-xs text-gray-400 font-medium mb-1">
              {{ backup.tamanoFormateado }} — {{ backup.tablas }} tablas
            </p>
            <p
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4"
            >
              {{ backup.tipo === "FULL" ? "COMPLETO" : "INCREMENTAL" }}
            </p>

            <div
              class="flex flex-col gap-2 mb-4 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
            >
              <div class="flex items-center gap-2 min-w-0">
                <div
                  class="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-wider shrink-0"
                >
                  <Calendar class="w-3 h-3" /> Creado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate min-w-0"
                  >{{ backup.creadoEn }}</span
                >
              </div>
              <div class="flex items-center gap-2 min-w-0">
                <div
                  class="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-wider shrink-0"
                >
                  <Clock class="w-3 h-3" /> Actualizado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate min-w-0"
                  >{{ backup.actualizadoEn }}</span
                >
              </div>
              <div class="flex items-center gap-2 min-w-0">
                <div
                  class="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-wider shrink-0"
                >
                  <HardDrive class="w-3 h-3" /> Tamaño
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate min-w-0"
                  >{{ backup.tamanoFormateado }}</span
                >
              </div>
              <div class="flex items-center gap-2 min-w-0">
                <div
                  class="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-wider shrink-0"
                >
                  <svg
                    class="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  Creado por
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate min-w-0"
                  >{{ backup.creadoPorUser?.nombreUsuario || "Sistema" }}</span
                >
              </div>
            </div>

            <div
              class="mt-auto pt-3 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-1.5">
                <button
                  v-if="can('backups:listar')"
                  @click.stop="detailDialog?.open(backup)"
                  class="!w-8 !h-8 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  title="Ver detalle"
                >
                  <svg
                    class="w-3.5 h-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <button
                  v-if="can('backups:crear') && backup.estado === 'FAILED'"
                  @click.stop="retryBackup(backup.id)"
                  class="!w-8 !h-8 flex items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/20 transition-colors border border-amber-200 dark:border-amber-800/20"
                  title="Reintentar"
                >
                  <svg
                    class="w-3.5 h-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>
                <button
                  v-if="
                    can('backups:descargar') && backup.estado === 'COMPLETED'
                  "
                  @click.stop="downloadBackup(backup)"
                  class="!w-8 !h-8 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  title="Descargar"
                >
                  <Download class="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  v-if="can('backups:eliminar')"
                  @click.stop="confirmDelete(backup)"
                  class="!w-8 !h-8 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500 dark:hover:text-red-400 transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                  title="Eliminar"
                >
                  <Trash2 class="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
        <PaginationBar
          :total="sortedBackups.length"
          :page="cardPage"
          :rows-per-page="rowsPerPage"
          @update:page="cardPage = $event"
        />
      </div>
    </div>

    <CreateBackupDialog ref="createDialog" @create="handleCreate" />
    <BackupDetailDialog ref="detailDialog" @retry="retryBackup" />

    <Dialog
      v-model:visible="deleteDialog"
      header="Eliminar Respaldo"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estás seguro de que deseas eliminar el respaldo
          <span class="font-bold text-gray-900 dark:text-white">{{
            backupToDelete?.nombre
          }}</span
          >?
        </p>
        <p
          class="text-[10px] text-red-500 font-black uppercase mt-2 tracking-wider"
        >
          Esta acción no se puede deshacer.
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
            @click="executeDelete"
            class="!bg-red-500 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg hover:!scale-105 transition-all"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

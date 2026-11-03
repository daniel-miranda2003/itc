<script setup lang="ts">
import { onMounted, computed, ref } from "vue";
import DataTable from "primevue/datatable";
import type { DataTableSortEvent } from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tag from "primevue/tag";
import { LayoutGrid, List } from "lucide-vue-next";
import { useAuditoria } from "@/features/auditoria/composables/useAuditoria";
import { tiempoRelativo } from "@/shared/utils/fecha";
import { describeAccion } from "@/shared/utils/describeAccion";
import type { EventoAuditoria } from "@/features/auditoria/types/auditoria.types";
import DetalleEvento from "@/features/auditoria/components/DetalleEvento.vue";
import TarjetaEvento from "@/features/auditoria/components/TarjetaEvento.vue";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";

const {
  eventos,
  total,
  totalPages,
  page,
  filtros,
  eventoSeleccionado,
  dialogoDetalle,
  cargando,
  error,
  conectado,
  cargar,
  buscar,
  cambiarPagina,
  cambiarLimite,
  limpiarFiltros,
  verDetalle,
  iniciarSSE,
} = useAuditoria();

const isTableView = ref(true);
const rowsPerPage = ref(10);
const searchQuery = ref<string | null>(null);
const metodoFilter = ref<string | undefined>(undefined);
const sortField = ref<string | undefined>(undefined);
const sortOrder = ref<-1 | 1>(-1);

const metodoChipItems = [
  { value: undefined, label: "Todos" },
  { value: "GET", label: "GET" },
  { value: "POST", label: "POST" },
  { value: "PUT", label: "PUT" },
  { value: "DELETE", label: "DELETE" },
];

const currentPage = computed(() => page.value - 1);

const eventosOrdenados = computed(() => {
  const campo = sortField.value;
  if (!campo) return eventos.value;
  const orden = sortOrder.value === 1 ? 1 : -1;
  const valor = (e: (typeof eventos.value)[number]) => {
    if (campo === "accion") return textoAccion(e);
    if (campo === "usuario") return e.usuario?.nombreUsuario || "";
    return String((e as unknown as Record<string, unknown>)[campo] ?? "");
  };
  return [...eventos.value].sort((a, b) => valor(a).localeCompare(valor(b), "es") * orden);
});

const summaryMetrics = computed(() => {
  const list = eventos.value;
  const escrituras = list.filter((e) =>
    ["POST", "PUT", "PATCH", "DELETE"].includes(
      (e.metodo || "").toUpperCase(),
    ),
  ).length;

  return [
    { label: "Total de eventos", value: total.value },
    { label: "En esta página", value: list.length },
    { label: "Escrituras", value: escrituras },
  ] as const;
});

const hayFiltros = computed(() =>
  Boolean(searchQuery.value || metodoFilter.value),
);

function textoAccion(evento: EventoAuditoria): string {
  return describeAccion(evento.accion, evento.metodo);
}

function onPageChange(newPage: number) {
  cambiarPagina(newPage + 1);
}

function onTablaPage(event: { page: number }) {
  cambiarPagina(event.page + 1);
}

function onRowsPerPageChange(nuevasFilas: number) {
  rowsPerPage.value = nuevasFilas;
  cambiarLimite(nuevasFilas);
}

function onSort(event: DataTableSortEvent) {
  sortField.value =
    typeof event.sortField === "string" ? event.sortField : undefined;
  sortOrder.value =
    event.sortOrder === 1 || event.sortOrder === -1 ? event.sortOrder : -1;
}

function onSearchInput() {
  filtros.value = { ...filtros.value, accion: searchQuery.value || undefined };
  buscar();
}

function onMetodoChange() {
  filtros.value = { ...filtros.value, metodo: metodoFilter.value };
  buscar();
}

function onLimpiar() {
  searchQuery.value = null;
  metodoFilter.value = undefined;
  limpiarFiltros();
}

function severidadTag(metodo: string) {
  const m = (metodo || "").toUpperCase();
  if (m === "POST") return "success" as const;
  if (m === "PUT") return "info" as const;
  if (m === "DELETE") return "danger" as const;
  return "secondary" as const;
}

onMounted(() => {
  cargar();
  iniciarSSE();
});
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
          Auditoría
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Registro de eventos del sistema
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
        <span class="flex items-center gap-1.5 text-xs">
          <span
            class="w-2 h-2 rounded-full"
            :class="conectado ? 'bg-green-500' : 'bg-red-500'"
          />
          {{ conectado ? "Tiempo real" : "Desconectado" }}
        </span>
      </div>
    </header>

    <div v-if="error" class="flex flex-col items-center gap-3 py-8">
      <p class="text-sm text-red-500">{{ error }}</p>
      <Button
        label="Reintentar"
        icon="pi pi-refresh"
        severity="danger"
        @click="cargar()"
      />
    </div>

    <template v-else>
      <div class="table-list-card">
        <SummaryBar :metrics="summaryMetrics" />

        <div class="table-list-toolbar">
          <div class="table-toolbar-row">
            <SearchField
              v-model="searchQuery"
              placeholder="Buscar por acción…"
              @input="onSearchInput"
            />
            <RowsPerPage
              v-model="rowsPerPage"
              label="Filas"
              @update:model-value="cambiarLimite(rowsPerPage)"
            />
          </div>
          <div class="table-toolbar-row">
            <FilterChips
              v-model="metodoFilter"
              :chips="metodoChipItems"
              @update:model-value="onMetodoChange"
            />
            <Button
              v-if="hayFiltros"
              label="Limpiar"
              icon="pi pi-filter-slash"
              severity="secondary"
              variant="text"
              size="small"
              class="!ml-auto !text-[11px] !font-bold"
              @click="onLimpiar"
            />
          </div>
        </div>

        <div v-if="cargando" class="p-6 table-datatable-wrapper">
          <DataTable
            :value="Array(rowsPerPage).fill({})"
            class="table-datatable"
          >
            <Column header="#" headerStyle="width: 3.5rem"
              ><template #body><Skeleton width="1.5rem" /></template
            ></Column>
            <Column header="Método"
              ><template #body><Skeleton width="64px" /></template
            ></Column>
            <Column header="Acción"
              ><template #body><Skeleton width="140px" /></template
            ></Column>
            <Column header="Ruta" class="hidden lg:table-cell"
              ><template #body><Skeleton width="180px" /></template
            ></Column>
            <Column header="Usuario"
              ><template #body><Skeleton width="180px" /></template
            ></Column>
            <Column header="IP" class="hidden lg:table-cell"
              ><template #body><Skeleton width="100px" /></template
            ></Column>
            <Column header="Fecha" class="hidden xl:table-cell"
              ><template #body><Skeleton width="80px" /></template
            ></Column>
            <Column header="" headerStyle="width: 4rem"
              ><template #body><Skeleton width="36px" /></template
            ></Column>
          </DataTable>
        </div>

        <div v-else>
          <div
            v-if="eventos.length === 0"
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
              No se encontraron eventos de auditoría.
            </p>
          </div>

          <div
            v-else-if="isTableView"
            class="table-datatable-wrapper animate-in fade-in duration-500"
          >
            <DataTable
              :value="eventosOrdenados"
              :sort-field="sortField"
              :sort-order="sortOrder"
              @sort="onSort"
              paginator
              lazy
              :rows="rowsPerPage"
              :total-records="total"
              :first="currentPage * rowsPerPage"
              page-report-template="{totalPages}"
              class="table-datatable"
              data-key="id"
              responsive-layout="scroll"
              @page="onTablaPage"
            >
              <Column header="#" headerStyle="width: 3.5rem">
                <template #body="slotProps">
                  <span class="table-entity-sub font-medium">{{
                    (slotProps.index + 1).toString().padStart(2, "0")
                  }}</span>
                </template>
              </Column>
              <Column
                field="metodo"
                header="Método"
                sortable
                headerStyle="width: 6rem"
              >
                <template #body="slotProps">
                  <Tag
                    :value="slotProps.data.metodo"
                    :severity="severidadTag(slotProps.data.metodo)"
                    class="!text-[10px] !font-bold"
                  />
                </template>
              </Column>
              <Column field="accion" header="Acción" sortable>
                <template #body="slotProps">
                  <span
                    class="text-xs font-medium text-gray-800 dark:text-gray-200"
                    :title="slotProps.data.accion || ''"
                  >
                    {{ textoAccion(slotProps.data) }}
                  </span>
                </template>
              </Column>
              <Column
                field="ruta"
                header="Ruta"
                sortable
                class="hidden lg:table-cell"
              >
                <template #body="slotProps">
                  <span
                    class="text-[11px] font-mono text-gray-600 dark:text-gray-300 truncate block max-w-[220px]"
                    :title="slotProps.data.ruta"
                  >
                    {{ slotProps.data.ruta }}
                  </span>
                </template>
              </Column>
              <Column field="usuario.nombreUsuario" header="Usuario" sortable>
                <template #body="slotProps">
                  <EntityCell
                    :initial="slotProps.data.usuario?.nombreUsuario || 'Sistema'"
                    :title="slotProps.data.usuario?.nombreUsuario || 'Sistema'"
                    :subtitles="[slotProps.data.usuario?.correo || '']"
                    :row-index="slotProps.index"
                  />
                </template>
              </Column>
              <Column
                field="ip"
                header="IP"
                sortable
                class="hidden lg:table-cell"
              >
                <template #body="slotProps">
                  <span
                    class="text-xs font-mono text-gray-600 dark:text-gray-300"
                  >
                    {{ slotProps.data.ip || "—" }}
                  </span>
                </template>
              </Column>
              <Column
                field="creadoEn"
                header="Fecha"
                sortable
                class="hidden xl:table-cell"
              >
                <template #body="slotProps">
                  <span class="text-[11px] font-bold text-gray-500 uppercase">
                    {{ tiempoRelativo(slotProps.data.creadoEn) }}
                  </span>
                </template>
              </Column>
              <Column header="" headerStyle="width: 4rem; text-align: right">
                <template #body="slotProps">
                  <Button
                    icon="pi pi-eye"
                    severity="secondary"
                    variant="text"
                    size="small"
                    @click="verDetalle(slotProps.data.id)"
                  />
                </template>
              </Column>
            </DataTable>

            <PaginationBar
              v-if="totalPages > 1"
              :total="total"
              :page="currentPage"
              :rows-per-page="rowsPerPage"
              @update:page="onPageChange"
              @update:rows-per-page="onRowsPerPageChange"
            />
          </div>

          <div v-else class="animate-in zoom-in-95 duration-500">
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 p-6">
              <TarjetaEvento
                v-for="evento in eventos"
                :key="evento.id"
                :evento="evento"
                @ver-detalle="verDetalle"
              />
            </div>
            <PaginationBar
              v-if="totalPages > 1"
              :total="total"
              :page="currentPage"
              :rows-per-page="rowsPerPage"
              @update:page="onPageChange"
              @update:rows-per-page="onRowsPerPageChange"
            />
          </div>
        </div>
      </div>
    </template>
    <DetalleEvento
      v-model:visible="dialogoDetalle"
      :evento="eventoSeleccionado"
    />
  </div>
</template>

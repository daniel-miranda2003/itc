<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tag from "primevue/tag";
import { LayoutGrid, List } from "lucide-vue-next";
import { useSesiones } from "@/features/sesiones/composables/useSesiones";
import type { Sesion } from "@/features/sesiones/types/sesion.types";
import type { DataTableSortEvent } from "primevue/datatable";
import { duracionFormateada } from "@/shared/utils/fecha";
import { formatDateTime } from "@/shared/utils/date";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import DetalleSesion from "@/features/sesiones/components/DetalleSesion.vue";
import ConfirmarFinalizarSesion from "@/features/sesiones/components/ConfirmarFinalizarSesion.vue";
import TarjetaSesion from "@/features/sesiones/components/TarjetaSesion.vue";

const {
  sesiones,
  total,
  totalPages,
  page,
  limit,
  filtros,
  sesionSeleccionada,
  dialogoDetalle,
  dialogoFinalizar,
  soloActivas,
  cargando,
  error,
  conectado,
  sesionesActivas,
  cargar,
  cargarActivas,
  buscar,
  cambiarPagina,
  verDetalle,
  confirmarFinalizar,
  finalizarSesion,
  cancelarFinalizar,
  iniciarSSE,
} = useSesiones();

const isTableView = ref(true);
const rowsPerPage = ref(10);
const cardPage = ref(0);
const searchQuery = ref<string | null>(null);
const sortField = ref<string | undefined>(undefined);
const sortOrder = ref<-1 | 1>(-1);

const sesionChipItems = [
  { value: undefined, label: "Todas" },
  { value: "activas", label: "Activas" },
];

const estadoFilter = ref<string | undefined>(undefined);

watch(estadoFilter, (val) => {
  soloActivas.value = val === "activas";
});

const cardData = computed(() =>
  soloActivas.value ? sesionesActivas.value : sesiones.value,
);

const paginatedCardData = computed(() =>
  cardData.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const summaryMetrics = computed(() => {
  const list = cardData.value;
  const activas = list.filter((s) => !s.finalizadaEn).length;
  const finalizadas = list.filter((s) => s.finalizadaEn).length;
  return [
    { label: "Total en catálogo", value: list.length || 0 },
    { label: "Activas", value: activas },
    { label: "Finalizadas", value: finalizadas },
  ] as const;
});

const currentPage = computed(() => page.value - 1);

function onPageChange(newPage: number) {
  cambiarPagina(newPage + 1);
}

function onSearchInput() {
  filtros.value = { ip: searchQuery.value || undefined };
  buscar();
}

function isActive(s: Sesion) {
  return !s.finalizadaEn;
}

function onSort(event: DataTableSortEvent) {
  sortField.value = typeof event.sortField === "string" ? event.sortField : undefined;
  sortOrder.value = event.sortOrder === 1 || event.sortOrder === -1 ? event.sortOrder : -1;
}

onMounted(() => {
  cargar();
  cargarActivas();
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
          Sesiones
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          {{ sesionesActivas.length }} sesiones activas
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
              placeholder="Buscar por IP…"
              @input="onSearchInput"
            />
            <RowsPerPage
              v-model="rowsPerPage"
              label="Filas"
              @update:model-value="cardPage = 0"
            />
          </div>
          <div class="table-toolbar-row">
            <FilterChips v-model="estadoFilter" :chips="sesionChipItems" />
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
            <Column header="Usuario"
              ><template #body><Skeleton width="180px" /></template
            ></Column>
            <Column header="IP"
              ><template #body><Skeleton width="120px" /></template
            ></Column>
            <Column header="Estado"
              ><template #body><Skeleton width="72px" /></template
            ></Column>
            <Column header="Iniciada" class="hidden lg:table-cell"
              ><template #body><Skeleton width="100px" /></template
            ></Column>
            <Column header="Duración" class="hidden xl:table-cell"
              ><template #body><Skeleton width="80px" /></template
            ></Column>
            <Column header="" headerStyle="width: 7.5rem"
              ><template #body><Skeleton width="80px" /></template
            ></Column>
          </DataTable>
        </div>

        <div v-else>
          <div
            v-if="cardData.length === 0"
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
              No se encontraron sesiones registradas.
            </p>
          </div>

          <div
            v-else-if="isTableView"
            class="table-datatable-wrapper animate-in fade-in duration-500"
          >
            <DataTable
              :value="sesiones"
              :sortField="sortField"
              :sortOrder="sortOrder"
              @sort="onSort"
              class="table-datatable"
              dataKey="id"
              responsiveLayout="scroll"
            >
              <Column header="#" headerStyle="width: 3.5rem">
                <template #body="slotProps">
                  <span class="table-entity-sub font-medium">{{
                    (slotProps.index + 1).toString().padStart(2, "0")
                  }}</span>
                </template>
              </Column>
              <Column field="usuario.nombreUsuario" header="Usuario" sortable>
                <template #body="slotProps">
                  <EntityCell
                    :initial="slotProps.data.usuario?.nombreUsuario"
                    :title="slotProps.data.usuario?.nombreUsuario || '—'"
                    :subtitles="[slotProps.data.usuario?.correo || '']"
                    :row-index="slotProps.index"
                  />
                </template>
              </Column>
              <Column field="ip" header="IP" sortable>
                <template #body="slotProps">
                  <span
                    class="text-xs font-mono text-gray-600 dark:text-gray-300"
                  >
                    {{ slotProps.data.ip || "—" }}
                  </span>
                </template>
              </Column>
              <Column field="finalizadaEn" header="Estado" sortable>
                <template #body="slotProps">
                  <Tag
                    :value="isActive(slotProps.data) ? 'Activa' : 'Finalizada'"
                    :severity="
                      isActive(slotProps.data) ? 'success' : 'secondary'
                    "
                    class="!text-[10px] !font-bold"
                  />
                </template>
              </Column>
              <Column
                field="iniciadaEn"
                header="Iniciada"
                sortable
                class="hidden lg:table-cell"
              >
                <template #body="slotProps">
                  <span class="text-[11px] font-bold text-gray-500">
                    {{ formatDateTime(slotProps.data.iniciadaEn) }}
                  </span>
                </template>
              </Column>
              <Column header="Duración" class="hidden xl:table-cell">
                <template #body="slotProps">
                  <span class="text-[11px] font-bold text-gray-500">
                    {{
                      duracionFormateada(
                        slotProps.data.iniciadaEn,
                        slotProps.data.finalizadaEn,
                      )
                    }}
                  </span>
                </template>
              </Column>
              <Column header="" headerStyle="width: 7.5rem; text-align: right">
                <template #body="slotProps">
                  <div class="flex items-center justify-end gap-1">
                    <Button
                      icon="pi pi-eye"
                      severity="secondary"
                      variant="text"
                      size="small"
                      @click="verDetalle(slotProps.data.id)"
                    />
                    <Button
                      v-if="isActive(slotProps.data)"
                      icon="pi pi-power-off"
                      severity="danger"
                      variant="text"
                      size="small"
                      @click="confirmarFinalizar(slotProps.data)"
                    />
                  </div>
                </template>
              </Column>
            </DataTable>

            <PaginationBar
              v-if="totalPages > 1 && !soloActivas"
              :total="total"
              :page="currentPage"
              :rows-per-page="limit"
              @update:page="onPageChange"
            />
          </div>

          <div v-else class="animate-in zoom-in-95 duration-500">
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 p-6">
              <TarjetaSesion
                v-for="sesion in paginatedCardData"
                :key="sesion.id"
                :sesion="sesion"
                @ver-detalle="verDetalle"
                @finalizar="confirmarFinalizar"
              />
            </div>
            <PaginationBar
              v-if="cardData.length > rowsPerPage"
              :total="cardData.length"
              :page="cardPage"
              :rows-per-page="rowsPerPage"
              @update:page="cardPage = $event"
            />
          </div>
        </div>
      </div>
    </template>

    <DetalleSesion
      v-model:visible="dialogoDetalle"
      :sesion="sesionSeleccionada"
    />

    <ConfirmarFinalizarSesion
      v-model:visible="dialogoFinalizar"
      :sesion="sesionSeleccionada"
      @confirmar="finalizarSesion"
      @cancelar="cancelarFinalizar"
    />
  </div>
</template>

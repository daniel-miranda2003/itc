<script setup lang="ts">
import { onMounted, computed, ref } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import Tag from "primevue/tag";
import { LayoutGrid, List } from "lucide-vue-next";
import { useAuditoria } from "@/features/auditoria/composables/useAuditoria";
import { tiempoRelativo } from "@/shared/utils/fecha";
import FiltrosAuditoria from "@/features/auditoria/components/FiltrosAuditoria.vue";
import DetalleEvento from "@/features/auditoria/components/DetalleEvento.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";

const {
  eventos,
  total,
  totalPages,
  page,
  limit,
  filtros,
  eventoSeleccionado,
  dialogoDetalle,
  cargando,
  error,
  conectado,
  cargar,
  buscar,
  cambiarPagina,
  verDetalle,
  iniciarSSE,
} = useAuditoria();

const isTableView = ref(true);
const rowsPerPage = ref(10);
const cardPage = ref(0);
const sortField = ref<string | undefined>(undefined);
const sortOrder = ref<-1 | 1>(-1);

const paginatedCardData = computed(() =>
  eventos.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const currentPage = computed(() => page.value - 1);

function onPageChange(newPage: number) {
  cambiarPagina(newPage + 1);
}

function severidadTag(metodo: string) {
  const m = metodo.toUpperCase();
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

    <FiltrosAuditoria v-model="filtros" @buscar="buscar" />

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
        <div class="table-list-toolbar">
          <div class="table-toolbar-row">
            <RowsPerPage
              v-model="rowsPerPage"
              label="Filas"
              @update:model-value="cardPage = 0"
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
              ><template #body><Skeleton width="120px" /></template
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
              :value="eventos"
              :sortField="sortField"
              :sortOrder="sortOrder"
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
                  >
                    {{ slotProps.data.accion || "—" }}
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
                    class="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate block max-w-[220px]"
                    :title="slotProps.data.ruta"
                  >
                    {{ slotProps.data.ruta }}
                  </span>
                </template>
              </Column>
              <Column field="usuario.nombreUsuario" header="Usuario" sortable>
                <template #body="slotProps">
                  <span
                    class="text-xs font-medium text-gray-800 dark:text-gray-200"
                  >
                    {{ slotProps.data.usuario?.nombreUsuario || "Sistema" }}
                  </span>
                </template>
              </Column>
              <Column
                field="ip"
                header="IP"
                sortable
                class="hidden lg:table-cell"
              >
                <template #body="slotProps">
                  <span class="text-[11px] font-mono text-gray-500">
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
              :rows-per-page="limit"
              @update:page="onPageChange"
            />
          </div>

          <div v-else class="animate-in zoom-in-95 duration-500">
            <div
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6"
            >
              <div
                v-for="evento in paginatedCardData"
                :key="evento.id"
                class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all"
              >
                <div class="flex items-center gap-3 mb-3">
                  <Tag
                    :value="evento.metodo"
                    :severity="severidadTag(evento.metodo)"
                    class="!text-[10px] !font-bold shrink-0"
                  />
                  <span
                    class="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ evento.accion || "—" }}
                  </span>
                </div>
                <p
                  class="text-[10px] font-mono text-gray-500 dark:text-gray-400 truncate mb-3"
                  :title="evento.ruta"
                >
                  {{ evento.ruta }}
                </p>
                <div
                  class="flex flex-col gap-1.5 mb-3 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5 text-xs"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold text-gray-400 uppercase"
                      >Usuario</span
                    >
                    <span
                      class="text-[11px] font-medium text-gray-700 dark:text-gray-300"
                    >
                      {{ evento.usuario?.nombreUsuario || "Sistema" }}
                    </span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold text-gray-400 uppercase"
                      >IP</span
                    >
                    <span class="text-[11px] font-mono text-gray-500">
                      {{ evento.ip || "—" }}
                    </span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold text-gray-400 uppercase"
                      >Fecha</span
                    >
                    <span class="text-[11px] font-bold text-gray-500">
                      {{ tiempoRelativo(evento.creadoEn) }}
                    </span>
                  </div>
                </div>
                <div class="mt-auto flex justify-end">
                  <Button
                    icon="pi pi-eye"
                    severity="secondary"
                    variant="text"
                    size="small"
                    label="Detalle"
                    @click="verDetalle(evento.id)"
                  />
                </div>
              </div>
            </div>
            <PaginationBar
              v-if="eventos.length > rowsPerPage"
              :total="eventos.length"
              :page="cardPage"
              :rows-per-page="rowsPerPage"
              @update:page="cardPage = $event"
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

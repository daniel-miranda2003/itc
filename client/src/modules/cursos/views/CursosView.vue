<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useCursos } from "@/modules/cursos/composables/useCursos";
import type { Curso } from "@/modules/cursos/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import { useToast } from "primevue/usetoast";
import Tag from "primevue/tag";
import Dialog from "primevue/dialog";
import ToggleSwitch from "primevue/toggleswitch";
import { cursoService } from "@/modules/cursos/services/cursoService";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  Calendar,
  DollarSign,
  User,
} from "lucide-vue-next";
import HorariosBadge from "@/modules/cursos/components/HorariosBadge.vue";

const router = useRouter();
const toast = useToast();
const {
  cursos,
  totalRecords,
  loading,
  lazyParams,
  isTableView,
  fetchCursos,
  onPage,
  onFilter,
  onSort,
  onFilterChange,
} = useCursos();

const selectedCursos = ref<Curso[]>([]);

onMounted(async () => {
  await fetchCursos();
});

const goToRegister = () => {
  router.push("/cursos/registro");
};

const editCurso = (curso: Curso) => {
  router.push(`/cursos/editar/${curso.id}`);
};

const confirmBulkDisable = async () => {
  if (!selectedCursos.value.length) return;
  try {
    const ids = selectedCursos.value.map((c) => c.id);
    await cursoService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Cursos deshabilitados",
      life: 3000,
    });
    selectedCursos.value = [];
    fetchCursos();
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
const cursoToToggle = ref<Curso | null>(null);

const confirmToggleStatus = (curso: Curso) => {
  cursoToToggle.value = curso;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!cursoToToggle.value) return;
  try {
    const newState = !cursoToToggle.value.estado;
    await cursoService.update(cursoToToggle.value.id, {
      ...cursoToToggle.value,
      estado: newState,
    } as any);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Curso ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    cursoToToggle.value = null;
    fetchCursos();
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
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          Gestión de Cursos
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración de cursos académicos y horarios.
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
          @click="goToRegister"
          label="Nuevo Curso"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedCursos.length > 0"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedCursos.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Cursos Seleccionados</span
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
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="max-w-md relative group flex-1">
            <Search
              class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              v-model="lazyParams.filters.global.value"
              @input="onFilter"
              placeholder="Buscar por nombre o paralelo..."
              class="w-full !pl-11 !py-3 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm focus:!ring-2 focus:!ring-gray-900/5 transition-all dark:!text-white"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-sm font-bold text-gray-500 dark:text-gray-400"
              >Docente:</span
            >
            <Select
              v-model="lazyParams.docenteId"
              @change="onFilterChange"
              :options="[]"
              optionLabel="nombre"
              optionValue="id"
              placeholder="Todos"
              class="!w-40 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-sm font-bold text-gray-500 dark:text-gray-400"
              >Mostrar:</span
            >
            <Select
              v-model="lazyParams.rows"
              @change="onFilter"
              :options="[5, 10, 20, 50]"
              class="!w-24 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm"
            />
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <div v-if="isTableView" class="space-y-4">
          <DataTable :value="Array(8).fill({})" class="p-datatable-sm">
            <Column header="#" style="width: 4rem"
              ><template #body><Skeleton width="1.5rem" /></template
            ></Column>
            <Column header="CURSO"
              ><template #body
                ><div class="flex items-center gap-4 py-2">
                  <Skeleton
                    shape="circle"
                    size="2.5rem"
                    class="!bg-gray-100 dark:!bg-[#222]"
                  />
                  <div class="flex-1 space-y-2">
                    <Skeleton width="120px" height="0.85rem" /><Skeleton
                      width="180px"
                      height="0.6rem"
                    />
                  </div></div></template
            ></Column>
            <Column header="DOCENTE"
              ><template #body
                ><Skeleton width="100px" height="0.85rem" /></template
            ></Column>
            <Column header="COSTO"
              ><template #body
                ><Skeleton
                  width="60px"
                  height="1.5rem"
                  border-radius="8px" /></template
            ></Column>
            <Column header="ESTADO"
              ><template #body
                ><div class="flex items-center gap-2">
                  <Skeleton shape="circle" size="0.5rem" /><Skeleton
                    width="40px"
                  /></div></template
            ></Column>
            <Column header="REGISTRO" class="hidden lg:table-cell"
              ><template #body><Skeleton width="80px" /></template
            ></Column>
            <Column header="" style="width: 4rem"
              ><template #body
                ><Skeleton shape="circle" size="2.25rem" /></template
            ></Column>
          </DataTable>
        </div>
      </div>

      <div v-else>
        <div v-if="isTableView" class="animate-in fade-in duration-500">
          <DataTable
            v-model:selection="selectedCursos"
            :value="cursos"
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
                <span
                  class="text-xs text-gray-400 font-bold tracking-tighter"
                  >{{
                    (
                      slotProps.index +
                      1 +
                      (lazyParams.page - 1) * lazyParams.rows
                    )
                      .toString()
                      .padStart(2, "0")
                  }}</span
                >
              </template>
            </Column>
            <Column field="nombre" header="CURSO" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-4 py-2">
                  <div
                    class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                  >
                    {{ slotProps.data.nombre.charAt(0) }}
                  </div>
                  <div class="flex flex-col">
                    <span
                      class="font-black text-sm text-gray-900 dark:text-white leading-none mb-1"
                      >{{ slotProps.data.nombre }} -
                      {{ slotProps.data.paralelo }}</span
                    >
                    <span class="text-xs text-gray-400 font-medium"
                      >{{ slotProps.data.modalidad?.nombre }} |
                      {{ slotProps.data.turno }}</span
                    >
                  </div>
                </div>
              </template>
            </Column>
            <Column field="docente.nombre" header="DOCENTE" sortable>
              <template #body="slotProps">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300"
                  >{{ slotProps.data.docente?.nombre }}
                  {{ slotProps.data.docente?.apellido }}</span
                >
              </template>
            </Column>
            <Column header="HORARIOS">
              <template #body="slotProps">
                <HorariosBadge
                  :horarios="slotProps.data.horarios ?? []"
                  :cursoNombre="slotProps.data.nombre + ' - ' + slotProps.data.paralelo"
                />
              </template>
            </Column>
            <Column field="costo" header="COSTO" sortable>
              <template #body="slotProps">
                <Tag
                  :value="'$' + slotProps.data.costo"
                  severity="info"
                  class="!text-[10px] !font-black !px-3 !py-1 !rounded-lg uppercase tracking-wider !w-fit"
                />
              </template>
            </Column>
            <Column field="estado" header="ESTADO" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-3">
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
                      'text-xs font-black uppercase tracking-tighter',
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
                  <Calendar class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    new Date(slotProps.data.creadoEn).toLocaleDateString()
                  }}</span>
                </div>
              </template>
            </Column>
            <Column header="" headerStyle="width: 4rem; text-align: center">
              <template #body="slotProps">
                <Button
                  @click="editCurso(slotProps.data)"
                  variant="text"
                  rounded
                  class="!text-gray-400 hover:!text-gray-900 dark:hover:!text-white transition-colors"
                  v-tooltip.top="'Editar Curso'"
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
            v-for="curso in cursos"
            :key="curso.id"
            class="p-6 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div class="flex justify-between items-start mb-6">
              <div
                class="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-[#222] border border-gray-100 dark:border-[#333] flex items-center justify-center text-gray-400"
              >
                <DollarSign class="w-6 h-6" />
              </div>
              <Tag
                :value="curso.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="curso.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
            </div>
            <div class="mb-4">
              <h3
                class="font-black text-gray-900 dark:text-white truncate tracking-tight text-lg leading-tight"
              >
                {{ curso.nombre }} - {{ curso.paralelo }}
              </h3>
              <p class="text-xs text-gray-400 font-medium truncate mb-2">
                {{ curso.modalidad?.nombre }} | {{ curso.turno }}
              </p>
              <div class="flex items-center gap-2 mt-1">
                <Tag
                  :value="'$' + curso.costo"
                  severity="info"
                  class="!text-[10px] !font-black"
                />
              </div>
            </div>
            <div
              class="flex flex-col gap-2 mb-6 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
            >
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Calendar class="w-3 h-3" /> Inicio
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ new Date(curso.fechaInicio).toLocaleDateString() }}</span
                >
              </div>
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <User class="w-3 h-3" /> Docente
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ curso.docente?.nombre }}
                  {{ curso.docente?.apellido }}</span
                >
              </div>
            </div>
            <div
              class="flex justify-end pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2 mr-4">
                <span class="text-[10px] font-black uppercase text-gray-400"
                  >Estado</span
                >
                <div
                  @click.stop="confirmToggleStatus(curso)"
                  class="cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="curso.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
              </div>
              <Button
                @click="editCurso(curso)"
                label="Gestionar"
                variant="text"
                size="small"
                class="!font-black !text-xs !p-0 !text-gray-900 dark:!text-white hover:!underline"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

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
          {{ cursoToToggle?.estado ? "desactivar" : "activar" }} el curso
          <span class="font-bold text-gray-900 dark:text-white"
            >{{ cursoToToggle?.nombre }} {{ cursoToToggle?.paralelo }}</span
          >?
        </p>
        <p
          v-if="cursoToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          El curso ya no será visible para matriculación.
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
            :label="cursoToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              cursoToToggle?.estado
                ? '!bg-red-600 hover:!bg-red-700'
                : '!bg-green-600 hover:!bg-green-700',
            ]"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

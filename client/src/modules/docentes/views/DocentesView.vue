<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useDocentes } from "@/modules/docentes/composables/useDocentes";
import type { Docente } from "@/modules/docentes/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import { useToast } from "primevue/usetoast";
import ToggleSwitch from "primevue/toggleswitch";
import { docenteService } from "@/modules/docentes/services/docenteService";
import Tag from "primevue/tag";
import Dialog from "primevue/dialog";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  User as UserIcon,
  Phone,
  Calendar,
  GraduationCap,
} from "lucide-vue-next";

const router = useRouter();
const toast = useToast();
const {
  docentes,
  totalRecords,
  loading,
  lazyParams,
  isTableView,
  fetchDocentes,
  onPage,
  onFilter,
  onSort,
} = useDocentes();

const selectedDocentes = ref<Docente[]>([]);

onMounted(async () => {
  await fetchDocentes();
});

const goToRegister = () => {
  router.push("/docentes/registro");
};

const editDocente = (docente: Docente) => {
  router.push(`/docentes/editar/${docente.id}`);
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
      fechaNacimiento: docenteToToggle.value.fechaNacimiento
        ? new Date(docenteToToggle.value.fechaNacimiento)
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
          label="Nuevo Docente"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedDocentes.length > 0"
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
              placeholder="Buscar por nombre, apellido o correo..."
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
        <div v-if="isTableView" class="space-y-4">
          <DataTable :value="Array(8).fill({})" class="p-datatable-sm">
            <Column header="#" style="width: 4rem">
              <template #body><Skeleton width="1.5rem" /></template>
            </Column>
            <Column header="DATOS DEL DOCENTE">
              <template #body>
                <div class="flex items-center gap-4 py-2">
                  <Skeleton
                    shape="circle"
                    size="2.5rem"
                    class="!bg-gray-100 dark:!bg-[#222]"
                  />
                  <div class="flex-1 space-y-2">
                    <Skeleton width="120px" height="0.85rem" />
                    <Skeleton width="180px" height="0.6rem" />
                  </div>
                </div>
              </template>
            </Column>
            <Column header="ESPECIALIDAD">
              <template #body
                ><Skeleton width="80px" height="1.5rem" border-radius="8px"
              /></template>
            </Column>
            <Column header="ESTADO">
              <template #body>
                <div class="flex items-center gap-2">
                  <Skeleton shape="circle" size="0.5rem" />
                  <Skeleton width="40px" />
                </div>
              </template>
            </Column>
            <Column header="REGISTRO" class="hidden lg:table-cell">
              <template #body><Skeleton width="80px" /></template>
            </Column>
            <Column header="" style="width: 4rem">
              <template #body
                ><Skeleton shape="circle" size="2.25rem"
              /></template>
            </Column>
          </DataTable>
        </div>
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <div
            v-for="i in 6"
            :key="i"
            class="p-8 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-3xl space-y-6"
          >
            <div class="flex justify-between items-start">
              <Skeleton size="3.5rem" border-radius="1rem" />
              <Skeleton width="60px" height="1rem" border-radius="1rem" />
            </div>
            <div class="space-y-3">
              <Skeleton width="90%" height="1.5rem" />
              <Skeleton width="60%" height="1rem" />
              <Skeleton width="40%" height="0.75rem" />
            </div>
            <div
              class="pt-6 border-t border-gray-50 dark:border-white/5 grid grid-cols-2 gap-4"
            >
              <Skeleton width="100%" height="2.5rem" border-radius="1rem" />
              <Skeleton width="100%" height="2.5rem" border-radius="1rem" />
            </div>
          </div>
        </div>
      </div>

      <div v-else>
        <div v-if="isTableView" class="animate-in fade-in duration-500">
          <DataTable
            v-model:selection="selectedDocentes"
            :value="docentes"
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
            <Column field="nombre" header="DATOS DEL DOCENTE" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-4 py-2">
                  <div
                    class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                  >
                    {{
                      (
                        slotProps.data.nombre.charAt(0) +
                        slotProps.data.apellido.charAt(0)
                      ).toUpperCase()
                    }}
                  </div>
                  <div class="flex flex-col">
                    <span
                      class="font-black text-sm text-gray-900 dark:text-white leading-none mb-1"
                      >{{ slotProps.data.nombre }}
                      {{ slotProps.data.apellido }}</span
                    >
                    <span class="text-xs text-gray-400 font-medium">{{
                      slotProps.data.correo
                    }}</span>
                  </div>
                </div>
              </template>
            </Column>
            <Column field="especialidad" header="ESPECIALIDAD" sortable>
              <template #body="slotProps">
                <div class="flex flex-col gap-1">
                  <Tag
                    :value="slotProps.data.especialidad || 'SIN ESPECIALIDAD'"
                    severity="info"
                    class="!text-[10px] !font-black !px-3 !py-1 !rounded-lg uppercase tracking-wider !w-fit"
                  />
                  <div class="flex items-center gap-1.5 px-1">
                    <GraduationCap class="w-3 h-3 text-gray-400" />
                    <span
                      class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter"
                      >{{ slotProps.data.gradoAcademico || "N/A" }}</span
                    >
                  </div>
                </div>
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
                  >
                    {{ slotProps.data.estado ? "Activo" : "Inactivo" }}
                  </span>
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
                  @click="editDocente(slotProps.data)"
                  variant="text"
                  rounded
                  class="!text-gray-400 hover:!text-gray-900 dark:hover:!text-white transition-colors"
                  v-tooltip.top="'Editar Docente'"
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
            v-for="docente in docentes"
            :key="docente.id"
            class="p-6 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div class="flex justify-between items-start mb-6">
              <div
                class="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-[#222] border border-gray-100 dark:border-[#333] flex items-center justify-center text-gray-400"
              >
                <UserIcon class="w-6 h-6" />
              </div>
              <Tag
                :value="docente.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="docente.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
            </div>
            <div class="mb-4">
              <h3
                class="font-black text-gray-900 dark:text-white truncate tracking-tight text-lg leading-tight"
              >
                {{ docente.nombre }} {{ docente.apellido }}
              </h3>
              <p class="text-xs text-gray-400 font-medium truncate mb-2">
                {{ docente.correo }}
              </p>
              <div class="flex items-center gap-2 mt-1">
                <p
                  class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
                >
                  {{ docente.especialidad || "SIN ESPECIALIDAD" }}
                </p>
              </div>
            </div>

            <div
              class="flex flex-col gap-2 mb-6 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
            >
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Calendar class="w-3 h-3" />
                  Creado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ new Date(docente.creadoEn).toLocaleDateString() }}</span
                >
              </div>
              <div
                v-if="docente.telefono"
                class="flex items-center justify-between"
              >
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Phone class="w-3 h-3" />
                  Teléfono
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ docente.telefono }}</span
                >
              </div>
            </div>

            <div
              class="flex justify-end pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2 mr-4">
                <span class="text-[10px] font-black uppercase text-gray-400"
                  >Acceso</span
                >
                <div
                  @click.stop="confirmToggleStatus(docente)"
                  class="cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="docente.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
              </div>
              <Button
                @click="editDocente(docente)"
                label="Gestionar Docente"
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

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { docenteService } from "@/modules/docentes/services/docenteService";
import type { Docente } from "@/modules/docentes/types";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import { useToast } from "primevue/usetoast";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import {
  UserCircle,
  ArrowRight,
  Mail,
  Phone,
  Briefcase,
} from "lucide-vue-next";

const router = useRouter();
const toast = useToast();

const docentes = ref<Docente[]>([]);
const loading = ref(true);
const searchQuery = ref("");
const filterEstado = ref<string | undefined>(undefined);
const filterEspecialidad = ref<string | undefined>(undefined);
const filterGestion = ref<string | undefined>(undefined);
const cardPage = ref(0);
const rowsPerPage = ref(12);

const especialidades = computed(() => {
  const set = new Set<string>();
  docentes.value.forEach((d) => {
    if (d.especialidad) set.add(d.especialidad);
  });
  return Array.from(set).sort();
});

const gestiones = computed(() => {
  const set = new Set<string>();
  docentes.value.forEach((d) => {
    if (d.creadoEn) {
      const match = d.creadoEn.match(/(\d{4})/);
      if (match) set.add(match[1]);
    }
  });
  return Array.from(set).sort().reverse();
});

const especialidadOptions = computed(() => [
  { label: "Todas las especialidades", value: null },
  ...especialidades.value.map((e) => ({ label: e, value: e })),
]);

const gestionOptions = computed(() => [
  { label: "Todas las gestiones", value: null },
  ...gestiones.value.map((g) => ({ label: g, value: g })),
]);

const estadoOptions = [
  { label: "Todos", value: null },
  { label: "Activos", value: "activo" },
  { label: "Inactivos", value: "inactivo" },
];

const filteredDocentes = computed(() => {
  let result = docentes.value;

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter(
      (d) =>
        d.nombre.toLowerCase().includes(q) ||
        d.apellido.toLowerCase().includes(q) ||
        (d.correo && d.correo.toLowerCase().includes(q)) ||
        d.ci.toLowerCase().includes(q) ||
        (d.especialidad && d.especialidad.toLowerCase().includes(q)),
    );
  }

  if (filterEstado.value === "activo") {
    result = result.filter((d) => d.estado);
  } else if (filterEstado.value === "inactivo") {
    result = result.filter((d) => !d.estado);
  }

  if (filterEspecialidad.value) {
    result = result.filter((d) => d.especialidad === filterEspecialidad.value);
  }

  if (filterGestion.value) {
    result = result.filter((d) => d.creadoEn?.includes(filterGestion.value!));
  }

  return result;
});

const totalDocentes = computed(() => filteredDocentes.value.length);
const activosCount = computed(
  () => docentes.value.filter((d) => d.estado).length,
);
const inactivosCount = computed(
  () => docentes.value.filter((d) => !d.estado).length,
);

const summaryMetrics = computed(
  () =>
    [
      { label: "Total", value: docentes.value.length },
      { label: "Activos", value: activosCount.value },
      { label: "Inactivos", value: inactivosCount.value },
    ] as const,
);

const paginatedDocentes = computed(() =>
  filteredDocentes.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

onMounted(async () => {
  try {
    const response = await docenteService.getAll();
    docentes.value = response.data;
  } catch {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Error al cargar docentes",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});

function seleccionar(docente: Docente) {
  router.push(`/docentes/detalle/${docente.id}`);
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          Panel del Docente
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Selecciona un docente para ver toda su información académica completa.
        </p>
      </div>
    </header>

    <div v-if="loading" class="space-y-6">
      <div class="grid grid-cols-3 gap-3">
        <div
          v-for="i in 3"
          :key="i"
          class="p-4 rounded-xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-secondary)"
        >
          <Skeleton width="40%" height="0.6rem" class="mb-2" />
          <Skeleton width="25%" height="1.4rem" />
        </div>
      </div>
      <div
        class="rounded-xl border border-gray-100 dark:border-[#262626] p-4"
        style="background: var(--color-background-primary)"
      >
        <Skeleton width="100%" height="2.5rem" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="i in 6"
          :key="i"
          class="p-5 rounded-xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-4">
            <Skeleton shape="circle" size="3.5rem" />
            <div class="space-y-2 flex-1">
              <Skeleton width="80%" height="0.9rem" />
              <Skeleton width="55%" height="0.7rem" />
              <Skeleton width="45%" height="0.7rem" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <template v-else>
      <div class="grid grid-cols-3 gap-3">
        <div
          v-for="m in summaryMetrics"
          :key="m.label"
          class="p-4 rounded-xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-secondary)"
        >
          <p
            class="text-[10px] font-black uppercase tracking-widest"
            style="color: var(--color-text-tertiary)"
          >
            {{ m.label }}
          </p>
          <p class="text-2xl font-black text-gray-900 dark:text-white mt-0.5">
            {{ m.value }}
          </p>
        </div>
      </div>

      <div
        class="rounded-xl border border-gray-100 dark:border-[#262626] p-4"
        style="background: var(--color-background-primary)"
      >
        <div class="flex flex-col gap-4">
          <div class="w-full max-w-md">
            <SearchField
              v-model="searchQuery"
              placeholder="Buscar por nombre, apellido, correo o especialidad…"
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="flex flex-col gap-1.5">
              <label
                class="text-[10px] font-black uppercase tracking-widest"
                style="color: var(--color-text-tertiary)"
                >Estado</label
              >
              <Select
                v-model="filterEstado"
                :options="estadoOptions"
                option-label="label"
                option-value="value"
                placeholder="Todos"
                class="w-full"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <label
                class="text-[10px] font-black uppercase tracking-widest"
                style="color: var(--color-text-tertiary)"
                >Especialidad</label
              >
              <Select
                v-model="filterEspecialidad"
                :options="especialidadOptions"
                option-label="label"
                option-value="value"
                placeholder="Todas"
                class="w-full"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <label
                class="text-[10px] font-black uppercase tracking-widest"
                style="color: var(--color-text-tertiary)"
                >Gestión de Registro</label
              >
              <Select
                v-model="filterGestion"
                :options="gestionOptions"
                option-label="label"
                option-value="value"
                placeholder="Todas"
                class="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="paginatedDocentes.length === 0"
        class="flex flex-col items-center justify-center py-16 px-4 text-center"
      >
        <div
          class="w-20 h-20 mb-6 rounded-full flex items-center justify-center"
          style="background: var(--color-background-secondary)"
        >
          <UserCircle class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
          {{
            searchQuery || filterEstado || filterEspecialidad || filterGestion
              ? "Sin resultados"
              : "Sin docentes registrados"
          }}
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          {{
            searchQuery || filterEstado || filterEspecialidad || filterGestion
              ? "Intenta con otros términos o ajusta los filtros."
              : "No hay docentes registrados en el sistema."
          }}
        </p>
      </div>

      <template v-else>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="docente in paginatedDocentes"
            :key="docente.id"
            @click="seleccionar(docente)"
            class="group p-5 rounded-xl border border-gray-100 dark:border-[#262626] cursor-pointer transition-all duration-200 hover:border-gray-200 dark:hover:border-[#333] hover:shadow-md"
            :style="{ background: 'var(--color-background-primary)' }"
            :class="!docente.estado ? 'opacity-50' : ''"
          >
            <div class="flex items-start gap-3.5">
              <div
                class="w-11 h-11 rounded-xl flex items-center justify-center font-black text-base shrink-0 border transition-colors"
                :class="
                  docente.estado
                    ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                    : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400'
                "
              >
                {{ (docente.nombre?.charAt(0) ?? "").toUpperCase() }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <h3
                    class="font-black text-gray-900 dark:text-white text-sm truncate"
                  >
                    {{ docente.nombre }} {{ docente.apellido }}
                  </h3>
                  <span
                    class="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-black"
                    :class="
                      docente.estado
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                        : 'bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400'
                    "
                  >
                    {{ docente.estado ? "Activo" : "Inactivo" }}
                  </span>
                </div>
                <div class="space-y-0.5">
                  <p
                    class="text-xs font-medium truncate flex items-center gap-1.5"
                    style="color: var(--color-text-tertiary)"
                  >
                    <Mail class="w-3 h-3 shrink-0" />
                    {{ docente.correo || "Sin correo" }}
                  </p>
                  <p
                    class="text-xs font-medium truncate flex items-center gap-1.5"
                    style="color: var(--color-text-tertiary)"
                  >
                    <Phone class="w-3 h-3 shrink-0" />
                    {{ docente.telefono || "Sin teléfono" }}
                  </p>
                  <p
                    v-if="docente.especialidad"
                    class="text-xs font-medium truncate flex items-center gap-1.5"
                    style="color: var(--color-text-tertiary)"
                  >
                    <Briefcase class="w-3 h-3 shrink-0" />
                    {{ docente.especialidad }}
                  </p>
                </div>
              </div>
              <div
                class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all"
                :class="
                  docente.estado
                    ? 'bg-primary-50 dark:bg-primary-900/10 text-primary-500 group-hover:bg-primary-600 group-hover:text-white'
                    : 'bg-gray-100 dark:bg-[#222] text-gray-400'
                "
              >
                <ArrowRight class="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        <PaginationBar
          :total="totalDocentes"
          :page="cardPage"
          :rows-per-page="rowsPerPage"
          @update:page="cardPage = $event"
        />
      </template>
    </template>
  </div>
</template>

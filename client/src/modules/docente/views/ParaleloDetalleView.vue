<script setup lang="ts">
import { onMounted, watch, computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDocentePanel } from "@/modules/docente/composables/useDocentePanel";
import Skeleton from "primevue/skeleton";
import Button from "primevue/button";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  BookOpen,
  Users,
  Building2,
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  FileText,
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();
const { detalleParalelo, loading, fetchEstudiantesDeParalelo } =
  useDocentePanel();
const paraleloId = route.params.id as string;

const DIA_LABEL: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

const formatHora = (hora: string) => {
  const [h, m] = hora.split(":");
  return `${h}:${m}`;
};

const page = ref(0);
const rowsPerPage = 10;

const estudiantesPaginados = computed(() =>
  (detalleParalelo.value?.estudiantes ?? []).slice(
    page.value * rowsPerPage,
    (page.value + 1) * rowsPerPage,
  ),
);

onMounted(() => {
  if (paraleloId) fetchEstudiantesDeParalelo(paraleloId);
});

watch(
  () => route.params.id,
  (id) => {
    page.value = 0;
    if (id) fetchEstudiantesDeParalelo(id as string);
  },
);

const verEstudiante = (e: { id: string }) => {
  router.push(`/docente/cursos/${paraleloId}/estudiantes/${e.id}`);
};
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-4">
    <template v-if="loading">
      <Skeleton width="60%" height="2.5rem" />
      <Skeleton width="40%" height="1.25rem" />
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          class="lg:col-span-2 rounded-2xl border border-gray-200 dark:border-[#222] p-6"
        >
          <Skeleton width="30%" height="1.5rem" class="mb-4" />
          <div v-for="i in 5" :key="i" class="flex items-center gap-4 mb-3">
            <Skeleton width="2.5rem" height="2.5rem" borderRadius="9999px" />
            <Skeleton width="70%" height="1rem" />
          </div>
        </div>
        <div class="rounded-2xl border border-gray-200 dark:border-[#222] p-6">
          <Skeleton width="50%" height="1.5rem" class="mb-4" />
          <Skeleton width="100%" height="3rem" class="mb-2" />
          <Skeleton width="100%" height="3rem" class="mb-2" />
        </div>
      </div>
    </template>

    <div v-else-if="!detalleParalelo" class="text-center py-20">
      <div
        class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4"
      >
        <BookOpen class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">
        Paralelo no encontrado
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">
        El paralelo solicitado no existe o no tienes acceso.
      </p>
      <Button
        label="Volver a Cursos"
        icon="pi pi-arrow-left"
        @click="router.push('/docente/cursos')"
        class="!mt-4 !bg-[var(--p-primary-700)] !text-white !border-none"
      />
    </div>

    <template v-else>
      <div
        class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5"
      >
        <div class="flex items-center gap-3 flex-wrap">
          <h1
            class="text-xl lg:text-2xl font-black text-gray-900 dark:text-white"
          >
            {{ detalleParalelo.cursoNombre }}
          </h1>
        </div>
        <p
          class="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2"
        >
          <span>{{ detalleParalelo.paraleloNombre }}</span>
        </p>

        <div
          class="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-[#222]"
        >
          <div class="flex items-center gap-3">
            <Building2 class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Programa</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ detalleParalelo.programaNombre || "—" }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <Calendar class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Gestión</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ detalleParalelo.periodoNombre || "—" }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <FileText class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Modalidad</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ detalleParalelo.modalidadNombre || "—" }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div
          class="xl:col-span-2 rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden flex flex-col"
        >
          <div
            class="px-5 py-3 border-b border-gray-100 dark:border-[#222] flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <Users class="w-5 h-5 text-gray-400" />
              <h2 class="font-bold text-gray-900 dark:text-white">
                Estudiantes
              </h2>
              <span
                class="text-xs font-semibold text-gray-400 bg-gray-100 dark:bg-[#222] px-2 py-0.5 rounded-full"
                >{{ detalleParalelo?.estudiantes?.length ?? 0 }}</span
              >
            </div>
          </div>
          <div
            v-if="(detalleParalelo?.estudiantes?.length ?? 0) === 0"
            class="text-center py-12"
          >
            <Users
              class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2"
            />
            <p class="text-sm text-gray-500">Sin estudiantes matriculados</p>
          </div>
          <div v-else class="overflow-x-auto flex-1" :class="{ 'min-h-[580px]': (detalleParalelo?.estudiantes?.length ?? 0) > rowsPerPage }">
            <table class="w-full">
              <tbody class="divide-y divide-gray-100 dark:divide-[#222]">
                <tr
                  v-for="e in estudiantesPaginados"
                  :key="e.id"
                  @click="verEstudiante(e)"
                  class="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
                >
                  <td class="px-4 py-2.5">
                    <p
                      class="text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      {{ e.apellido }} {{ e.segundoApellido }},
                      {{ e.nombre }}
                    </p>
                    <p
                      v-if="e.ci"
                      class="text-xs text-gray-400 dark:text-gray-500 mt-0.5"
                    >
                      CI {{ e.ci }}
                    </p>
                  </td>
                  <td class="px-4 py-2.5 text-right">
                    <ChevronLeft
                      class="w-4 h-4 text-gray-300 dark:text-gray-600 rotate-180 inline-block"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <PaginationBar
            :total="detalleParalelo?.estudiantes?.length ?? 0"
            :page="page"
            :rows-per-page="rowsPerPage"
            @update:page="page = $event"
          />
        </div>
        <div
          class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden"
        >
          <div
            class="px-5 py-3 border-b border-gray-100 dark:border-[#222] flex items-center gap-2"
          >
            <Clock class="w-5 h-5 text-gray-400" />
            <h2 class="font-bold text-gray-900 dark:text-white">Horarios</h2>
          </div>
          <div
            v-if="(detalleParalelo?.horarios?.length ?? 0) === 0"
            class="text-center py-12"
          >
            <Clock
              class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2"
            />
            <p class="text-sm text-gray-500">Sin horarios asignados</p>
          </div>
          <div v-else class="p-3 space-y-2">
            <div
              v-for="h in detalleParalelo?.horarios"
              :key="h.id"
              class="rounded-xl bg-gray-900 dark:bg-white p-3 text-white dark:text-gray-900"
            >
              <p class="font-bold text-sm">
                {{ DIA_LABEL[h.diaSemana] || h.diaSemana }}
              </p>
              <div class="flex items-center gap-1.5 mt-1.5 text-xs opacity-80">
                <Clock class="w-3.5 h-3.5 shrink-0" />
                <span
                  >{{ formatHora(h.horaInicio) }} -
                  {{ formatHora(h.horaFin) }}</span
                >
              </div>
              <div class="flex items-center gap-1.5 mt-1 text-xs opacity-70">
                <MapPin class="w-3.5 h-3.5 shrink-0" />
                <span>{{ h.aulaNombre }} ({{ h.aulaCodigo }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useDocentePanel } from "@/modules/docente/composables/useDocentePanel";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import {
  BookOpen,
  ChevronRight,
} from "lucide-vue-next";

const router = useRouter();
const { paralelos, loading, fetchMisParalelos } = useDocentePanel();

const turnoSeverity: Record<string, "info" | "warn" | "success"> = {
  MANANA: "info",
  TARDE: "warn",
  NOCHE: "success",
};

const turnoLabel: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

onMounted(() => {
  fetchMisParalelos();
});

const page = ref(0);
const rowsPerPage = 10;

interface CursoGroup {
  cursoId: string;
  cursoNombre: string;
  programaNombre: string;
  modalidadNombre: string;
  periodoNombre: string;
  paralelos: typeof paralelos.value;
}

const cursosAgrupados = computed(() => {
  const map = new Map<string, CursoGroup>();
  for (const p of paralelos.value) {
    if (!map.has(p.cursoId)) {
      map.set(p.cursoId, {
        cursoId: p.cursoId,
        cursoNombre: p.cursoNombre,
        programaNombre: p.programaNombre,
        modalidadNombre: p.modalidadNombre,
        periodoNombre: p.periodoNombre,
        paralelos: [],
      });
    }
    map.get(p.cursoId)!.paralelos.push(p);
  }
  const groups = Array.from(map.values()).sort((a, b) =>
    a.cursoNombre.localeCompare(b.cursoNombre),
  );
  for (const g of groups) {
    g.paralelos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
  return groups;
});

const filasPlanass = computed(() =>
  cursosAgrupados.value.flatMap((c) => c.paralelos),
);

const paralelosPaginados = computed(() =>
  filasPlanass.value.slice(
    page.value * rowsPerPage,
    (page.value + 1) * rowsPerPage,
  ),
);

watch(filasPlanass, () => {
  page.value = 0;
});

const verParalelo = (paraleloId: string) => {
  router.push(`/docente/cursos/${paraleloId}`);
};
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-5">
    <div
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center shadow-lg"
          >
            <BookOpen class="w-5 h-5 text-white dark:text-gray-900" />
          </div>
          <div>
            <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Cursos
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              {{
                loading
                  ? "Cargando..."
                  : `${paralelos.length} paralelo${paralelos.length !== 1 ? "s" : ""} asignado${paralelos.length !== 1 ? "s" : ""}`
              }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="loading" class="space-y-3">
      <div
        v-for="g in 2"
        :key="g"
        class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] overflow-hidden"
      >
        <div class="px-5 py-4">
          <Skeleton width="40%" height="1.25rem" />
        </div>
        <div class="border-t border-gray-100 dark:border-[#222]">
          <div v-for="i in 3" :key="i" class="px-5 py-3 flex items-center gap-3">
            <Skeleton shape="circle" size="2rem" />
            <Skeleton width="35%" height="1rem" />
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="paralelos.length === 0" class="text-center py-20">
      <div
        class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4"
      >
        <BookOpen class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">
        Sin cursos asignados
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">
        Aún no tienes cursos asignados para ningún período.
      </p>
    </div>

    <div
      v-else
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden divide-y divide-gray-100 dark:divide-[#222]"
    >
      <template v-for="(p, i) in paralelosPaginados" :key="p.id">
        <div
          v-if="i === 0 || filasPlanass[page * rowsPerPage + i - 1].cursoId !== p.cursoId"
          class="px-5 pt-4 pb-1.5 bg-gray-50/70 dark:bg-white/[0.02]"
        >
          <p class="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {{ p.cursoNombre }}
          </p>
        </div>
        <div
          @click="verParalelo(p.id)"
          class="group px-5 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-sm font-bold text-gray-900 dark:text-white">
                {{ p.nombre }}
              </span>
              <Tag
                :value="turnoLabel[p.turno] || p.turno"
                :severity="turnoSeverity[p.turno] || 'info'"
                class="!rounded-full !text-[9px] !font-bold !uppercase !px-2 !py-0"
              />
            </div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {{ p.codigo }} · {{ p.estudiantesCount }} estudiante{{ p.estudiantesCount !== 1 ? "s" : "" }}
            </p>
          </div>
          <ChevronRight
            class="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors shrink-0"
          />
        </div>
      </template>
      <PaginationBar
        :total="filasPlanass.length"
        :page="page"
        :rows-per-page="rowsPerPage"
        @update:page="page = $event"
      />
    </div>
  </div>
</template>

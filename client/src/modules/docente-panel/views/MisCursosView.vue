<script setup lang="ts">
import { onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useDocentePanel } from "@/modules/docente-panel/composables/useDocentePanel";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import {
  BookOpen,
  Users,
  ChevronRight,
  Building2,
  Calendar,
  ChevronLeft,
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

interface CursoGroup {
  cursoId: string;
  cursoNombre: string;
  programaNombre: string;
  modalidadNombre: string;
  periodoNombre: string;
  cursoCosto: string;
  paralelos: typeof paralelos.value;
}

const cursosAgrupados = computed(() => {
  const map = new Map<string, CursoGroup>();
  for (const p of paralelos.value) {
    const key = p.cursoId;
    if (!map.has(key)) {
      map.set(key, {
        cursoId: p.cursoId,
        cursoNombre: p.cursoNombre,
        programaNombre: p.programaNombre,
        modalidadNombre: p.modalidadNombre,
        periodoNombre: p.periodoNombre,
        cursoCosto: p.cursoCosto,
        paralelos: [],
      });
    }
    map.get(key)!.paralelos.push(p);
  }
  return Array.from(map.values()).sort((a, b) =>
    a.cursoNombre.localeCompare(b.cursoNombre),
  );
});

onMounted(() => {
  fetchMisParalelos();
});

const verParalelo = (paraleloId: string) => {
  router.push(`/docente-panel/cursos/${paraleloId}`);
};
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-5">
    <!-- Breadcrumb + Header Card -->
    <div
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-6"
    >
      <div
        class="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500 mb-3"
      >
        <button
          @click="router.push('/docente-panel/inicio')"
          class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
        >
          Docente Panel
        </button>
        <ChevronLeft class="w-3 h-3 rotate-180" />
        <span class="text-gray-900 dark:text-white font-semibold"
          >Mis Cursos</span
        >
      </div>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center shadow-lg"
          >
            <BookOpen class="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 class="text-2xl font-black text-gray-900 dark:text-white">
              Mis Cursos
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

    <!-- Loading -->
    <div v-if="loading" class="space-y-8">
      <div v-for="g in 2" :key="g">
        <Skeleton width="30%" height="1.75rem" class="mb-4" />
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <div
            v-for="i in 3"
            :key="i"
            class="rounded-2xl border border-gray-200 dark:border-[#222] p-6 space-y-4 bg-white dark:bg-[#161616]"
          >
            <Skeleton width="60%" height="1.5rem" />
            <Skeleton width="40%" height="1rem" />
            <Skeleton width="100%" height="0.75rem" />
            <div class="flex gap-2">
              <Skeleton width="4rem" height="1.5rem" borderRadius="0.75rem" />
              <Skeleton width="5rem" height="1.5rem" borderRadius="0.75rem" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty -->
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

    <!-- Cursos agrupados -->
    <div v-else class="space-y-6">
      <div
        v-for="curso in cursosAgrupados"
        :key="curso.cursoId"
        class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden"
      >
        <!-- Course header -->
        <div class="p-6 pb-4 border-b border-gray-100 dark:border-[#222]">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-start gap-4">
              <div
                class="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center shadow-md shrink-0"
              >
                <BookOpen class="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900 dark:text-white">
                  {{ curso.cursoNombre }}
                </h2>
                <div
                  class="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400"
                >
                  <span class="flex items-center gap-1">
                    <Building2 class="w-3.5 h-3.5" />
                    {{ curso.programaNombre }}
                  </span>
                  <span class="text-gray-300 dark:text-gray-600">·</span>
                  <span>{{ curso.modalidadNombre }}</span>
                  <span class="text-gray-300 dark:text-gray-600">·</span>
                  <span class="flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5" />
                    {{ curso.periodoNombre }}
                  </span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <div
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-[#222]"
              >
                <Users class="w-4 h-4 text-gray-400" />
                <span class="text-sm font-bold text-gray-900 dark:text-white">{{
                  curso.paralelos.length
                }}</span>
                <span class="text-xs text-gray-500"
                  >paralelo{{ curso.paralelos.length !== 1 ? "s" : "" }}</span
                >
              </div>
              <div
                class="text-xs text-gray-400 dark:text-gray-500 font-semibold"
              >
                Bs {{ curso.cursoCosto }}
              </div>
            </div>
          </div>
        </div>

        <!-- Paralelos list -->
        <div class="divide-y divide-gray-100 dark:divide-[#222]">
          <div
            v-for="p in curso.paralelos"
            :key="p.id"
            @click="verParalelo(p.id)"
            class="group px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
          >
            <div class="flex items-center gap-4">
              <div
                class="w-1 h-8 rounded-full shrink-0"
                :class="
                  p.turno === 'MANANA'
                    ? 'bg-primary-500'
                    : p.turno === 'TARDE'
                      ? 'bg-primary-700'
                      : 'bg-primary-900'
                "
              ></div>
              <div>
                <div class="flex items-center gap-2">
                  <span
                    class="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors"
                  >
                    {{ p.nombre }}
                  </span>
                  <span
                    class="text-xs font-mono font-semibold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-[#222] px-2 py-0.5 rounded-md"
                    >{{ p.codigo }}</span
                  >
                </div>
                <div
                  class="flex items-center gap-3 mt-0.5 text-xs text-gray-500 dark:text-gray-400"
                >
                  <Tag
                    :value="turnoLabel[p.turno] || p.turno"
                    :severity="turnoSeverity[p.turno] || 'info'"
                    class="!rounded-full !text-[9px] !font-bold !uppercase !px-2 !py-0"
                  />
                  <span
                    >{{ p.estudiantesCount }} estudiante{{
                      p.estudiantesCount !== 1 ? "s" : ""
                    }}</span
                  >
                </div>
              </div>
            </div>
            <ChevronRight
              class="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

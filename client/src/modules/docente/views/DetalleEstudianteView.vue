<script setup lang="ts">
import { onMounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { docentePanelService } from "@/modules/docente/services/docentePanelService";
import { useDocentePanel } from "@/modules/docente/composables/useDocentePanel";
import Skeleton from "primevue/skeleton";
import Button from "primevue/button";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import type { EstudianteResumenInfo } from "@/modules/docente/types";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
} from "echarts/components";
import {
  Mail,
  Phone,
  Users,
} from "lucide-vue-next";

use([
  CanvasRenderer,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
]);

const route = useRoute();
const router = useRouter();
const { detalleParalelo, fetchEstudiantesDeParalelo } = useDocentePanel();
const paraleloId = route.params.paraleloId as string;
const estudianteId = route.params.estudianteId as string;

const resumen = ref<EstudianteResumenInfo | null>(null);
const loading = ref(false);

const pageAsistencias = ref(0);
const pageCalificaciones = ref(0);
const rowsPerPage = 10;

const asistenciasPaginadas = computed(() =>
  (resumen.value?.asistencias.registros ?? []).slice(
    pageAsistencias.value * rowsPerPage,
    (pageAsistencias.value + 1) * rowsPerPage,
  ),
);

const calificacionesPaginadas = computed(() =>
  (resumen.value?.calificaciones.actividades ?? []).slice(
    pageCalificaciones.value * rowsPerPage,
    (pageCalificaciones.value + 1) * rowsPerPage,
  ),
);

const ESTADO_LABEL: Record<string, string> = {
  PRESENTE: "Presente",
  AUSENTE: "Ausente",
  TARDE: "Tarde",
  LICENCIA: "Licencia",
};

const ESTADO_COLOR: Record<string, string> = {
  PRESENTE:
    "text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400",
  AUSENTE: "text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400",
  TARDE:
    "text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400",
  LICENCIA:
    "text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400",
};

const donutOption = computed(() => {
  const r = resumen.value;
  const tardes = r
    ? Math.max(
        0,
        r.asistencias.total -
          r.asistencias.presentes -
          r.asistencias.ausentes -
          r.asistencias.justificados,
      )
    : 0;
  const total = Math.max(
    1,
    (r?.asistencias.presentes || 0) +
      (r?.asistencias.ausentes || 0) +
      (r?.asistencias.justificados || 0) +
      tardes,
  );
  const shares = [
    { value: r?.asistencias.presentes || 0, name: "Presentes", color: "#16a34a" },
    { value: r?.asistencias.ausentes || 0, name: "Ausentes", color: "#dc2626" },
    {
      value: r?.asistencias.justificados || 0,
      name: "Justificados",
      color: "#627d98",
    },
    { value: tardes, name: "Tardes", color: "#eab308" },
  ].filter((d) => d.value > 0);
  const pctOf = (name: string): string => {
    const found = shares.find((d) => d.name === name);
    if (!found) return name;
    return `${name} · ${((found.value / total) * 100).toFixed(1)}%`;
  };
  return {
    tooltip: { trigger: "item" as const, formatter: "{b}: {c} ({d}%)" },
    legend: {
      orient: "vertical" as const,
      right: 4,
      top: "middle",
      formatter: (name: string) => pctOf(name),
      textStyle: { fontSize: 11 },
    },
    title: {
      text: `${r?.kpis.asistenciaPct ?? 0}%`,
      subtext: "Asistencia",
      left: "34%",
      top: "36%",
      textAlign: "center" as const,
      textStyle: { fontSize: 24, fontWeight: "bold" as const },
      subtextStyle: { fontSize: 11 },
    },
    color: shares.map((d) => d.color),
    series: [
      {
        type: "pie" as const,
        radius: ["52%", "72%"],
        center: ["34%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6 },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scale: true, scaleSize: 4 },
        data: shares.map((d) => ({ value: d.value, name: d.name })),
      },
    ],
  };
});

async function loadResumen() {
  loading.value = true;
  try {
    const res = await docentePanelService.resumenEstudiante(
      paraleloId,
      estudianteId,
    );
    if (res?.success) resumen.value = res.data;
  } catch {
    resumen.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchEstudiantesDeParalelo(paraleloId);
  loadResumen();
});
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-5">
    <div v-if="loading" class="space-y-5">
      <div class="flex items-center gap-4">
        <div class="space-y-2">
          <Skeleton width="16rem" height="1.2rem" /><Skeleton
            width="10rem"
            height="0.9rem"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Skeleton
          v-for="i in 4"
          :key="i"
          height="5rem"
          borderRadius="0.75rem"
        />
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton height="18rem" borderRadius="0.75rem" />
        <Skeleton height="18rem" borderRadius="0.75rem" />
      </div>
    </div>

    <div v-else-if="resumen" class="flex flex-col gap-4">
      <div
        class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-4 order-1"
      >
        <div class="flex items-center gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-xl font-black text-gray-900 dark:text-white">
                {{ resumen.estudiante.nombre }} {{ resumen.estudiante.apellido }}
                {{ resumen.estudiante.segundoApellido }}
              </h1>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold"
                :class="
                  resumen.kpis.estadoGeneral === 'APROBADO'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    : resumen.kpis.estadoGeneral === 'REPROBADO'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      : resumen.kpis.estadoGeneral === 'EN RIESGO'
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                        : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                "
              >
                {{
                  resumen.kpis.estadoGeneral === "APROBADO"
                    ? "Aprobado"
                    : resumen.kpis.estadoGeneral === "REPROBADO"
                      ? "Reprobado"
                      : resumen.kpis.estadoGeneral === "EN RIESGO"
                        ? "En Riesgo"
                        : "Sin Datos"
                }}
              </span>
            </div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {{
                resumen.estudiante.ci
                  ? `CI ${resumen.estudiante.ci}`
                  : "Sin Carnet de Identidad"
              }}
              <span v-if="detalleParalelo" class="text-gray-300 mx-1">·</span>
              <span v-if="detalleParalelo"
                >{{ detalleParalelo.cursoNombre }} -
                {{ detalleParalelo.paraleloNombre }}</span
              >
              <span v-if="resumen.estudiante.correo" class="text-gray-300 mx-1">·</span>
              <span v-if="resumen.estudiante.correo" class="inline-flex items-center gap-1"
                ><Mail class="w-3 h-3" />{{ resumen.estudiante.correo }}</span
              >
              <span v-if="resumen.estudiante.telefono" class="text-gray-300 mx-1">·</span>
              <span v-if="resumen.estudiante.telefono" class="inline-flex items-center gap-1"
                ><Phone class="w-3 h-3" />{{ resumen.estudiante.telefono }}</span
              >
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-3 order-2">
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-4 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Asistencia
          </p>
          <p
            class="text-xl font-black mt-0.5"
            :class="
              resumen.kpis.asistenciaPct >=
              (resumen.politicas?.asistenciaMinPct ?? 70)
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            "
          >
            {{ resumen.kpis.asistenciaPct }}%
          </p>
          <p class="text-xs text-gray-400 mt-1">
            {{
              resumen.asistencias.presentes + resumen.asistencias.justificados
            }}
            de {{ resumen.asistencias.total }} días
          </p>
        </div>
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-4 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Promedio
          </p>
          <p
            class="text-xl font-black mt-0.5"
            :class="
              resumen.kpis.promedioGeneral >=
              (resumen.politicas?.puntajeMinAprobacion ?? 51)
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            "
          >
            {{ resumen.kpis.promedioGeneral }}
          </p>
          <p class="text-xs text-gray-400 mt-1">
            Mín {{ resumen.politicas?.puntajeMinAprobacion ?? 51 }}
          </p>
        </div>
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-4 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Actividades
          </p>
          <p class="text-xl font-black mt-0.5 text-gray-900 dark:text-white">
            {{ resumen.kpis.actividadesCompletadas }}/{{
              resumen.kpis.actividadesEnTotal
            }}
          </p>
          <p class="text-xs text-gray-400 mt-1">completadas</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 order-3">
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden shadow-sm flex flex-col"
        >
          <div
            class="px-4 py-3 border-b border-gray-100 dark:border-[#222] flex items-center justify-between"
          >
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">
              Asistencias
            </h3>
            <span class="text-[11px] font-semibold text-gray-400"
              >{{ resumen.asistencias.registros.length }} registros</span
            >
          </div>
          <VChart :option="donutOption" autoresize class="w-full" style="height: 190px" />
          <div class="border-t border-gray-100 dark:border-[#222]"></div>
          <div
            v-if="resumen.asistencias.registros.length === 0"
            class="text-center py-10 text-sm text-gray-400"
          >
            Sin registros de asistencia
          </div>
          <div v-else class="overflow-x-auto flex-1" :class="{ 'min-h-[410px]': resumen.asistencias.registros.length > rowsPerPage }">
            <table class="w-full text-sm">
              <thead>
                <tr
                  class="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-[#222] bg-gray-50 dark:bg-[#1a1a1a]"
                >
                  <th class="px-4 py-2">Fecha</th>
                  <th class="px-4 py-2">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50 dark:divide-[#222]">
                <tr
                  v-for="a in asistenciasPaginadas"
                  :key="a.id"
                  class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  <td
                    class="px-4 py-2 text-gray-700 dark:text-gray-300 font-medium"
                  >
                    {{ new Date(a.fecha).toLocaleDateString("es-BO") }}
                  </td>
                  <td class="px-4 py-2">
                    <span
                      class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
                      :class="ESTADO_COLOR[a.estadoAsistencia] || ''"
                    >
                      {{
                        ESTADO_LABEL[a.estadoAsistencia] || a.estadoAsistencia
                      }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <PaginationBar
            :total="resumen.asistencias.registros.length"
            :page="pageAsistencias"
            :rows-per-page="rowsPerPage"
            @update:page="pageAsistencias = $event"
          />
        </div>

        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden shadow-sm flex flex-col"
        >
          <div
            class="px-4 py-3 border-b border-gray-100 dark:border-[#222] flex items-center justify-between"
          >
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">
              Calificaciones
            </h3>
            <span class="text-[11px] font-semibold text-gray-400"
              >{{ resumen.calificaciones.actividades.length }} actividades</span
            >
          </div>
          <div
            v-if="resumen.calificaciones.actividades.length === 0"
            class="text-center py-10 text-sm text-gray-400"
          >
            Sin actividades registradas
          </div>
          <div v-else class="overflow-x-auto flex-1" :class="{ 'min-h-[410px]': resumen.calificaciones.actividades.length > rowsPerPage }">
            <table class="w-full text-sm">
              <thead>
                <tr
                  class="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-[#222] bg-gray-50 dark:bg-[#1a1a1a]"
                >
                  <th class="px-4 py-2">Actividad</th>
                  <th class="px-4 py-2">Tipo</th>
                  <th class="px-4 py-2">Peso</th>
                  <th class="px-4 py-2">Puntaje</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50 dark:divide-[#222]">
                <tr
                  v-for="a in calificacionesPaginadas"
                  :key="a.actividadId"
                  class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  <td
                    class="px-4 py-2 text-gray-700 dark:text-gray-300 font-medium max-w-55"
                  >
                    <span class="block truncate" :title="a.titulo">{{
                      a.titulo
                    }}</span>
                  </td>
                  <td class="px-4 py-2">
                    <span class="text-gray-500">{{ a.tipo }}</span>
                  </td>
                  <td class="px-4 py-2 text-gray-500">
                    {{ a.pesoPct != null ? `${a.pesoPct}%` : "—" }}
                  </td>
                  <td class="px-4 py-2">
                    <div
                      v-if="a.publicada"
                      class="flex items-center gap-2"
                    >
                      <div
                        class="w-20 h-1.5 rounded-full bg-gray-100 dark:bg-[#222] overflow-hidden shrink-0"
                      >
                        <div
                          class="h-full rounded-full"
                          :class="
                            a.puntaje >=
                            (resumen.politicas?.puntajeMinAprobacion ?? 51)
                              ? 'bg-primary-600'
                              : 'bg-red-500'
                          "
                          :style="{ width: `${Math.min(100, a.puntaje)}%` }"
                        ></div>
                      </div>
                      <span
                        class="text-xs font-bold w-8"
                        :class="
                          a.puntaje >=
                          (resumen.politicas?.puntajeMinAprobacion ?? 51)
                            ? 'text-gray-700 dark:text-gray-200'
                            : 'text-red-600 dark:text-red-400'
                        "
                        >{{ a.puntaje.toFixed(0) }}</span
                      >
                    </div>
                    <span v-else class="text-xs italic text-gray-400">S/C</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <PaginationBar
            :total="resumen.calificaciones.actividades.length"
            :page="pageCalificaciones"
            :rows-per-page="rowsPerPage"
            @update:page="pageCalificaciones = $event"
          />
        </div>
      </div>
    </div>

    <div v-else class="text-center py-20">
      <div
        class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4"
      >
        <Users class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">
        Estudiante no encontrado
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">
        No se pudieron cargar los datos del estudiante.
      </p>
      <Button
        label="Volver"
        icon="pi pi-arrow-left"
        @click="router.push(`/docente/cursos/${paraleloId}`)"
        class="!mt-4 !bg-[var(--p-primary-700)] !text-white !border-none"
      />
    </div>
  </div>
</template>

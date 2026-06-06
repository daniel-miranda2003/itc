<script setup lang="ts">
import { onMounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { docentePanelService } from "@/modules/docente-panel/services/docentePanelService";
import { useDocentePanel } from "@/modules/docente-panel/composables/useDocentePanel";
import Skeleton from "primevue/skeleton";
import Button from "primevue/button";
import type { EstudianteResumenInfo } from "@/modules/docente-panel/types";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart, BarChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";
import {
  ChevronLeft,
  Mail,
  Phone,
  GraduationCap,
  BarChart3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
} from "lucide-vue-next";

use([
  CanvasRenderer,
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

const route = useRoute();
const router = useRouter();
const { detalleParalelo, fetchEstudiantesDeParalelo } = useDocentePanel();
const paraleloId = route.params.paraleloId as string;
const estudianteId = route.params.estudianteId as string;

const resumen = ref<EstudianteResumenInfo | null>(null);
const loading = ref(false);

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
  return {
    tooltip: { trigger: "item" as const },
    legend: {
      bottom: 0,
      textStyle: { fontSize: 11, fontWeight: "bold" as const },
    },
    color: ["#16a34a", "#dc2626", "#627d98", "#eab308"],
    series: [
      {
        type: "pie" as const,
        radius: ["50%", "70%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6 },
        label: {
          show: true,
          formatter: (p: { name: string; percent: number }) =>
            `${p.name}\n${p.percent.toFixed(1)}%`,
          fontSize: 11,
          fontWeight: "bold" as const,
          color: "#6b7280",
        },
        emphasis: {
          label: { show: true, fontSize: 13, fontWeight: "bold" as const },
        },
        labelLine: { length: 8, length2: 8, smooth: true },
        data: [
          { value: r?.asistencias.presentes || 0, name: "Presentes" },
          { value: r?.asistencias.ausentes || 0, name: "Ausentes" },
          { value: r?.asistencias.justificados || 0, name: "Justificados" },
          { value: tardes, name: "Tardes" },
        ],
      },
    ],
  };
});

const barOption = computed(() => {
  const acts = resumen.value?.calificaciones.actividades || [];
  return {
    tooltip: { trigger: "axis" as const },
    grid: { left: 50, right: 20, bottom: 50, top: 20 },
    xAxis: {
      type: "category" as const,
      data: acts.map((a) => a.titulo),
      axisLabel: {
        fontSize: 10,
        fontWeight: "bold" as const,
        interval: 0,
        rotate: acts.length > 4 ? 20 : 0,
      },
    },
    yAxis: {
      type: "value" as const,
      min: 0,
      max: 100,
      axisLabel: { fontSize: 10 },
    },
    color: ["#4f46e5"],
    series: [
      {
        type: "bar" as const,
        data: acts.map((a) => ({
          value: a.puntaje,
          itemStyle: {
            borderRadius: [4, 4, 0, 0] as [number, number, number, number],
            color:
              a.puntaje >=
              (resumen.value?.politicas?.puntajeMinAprobacion ?? 51)
                ? "#4f46e5"
                : "#dc2626",
          },
        })),
        barMaxWidth: 48,
      },
    ],
  };
});

const estudiante = computed(() => resumen.value?.estudiante ?? null);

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
    <!-- Breadcrumb -->
    <div
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5"
    >
      <div
        class="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500 mb-3 pb-3 border-b border-gray-100 dark:border-[#222]"
      >
        <button
          @click="router.push('/docente-panel/inicio')"
          class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
        >
          Docente Panel
        </button>
        <ChevronLeft class="w-3 h-3 rotate-180 shrink-0" />
        <button
          @click="router.push('/docente-panel/cursos')"
          class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
        >
          Mis Cursos
        </button>
        <ChevronLeft class="w-3 h-3 rotate-180 shrink-0" />
        <button
          @click="router.push(`/docente-panel/cursos/${paraleloId}`)"
          class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
        >
          {{ detalleParalelo?.paraleloNombre || "Paralelo" }}
        </button>
        <ChevronLeft class="w-3 h-3 rotate-180 shrink-0" />
        <span class="text-gray-900 dark:text-white font-semibold truncate">{{
          estudiante
            ? `${estudiante.apellido} ${estudiante.segundoApellido || ""}, ${estudiante.nombre}`
            : "Estudiante"
        }}</span>
      </div>
      <div class="flex items-center gap-3"></div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-5">
      <div class="flex items-center gap-4">
        <Skeleton shape="circle" size="3.5rem" />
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

    <!-- Content -->
    <div v-else-if="resumen" class="space-y-6">
      <!-- Header -->
      <div
        class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-6"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-16 h-16 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-black text-xl shrink-0 shadow-lg"
          >
            {{ (resumen.estudiante.nombre?.charAt(0) || "").toUpperCase()
            }}{{ (resumen.estudiante.apellido?.charAt(0) || "").toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <h1 class="text-2xl font-black text-gray-900 dark:text-white">
              {{ resumen.estudiante.nombre }} {{ resumen.estudiante.apellido }}
              {{ resumen.estudiante.segundoApellido }}
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {{
                resumen.estudiante.ci
                  ? `Carnet de Identidad: ${resumen.estudiante.ci}`
                  : "Sin Carnet de Identidad"
              }}
            </p>
            <p
              v-if="detalleParalelo"
              class="text-xs text-gray-400 mt-1 flex items-center gap-1.5"
            >
              <GraduationCap class="w-3.5 h-3.5 shrink-0" />
              {{ detalleParalelo.cursoNombre }} -
              {{ detalleParalelo.paraleloNombre }}
              <span class="text-gray-300 mx-1">·</span>
              <Users class="w-3.5 h-3.5 shrink-0" />
              {{ detalleParalelo.estudiantesCount }} estudiantes
            </p>
          </div>
          <div
            v-if="resumen.estudiante.correo || resumen.estudiante.telefono"
            class="hidden sm:block text-right text-xs text-gray-400 shrink-0"
          >
            <div
              v-if="resumen.estudiante.correo"
              class="flex items-center gap-1 justify-end"
            >
              <Mail class="w-3 h-3" />{{ resumen.estudiante.correo }}
            </div>
            <div
              v-if="resumen.estudiante.telefono"
              class="flex items-center gap-1 justify-end mt-0.5"
            >
              <Phone class="w-3 h-3" />{{ resumen.estudiante.telefono }}
            </div>
          </div>
        </div>
      </div>

      <!-- KPIs row -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Asistencia
          </p>
          <p
            class="text-3xl font-black mt-1.5"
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
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Promedio
          </p>
          <p
            class="text-3xl font-black mt-1.5"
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
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Estado
          </p>
          <div class="mt-1.5">
            <span
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold"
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
              <component
                :is="
                  resumen.kpis.estadoGeneral === 'APROBADO'
                    ? CheckCircle2
                    : resumen.kpis.estadoGeneral === 'REPROBADO'
                      ? XCircle
                      : AlertTriangle
                "
                class="w-4 h-4"
              />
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
        </div>
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <p
            class="text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            Actividades
          </p>
          <p class="text-3xl font-black mt-1.5 text-gray-900 dark:text-white">
            {{ resumen.kpis.actividadesCompletadas }}/{{
              resumen.kpis.actividadesEnTotal
            }}
          </p>
          <p class="text-xs text-gray-400 mt-1">completadas</p>
        </div>
      </div>

      <!-- Charts row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <h3
            class="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"
          >
            <BarChart3 class="w-4 h-4 text-primary-600 dark:text-primary-400" />
            Distribución de Asistencia
          </h3>
          <VChart :option="donutOption" autoresize style="height: 260px" />
        </div>
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
        >
          <h3
            class="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"
          >
            <GraduationCap
              class="w-4 h-4 text-primary-600 dark:text-primary-400"
            />
            Calificaciones por Actividad
          </h3>
          <VChart :option="barOption" autoresize style="height: 260px" />
        </div>
      </div>

      <!-- Tables -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <!-- Attendance Table -->
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden shadow-sm"
        >
          <div
            class="px-5 py-4 border-b border-gray-100 dark:border-[#222] flex items-center justify-between"
          >
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">
              Asistencias
            </h3>
            <span class="text-[11px] font-semibold text-gray-400"
              >{{ resumen.asistencias.registros.length }} registros</span
            >
          </div>
          <div
            v-if="resumen.asistencias.registros.length === 0"
            class="text-center py-10 text-sm text-gray-400"
          >
            Sin registros de asistencia
          </div>
          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr
                  class="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-[#222] bg-gray-50 dark:bg-[#1a1a1a]"
                >
                  <th class="px-5 py-3">Fecha</th>
                  <th class="px-5 py-3">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50 dark:divide-[#222]">
                <tr
                  v-for="a in resumen.asistencias.registros"
                  :key="a.id"
                  class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  <td
                    class="px-5 py-3 text-gray-700 dark:text-gray-300 font-medium"
                  >
                    {{ new Date(a.fecha).toLocaleDateString("es-EC") }}
                  </td>
                  <td class="px-5 py-3">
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
        </div>

        <!-- Grades Table -->
        <div
          class="rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden shadow-sm"
        >
          <div
            class="px-5 py-4 border-b border-gray-100 dark:border-[#222] flex items-center justify-between"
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
          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr
                  class="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-[#222] bg-gray-50 dark:bg-[#1a1a1a]"
                >
                  <th class="px-5 py-3">Actividad</th>
                  <th class="px-5 py-3">Tipo</th>
                  <th class="px-5 py-3">Peso</th>
                  <th class="px-5 py-3 text-center">Puntaje</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50 dark:divide-[#222]">
                <tr
                  v-for="a in resumen.calificaciones.actividades"
                  :key="a.actividadId"
                  class="hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  <td
                    class="px-5 py-3 text-gray-700 dark:text-gray-300 font-medium"
                  >
                    {{ a.titulo }}
                  </td>
                  <td class="px-5 py-3">
                    <span class="text-gray-500">{{ a.tipo }}</span>
                  </td>
                  <td class="px-5 py-3 text-gray-500">
                    {{ a.pesoPct != null ? `${a.pesoPct}%` : "—" }}
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span
                      v-if="a.puntaje > 0"
                      class="font-bold"
                      :class="
                        resumen.politicas &&
                        a.puntaje >= resumen.politicas.puntajeMinAprobacion
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      "
                      >{{ a.puntaje.toFixed(1) }}</span
                    >
                    <span v-else class="italic text-gray-400"
                      >No calificado</span
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Mobile contact info -->
      <div
        v-if="resumen.estudiante.correo || resumen.estudiante.telefono"
        class="sm:hidden rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5 shadow-sm"
      >
        <p
          class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3"
        >
          Contacto
        </p>
        <div class="space-y-2 text-sm">
          <div
            v-if="resumen.estudiante.correo"
            class="flex items-center gap-2 text-gray-600 dark:text-gray-300"
          >
            <Mail class="w-4 h-4 shrink-0" />{{ resumen.estudiante.correo }}
          </div>
          <div
            v-if="resumen.estudiante.telefono"
            class="flex items-center gap-2 text-gray-600 dark:text-gray-300"
          >
            <Phone class="w-4 h-4 shrink-0" />{{ resumen.estudiante.telefono }}
          </div>
        </div>
      </div>
    </div>

    <!-- Error -->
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
        @click="router.push(`/docente-panel/cursos/${paraleloId}`)"
        class="!mt-4 !bg-[var(--p-primary-700)] !text-white !border-none"
      />
    </div>
  </div>
</template>

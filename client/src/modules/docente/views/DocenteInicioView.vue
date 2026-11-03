<script setup lang="ts">
import { onMounted, ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { docentePanelService } from "@/modules/docente/services/docentePanelService";
import type { DashboardInfo } from "@/modules/docente/types";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart, BarChart, LineChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";
import Skeleton from "primevue/skeleton";
import {
  BookOpen,
  Calendar,
  ClipboardList,
  GraduationCap,
  ChevronRight,
  Users,
  Clock,
  FileText,
  Eye,
  TrendingUp,
  ArrowRight,
  School,
  LayoutGrid,
  ChartPie,
} from "lucide-vue-next";

use([
  CanvasRenderer,
  PieChart,
  BarChart,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

const router = useRouter();
const authStore = useAuthStore();
const user = computed(() => authStore.currentUser);

const loading = ref(true);
const dashboard = ref<DashboardInfo | null>(null);

const TIPO_LABEL: Record<string, string> = {
  EXAMEN: "Examen",
  PRACTICA: "Práctica",
  TAREA: "Tarea",
  PROYECTO: "Proyecto",
  OTRO: "Otro",
};

const shortcuts = [
  {
    label: "Cursos",
    description: "Gestiona tus paralelos y contenidos",
    icon: BookOpen,
    route: "/docente/cursos",
  },
  {
    label: "Horarios",
    description: "Consulta tu horario semanal",
    icon: Calendar,
    route: "/docente/horario",
  },
  {
    label: "Asistencias",
    description: "Toma y revisa asistencias",
    icon: ClipboardList,
    route: "/docente/asistencias",
  },
  {
    label: "Calificaciones",
    description: "Administra notas y actividades",
    icon: GraduationCap,
    route: "/docente/calificaciones",
  },
];

async function loadDashboard() {
  loading.value = true;
  try {
    const res = await docentePanelService.dashboard();
    if (res?.success) dashboard.value = res.data;
  } catch {
  } finally {
    loading.value = false;
  }
}

const paralelosChartOption = computed(() => {
  if (!dashboard.value) return {};
  const items = dashboard.value.paralelos;
  return {
    tooltip: {
      trigger: "axis" as const,
      axisPointer: { type: "shadow" as const },
    },
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "category" as const,
      data: items.map((p) => p.nombre),
      axisLabel: { fontSize: 11 },
    },
    yAxis: { type: "value" as const, minInterval: 1 },
    series: [
      {
        type: "bar" as const,
        data: items.map((p) => p.estudiantesCount),
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#102a43" },
              { offset: 1, color: "#334e68" },
            ],
          },
        },
        barWidth: 28,
      },
    ],
  };
});

const actividadTipoChartOption = computed(() => {
  if (!dashboard.value) return {};
  const data = dashboard.value.actividadCountPorTipo;
  const COLORS: Record<string, string> = {
    EXAMEN: "#334e68",
    PRACTICA: "#486581",
    TAREA: "#627d98",
    PROYECTO: "#829ab1",
    OTRO: "#9fb3c8",
  };
  return {
    tooltip: { trigger: "item" as const, formatter: "{b}: {c} ({d}%)" },
    series: [
      {
        type: "pie" as const,
        radius: ["45%", "70%"],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: "transparent" },
        label: {
          show: true,
          formatter: "{b}",
          fontSize: 12,
          fontWeight: "bold",
          textShadowBlur: 0,
          textShadowColor: "transparent",
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 13,
            fontWeight: "bold" as const,
            textShadowBlur: 0,
            textShadowColor: "transparent",
          },
        },
        data: data.map((d) => ({
          value: d.count,
          name: TIPO_LABEL[d.tipo] || d.tipo,
          itemStyle: { color: COLORS[d.tipo] || "#9fb3c8" },
        })),
      },
    ],
  };
});

const navigateTo = (route: string) => router.push(route);

function formatearHora(h: string) {
  if (!h) return "";
  const [hh, mm] = h.split(":");
  return `${hh}:${mm}`;
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

onMounted(loadDashboard);
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-4">
    <template v-if="loading">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Skeleton v-for="i in 5" :key="i" height="84px" borderRadius="16px" />
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton height="250px" borderRadius="16px" />
        <Skeleton height="250px" borderRadius="16px" />
      </div>
      <Skeleton height="230px" borderRadius="16px" />
    </template>

    <template v-else>
      <div
        class="relative overflow-hidden rounded-2xl bg-[var(--p-primary-900)] px-5 py-4 lg:px-6"
      >
        <div
          class="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <h1 class="text-2xl font-black text-white">
              Bienvenido, {{ user?.nombreUsuario?.split(" ")[0] || "Docente" }}
            </h1>
            <p class="text-white/70 text-sm mt-1">
              {{ dashboard?.paralelosCount || 0 }} paralelos &middot;
              {{ dashboard?.estudiantesCount || 0 }} estudiantes
            </p>
          </div>
          <p class="text-white/70 text-xs font-semibold capitalize shrink-0">
            {{
              new Date().toLocaleDateString("es-BO", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })
            }}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-4"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <School class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p class="text-xl font-black text-gray-900 dark:text-white">
                {{ dashboard?.paralelosCount || 0 }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Paralelos</p>
            </div>
          </div>
        </div>
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-4"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <Users class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p class="text-xl font-black text-gray-900 dark:text-white">
                {{ dashboard?.estudiantesCount || 0 }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Estudiantes
              </p>
            </div>
          </div>
        </div>
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-4"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <Clock class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p class="text-xl font-black text-gray-900 dark:text-white">
                {{ dashboard?.horarioHoy.length || 0 }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Clases Hoy</p>
            </div>
          </div>
        </div>
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-4"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <FileText
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <div>
              <p class="text-xl font-black text-gray-900 dark:text-white">
                {{ dashboard?.proximasActividades.length || 0 }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Próximas</p>
            </div>
          </div>
        </div>
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-4"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <TrendingUp
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <div>
              <p class="text-xl font-black text-gray-900 dark:text-white">
                {{ dashboard?.totalActividadesPublicadas || 0 }}/{{
                  dashboard?.totalActividades || 0
                }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Publicadas</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-5"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-5">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <LayoutGrid
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <div>
              <h3 class="font-bold text-gray-900 dark:text-white">
                Estudiantes por Paralelo
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Cantidad de estudiantes matriculados
              </p>
            </div>
          </div>
          <div v-if="dashboard?.paralelos.length" style="height: 220px">
            <VChart
              :option="paralelosChartOption"
              autoresize
              style="height: 100%"
            />
          </div>
          <div
            v-else
            class="flex items-center justify-center h-64 text-sm text-gray-400"
          >
            No hay paralelos asignados
          </div>
        </div>

        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] p-6"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-5">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <ChartPie
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <div>
              <h3 class="font-bold text-gray-900 dark:text-white">
                Actividades por Tipo
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Distribución de actividades académicas
              </p>
            </div>
          </div>
          <div
            v-if="dashboard?.actividadCountPorTipo.length"
            style="height: 220px"
          >
            <VChart
              :option="actividadTipoChartOption"
              autoresize
              style="height: 100%"
            />
          </div>
          <div
            v-else
            class="flex items-center justify-center h-64 text-sm text-gray-400"
          >
            Sin actividades registradas
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] overflow-hidden"
          style="background: var(--color-background-primary)"
        >
          <div
            class="p-5 border-b border-gray-100 dark:border-[#262626] flex items-center gap-3"
          >
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <Clock class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 class="font-bold text-gray-900 dark:text-white">
                Clases de Hoy
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{
                  new Date().toLocaleDateString("es-BO", { weekday: "long" })
                }}
              </p>
            </div>
          </div>
          <div class="p-4">
            <div v-if="dashboard?.horarioHoy.length" class="space-y-3">
              <div
                v-for="(cls, i) in dashboard.horarioHoy"
                :key="i"
                class="flex items-center gap-4 p-3 rounded-xl"
                style="background: var(--color-background-secondary)"
              >
                <div class="w-14 text-center">
                  <p class="text-sm font-bold text-gray-900 dark:text-white">
                    {{ formatearHora(cls.horaInicio) }}
                  </p>
                  <p class="text-[10px] text-gray-400">
                    {{ formatearHora(cls.horaFin) }}
                  </p>
                </div>
                <div
                  class="w-0.5 h-10 bg-primary-300 dark:bg-primary-700 rounded-full"
                />
                <div class="flex-1 min-w-0">
                  <p
                    class="text-sm font-semibold text-gray-900 dark:text-white truncate"
                  >
                    {{ cls.paraleloNombre }}
                  </p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {{ cls.aulaNombre || cls.aulaCodigo }}
                  </p>
                </div>
                <span
                  class="shrink-0 px-2.5 py-1 text-[10px] font-semibold rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300"
                >
                  {{ cls.cursoNombre || "Curso" }}
                </span>
              </div>
            </div>
            <div
              v-else
              class="flex flex-col items-center justify-center py-10 text-center"
            >
              <div
                class="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                style="background: var(--color-background-secondary)"
              >
                <Calendar class="w-6 h-6 text-gray-300 dark:text-gray-600" />
              </div>
              <p class="text-sm font-semibold text-gray-500 dark:text-gray-400">
                Sin clases hoy
              </p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">
                No hay clases programadas
              </p>
            </div>
          </div>
        </div>

        <div
          class="rounded-2xl border border-gray-100 dark:border-[#262626] overflow-hidden"
          style="background: var(--color-background-primary)"
        >
          <div
            class="p-5 border-b border-gray-100 dark:border-[#262626] flex items-center gap-3"
          >
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <FileText
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <div>
              <h3 class="font-bold text-gray-900 dark:text-white">
                Próximas Actividades
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Fechas de entrega próximas
              </p>
            </div>
          </div>
          <div class="p-4">
            <div v-if="dashboard?.proximasActividades.length" class="space-y-2">
              <div
                v-for="act in dashboard.proximasActividades"
                :key="act.id"
                class="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                @click="navigateTo(`/docente/calificaciones`)"
              >
                <div
                  class="w-11 h-11 rounded-xl flex items-center justify-center bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 text-primary-700 dark:text-primary-300 text-xs font-bold shrink-0"
                >
                  {{ act.titulo.charAt(0) }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span
                      class="text-sm font-semibold text-gray-900 dark:text-white truncate"
                      >{{ act.titulo }}</span
                    >
                    <span
                      class="shrink-0 px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400"
                    >
                      {{ TIPO_LABEL[act.tipo] || act.tipo }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {{ act.paraleloNombre }}
                    <span class="mx-1">&middot;</span>
                    <span
                      :class="
                        daysUntil(act.fechaEntrega) <= 3
                          ? 'text-red-500 font-semibold'
                          : daysUntil(act.fechaEntrega) <= 7
                            ? 'text-amber-500 font-semibold'
                            : ''
                      "
                    >
                      {{
                        new Date(act.fechaEntrega).toLocaleDateString("es-BO", {
                          day: "numeric",
                          month: "long",
                        })
                      }}
                      <template v-if="daysUntil(act.fechaEntrega) > 0"
                        >({{ daysUntil(act.fechaEntrega) }} días)</template
                      >
                      <template v-else-if="daysUntil(act.fechaEntrega) === 0"
                        >(Hoy)</template
                      >
                      <template v-else>(Vencido)</template>
                    </span>
                  </p>
                </div>
                <ChevronRight
                  class="w-4 h-4 text-gray-300 dark:text-gray-600 shrink-0"
                />
              </div>
            </div>
            <div
              v-else
              class="flex flex-col items-center justify-center py-10 text-center"
            >
              <div
                class="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                style="background: var(--color-background-secondary)"
              >
                <Eye class="w-6 h-6 text-gray-300 dark:text-gray-600" />
              </div>
              <p class="text-sm font-semibold text-gray-500 dark:text-gray-400">
                Sin actividades próximas
              </p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">
                No hay fechas de entrega pendientes
              </p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2
          class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"
        >
          <ArrowRight class="w-5 h-5 text-[var(--p-primary-700)]" />
          Acceso rápido
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="item in shortcuts"
            :key="item.label"
            @click="navigateTo(item.route)"
            class="group relative overflow-hidden rounded-2xl border border-gray-100 dark:border-[#262626] p-4 cursor-pointer hover:border-gray-200 dark:hover:border-[#333] hover:shadow-md transition-all duration-200"
            style="background: var(--color-background-primary)"
          >
            <div class="flex items-center gap-4">
              <div
                class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center shrink-0"
              >
                <component
                  :is="item.icon"
                  class="w-5 h-5 text-primary-600 dark:text-primary-400"
                />
              </div>
              <div class="flex-1 min-w-0">
                <h3
                  class="font-bold text-gray-900 dark:text-white group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors"
                >
                  {{ item.label }}
                </h3>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {{ item.description }}
                </p>
              </div>
              <ChevronRight
                class="w-4 h-4 text-gray-300 dark:text-gray-500 group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors shrink-0"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

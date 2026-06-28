<script setup lang="ts">
import { onMounted, ref, computed, onUnmounted } from "vue";
import {
  IconUsers,
  IconCalendarCheck,
  IconChartHistogram,
  IconAlertTriangle,
  IconUserPlus,
  IconBuilding,
  IconPercentage,
  IconClock,
} from "@tabler/icons-vue";
import Skeleton from "primevue/skeleton";
import Button from "primevue/button";
import { useDashboard } from "@/features/dashboard/composables/useDashboard";
import KpiCard from "@/features/dashboard/components/KpiCard.vue";
import PeriodoSelector from "@/features/dashboard/components/PeriodoSelector.vue";
import AsistenciaChart from "@/features/dashboard/components/AsistenciaChart.vue";
import DistribucionRiesgoChart from "@/features/dashboard/components/DistribucionRiesgoChart.vue";
import RendimientoChart from "@/features/dashboard/components/RendimientoChart.vue";
import MatriculaChart from "@/features/dashboard/components/MatriculaChart.vue";
import AlertaDesercionWidget from "@/features/dashboard/components/AlertaDesercionWidget.vue";
import ActividadRecienteWidget from "@/features/dashboard/components/ActividadRecienteWidget.vue";
const {
  periodos,
  periodoSeleccionado,
  kpis,
  datosAsistencia,
  datosRiesgo,
  datosRendimiento,
  datosMatriculas,
  alertasDesercion,
  actividadReciente,
  cargando,
  error,
  ahora,
  cargarPeriodos,
  cargarDashboard,
} = useDashboard();

const periodoActualNombre = computed(
  () =>
    periodos.value.find((p) => p.id === periodoSeleccionado.value)?.nombre ||
    null,
);

const ahoraReloj = ref(Date.now());
let intervaloReloj: ReturnType<typeof setInterval> | null = null;

const fechaFormateada = computed(() =>
  new Intl.DateTimeFormat("es-BO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(ahoraReloj.value),
);

const horaFormateada = computed(() =>
  new Intl.DateTimeFormat("es-BO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(ahoraReloj.value),
);

onMounted(() => {
  cargarPeriodos();
  intervaloReloj = setInterval(() => {
    ahoraReloj.value = Date.now();
  }, 1000);
});

onUnmounted(() => {
  if (intervaloReloj) clearInterval(intervaloReloj);
});
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-700">
    <!-- Header -->
    <div
      class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div>
        <div class="flex items-center gap-3">
          <h1
            class="text-3xl font-bold text-[#000000f2] dark:text-white tracking-tight"
          >
            Dashboard
          </h1>
          <div
            class="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#2a2a2a] rounded-xl shadow-sm"
          >
            <div class="flex items-center gap-2 text-gray-400">
              <IconClock :size="14" class="shrink-0" />
              <span
                class="text-sm font-bold text-gray-900 dark:text-white tabular-nums leading-none"
                >{{ horaFormateada }}</span
              >
            </div>
            <span class="w-px h-4 bg-gray-200 dark:bg-[#2a2a2a]" />
            <div class="flex items-center gap-1.5">
              <span
                class="text-[9px] font-black uppercase tracking-widest text-gray-400"
                >Gestión</span
              >
              <span class="text-xs font-black text-gray-900 dark:text-white">{{
                periodoActualNombre || "—"
              }}</span>
            </div>
          </div>
        </div>
        <p
          class="text-[#615d59] dark:text-[#a39e98] mt-1 text-lg flex items-center gap-2"
        >
          <span>Panel de control académico</span>
          <span class="hidden sm:inline text-gray-300 dark:text-[#333]">·</span>
          <span class="hidden sm:inline text-sm font-medium text-gray-400">{{
            fechaFormateada
          }}</span>
        </p>
      </div>
      <div class="flex items-center gap-3">
        <div
          class="flex sm:hidden items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#2a2a2a] rounded-xl shadow-sm"
        >
          <IconClock :size="14" class="text-gray-400 shrink-0" />
          <span
            class="text-sm font-bold text-gray-900 dark:text-white tabular-nums leading-none"
            >{{ horaFormateada }}</span
          >
        </div>
        <PeriodoSelector v-model="periodoSeleccionado" :periodos="periodos" />
      </div>
    </div>
    <div
      v-if="error && !cargando"
      class="flex flex-col items-center justify-center gap-4 py-16"
    >
      <IconAlertTriangle :size="48" class="text-red-400" />
      <p class="text-lg text-[#615d59] dark:text-[#a39e98]">{{ error }}</p>
      <Button
        label="Reintentar"
        icon="pi pi-refresh"
        @click="cargarDashboard"
      />
    </div>

    <template v-else>
      <!-- KPI Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          titulo="Total Estudiantes"
          :valor="kpis?.totalEstudiantes ?? 0"
          :delta="kpis?.deltaEstudiantes"
          :cargando="cargando"
        >
          <template #icono>
            <IconUsers :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="Asistencia"
          :valor="kpis?.tasaAsistencia ?? 0"
          :delta="kpis?.deltaAsistencia"
          delta-etiqueta="vs. periodo anterior"
          :cargando="cargando"
        >
          <template #icono>
            <IconCalendarCheck :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="Aprobación"
          :valor="kpis?.tasaAprobacion ?? 0"
          :delta="kpis?.deltaAprobacion"
          delta-etiqueta="vs. periodo anterior"
          :cargando="cargando"
        >
          <template #icono>
            <IconPercentage :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="En Riesgo"
          :valor="kpis?.estudiantesEnRiesgo ?? 0"
          delta-etiqueta="requieren atención"
          :cargando="cargando"
        >
          <template #icono>
            <IconAlertTriangle :size="20" />
          </template>
        </KpiCard>
      </div>

      <!-- Second row: secondary KPIs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          titulo="Nuevas Matrículas"
          :valor="kpis?.nuevasMatriculas ?? 0"
          :cargando="cargando"
        >
          <template #icono>
            <IconUserPlus :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="Paralelos Activos"
          :valor="kpis?.paralelosActivos ?? 0"
          :cargando="cargando"
        >
          <template #icono>
            <IconBuilding :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="Promedio General"
          :valor="kpis?.promedioCalificaciones ?? 0"
          :cargando="cargando"
        >
          <template #icono>
            <IconChartHistogram :size="20" />
          </template>
        </KpiCard>

        <KpiCard
          titulo="Pendientes"
          :valor="kpis?.actividadesPendientes ?? 0"
          :cargando="cargando"
        >
          <template #icono>
            <IconClock :size="20" />
          </template>
        </KpiCard>
      </div>

      <!-- Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2 h-full">
          <Skeleton v-if="cargando" class="h-full w-full rounded-xl" />
          <AsistenciaChart v-else :datos="datosAsistencia" />
        </div>
        <div class="h-full">
          <Skeleton v-if="cargando" class="h-full w-full rounded-xl" />
          <DistribucionRiesgoChart v-else :datos="datosRiesgo" />
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="h-full">
          <div
            v-if="cargando"
            class="h-72 w-full rounded-xl skeleton-content"
          />
          <RendimientoChart v-else :datos="datosRendimiento" />
        </div>
        <div class="h-full">
          <div
            v-if="cargando"
            class="h-72 w-full rounded-xl skeleton-content"
          />
          <MatriculaChart v-else :datos="datosMatriculas" />
        </div>
      </div>

      <!-- Widgets Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="h-full">
          <Skeleton v-if="cargando" class="h-64 w-full rounded-xl" />
          <AlertaDesercionWidget
            v-else
            :alertas="alertasDesercion"
            :ahora="ahora"
          />
        </div>
        <div class="h-full">
          <Skeleton v-if="cargando" class="h-64 w-full rounded-xl" />
          <ActividadRecienteWidget
            v-else
            :eventos="actividadReciente"
            :ahora="ahora"
          />
        </div>
      </div>
    </template>
  </div>
</template>

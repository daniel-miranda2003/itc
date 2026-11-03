<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import Button from "primevue/button";
import Select from "primevue/select";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import { FileSearch, Play, RefreshCw, Zap } from "lucide-vue-next";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import type {
  CursoPrediccion,
  EstadisticasMotor,
  KpiData,
  MetricasMotor,
  ParaleloPrediccion,
  Periodo,
  PrediccionEstudiante,
  ProgramaPrediccion,
} from "@/features/dashboard/types/dashboard.types";
import ModelMetadataBar from "@/features/predicciones/components/ModelMetadataBar.vue";
import PrediccionesTable from "@/features/predicciones/components/PrediccionesTable.vue";
import DistribucionRiesgoChart from "@/features/predicciones/components/DistribucionRiesgoChart.vue";
import AnomalyScatterChart from "@/features/predicciones/components/AnomalyScatterChart.vue";
import ShapChart from "@/features/predicciones/components/ShapChart.vue";
import MetricasModelo from "@/features/predicciones/components/MetricasModelo.vue";
import IsolationForestExplicacion from "@/features/predicciones/components/IsolationForestExplicacion.vue";
import DiagnosticoEstudianteDrawer from "@/features/predicciones/components/DiagnosticoEstudianteDrawer.vue";
import { formatoFecha, NOMBRES_VARIABLES } from "@/features/predicciones/utils/riesgo";
import { exportarFichaIndividual, exportarReporteCritico } from "@/features/predicciones/utils/exportarDiagnosticos";

const toast = useToast();
const tabActivo = ref<"resumen" | "modelo" | "validacion">("resumen");
const cargando = ref(true);
const error = ref("");
const stats = ref<EstadisticasMotor | null>(null);
const metricas = ref<MetricasMotor | null>(null);
const kpis = ref<KpiData | null>(null);
const periodos = ref<Periodo[]>([]);
const periodoSeleccionado = ref("");
const programas = ref<ProgramaPrediccion[]>([]);
const programaSeleccionado = ref<ProgramaPrediccion | null>(null);
const cursos = ref<CursoPrediccion[]>([]);
const cursoSeleccionado = ref<CursoPrediccion | null>(null);
const paralelos = ref<ParaleloPrediccion[]>([]);
const paraleloSeleccionado = ref<ParaleloPrediccion | null>(null);
const infiriendo = ref(false);
const infiriendoMasivo = ref(false);
const prediccionesParalelo = ref<PrediccionEstudiante[]>([]);
const prediccionesCargadas = ref(false);
const cargandoPredicciones = ref(false);
const cargandoProgramas = ref(false);
const cargandoCursos = ref(false);
const cargandoParalelos = ref(false);
const drawerAbierto = ref(false);
const estudianteDrawer = ref<PrediccionEstudiante | null>(null);
const notificandoId = ref<string | null>(null);
const exportandoCritico = ref(false);
const exportandoIndividual = ref(false);

const ejecutando = computed(() => infiriendo.value || infiriendoMasivo.value);
const hayAlertas = computed(() => prediccionesParalelo.value.some((prediccion) => prediccion.alerta || prediccion.riesgo01 >= 0.4));
const contextoActual = computed(() => {
  const periodo = periodos.value.find((item) => item.id === periodoSeleccionado.value)?.nombre ?? "Gestión seleccionada";
  return [periodo, paraleloSeleccionado.value?.cursoNombre, paraleloSeleccionado.value?.nombre].filter(Boolean).join(" · ");
});

function mensajeError(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return error instanceof Error ? error.message : fallback;
}

async function cargarAnalitica() {
  const periodoId = periodoSeleccionado.value || undefined;
  const [statsRes, metricasRes, kpisRes] = await Promise.allSettled([
    dashboardService.estadisticas(periodoId),
    dashboardService.metricasModelo(),
    dashboardService.kpis(periodoId),
  ]);
  stats.value = statsRes.status === "fulfilled" && statsRes.value.success ? statsRes.value.data : null;
  metricas.value = metricasRes.status === "fulfilled" && metricasRes.value.success ? metricasRes.value.data : null;
  kpis.value = kpisRes.status === "fulfilled" && kpisRes.value.success ? kpisRes.value.data : null;
  if (statsRes.status === "rejected" && metricasRes.status === "rejected") {
    error.value = "No se pudo obtener la telemetría del motor predictivo";
  }
}

async function cargar() {
  cargando.value = true;
  error.value = "";
  try {
    const response = await dashboardService.listarPeriodos();
    periodos.value = response.success ? response.data : [];
    const activo = periodos.value.find((periodo) => periodo.esActual);
    periodoSeleccionado.value = activo?.id ?? periodos.value[0]?.id ?? "";
    await Promise.all([cargarAnalitica(), cargarProgramas(periodoSeleccionado.value)]);
  } catch (exception: unknown) {
    error.value = mensajeError(exception, "Error al cargar el módulo predictivo");
  } finally {
    cargando.value = false;
  }
}

async function cargarProgramas(periodoId: string) {
  if (!periodoId) return;
  cargandoProgramas.value = true;
  try {
    const response = await dashboardService.programasPrediccion(periodoId);
    programas.value = response.success ? response.data : [];
  } finally {
    cargandoProgramas.value = false;
  }
}

async function seleccionarPeriodo() {
  programaSeleccionado.value = null;
  cursoSeleccionado.value = null;
  paraleloSeleccionado.value = null;
  programas.value = [];
  cursos.value = [];
  paralelos.value = [];
  prediccionesParalelo.value = [];
  prediccionesCargadas.value = false;
  await Promise.all([cargarAnalitica(), cargarProgramas(periodoSeleccionado.value)]);
}

async function seleccionarPrograma(programa: ProgramaPrediccion | null) {
  programaSeleccionado.value = programa;
  cursoSeleccionado.value = null;
  paraleloSeleccionado.value = null;
  cursos.value = [];
  paralelos.value = [];
  prediccionesParalelo.value = [];
  prediccionesCargadas.value = false;
  if (!programa || !periodoSeleccionado.value) return;
  cargandoCursos.value = true;
  try {
    const response = await dashboardService.cursosPrediccion(periodoSeleccionado.value, programa.id);
    cursos.value = response.success ? response.data : [];
  } finally {
    cargandoCursos.value = false;
  }
}

async function seleccionarCurso(curso: CursoPrediccion | null) {
  cursoSeleccionado.value = curso;
  paraleloSeleccionado.value = null;
  paralelos.value = [];
  prediccionesParalelo.value = [];
  prediccionesCargadas.value = false;
  if (!curso) return;
  cargandoParalelos.value = true;
  try {
    const response = await dashboardService.paralelosPrediccion(curso.id);
    paralelos.value = response.success ? response.data : [];
  } finally {
    cargandoParalelos.value = false;
  }
}

async function cargarPredicciones() {
  if (!paraleloSeleccionado.value) return;
  cargandoPredicciones.value = true;
  try {
    const response = await dashboardService.prediccionesParalelo(paraleloSeleccionado.value.id);
    prediccionesParalelo.value = response.success ? response.data : [];
    if (estudianteDrawer.value) {
      estudianteDrawer.value = prediccionesParalelo.value.find((prediccion) => prediccion.id === estudianteDrawer.value?.id) ?? null;
      if (!estudianteDrawer.value) drawerAbierto.value = false;
    }
  } catch (exception: unknown) {
    toast.add({ severity: "error", summary: "Error", detail: mensajeError(exception, "No se pudieron cargar las predicciones"), life: 5000 });
  } finally {
    prediccionesCargadas.value = true;
    cargandoPredicciones.value = false;
  }
}

async function seleccionarParalelo(paralelo: ParaleloPrediccion | null) {
  paraleloSeleccionado.value = paralelo;
  prediccionesParalelo.value = [];
  prediccionesCargadas.value = false;
  if (paralelo) await cargarPredicciones();
}

async function inferir() {
  if (!paraleloSeleccionado.value) return;
  infiriendo.value = true;
  try {
    const response = await dashboardService.predecir(paraleloSeleccionado.value.id);
    toast.add({ severity: "success", summary: "Re-evaluación completada", detail: `${response.data?.totalPredicciones ?? 0} estudiantes evaluados correctamente`, life: 4000 });
    await Promise.all([cargarPredicciones(), cargarAnalitica()]);
  } catch (exception: unknown) {
    toast.add({ severity: "error", summary: "Error", detail: mensajeError(exception, "Error al ejecutar la inferencia"), life: 5000 });
  } finally {
    infiriendo.value = false;
  }
}

async function inferirMasivo() {
  if (!periodoSeleccionado.value) return;
  infiriendoMasivo.value = true;
  try {
    const response = await dashboardService.predecirMasivo(periodoSeleccionado.value);
    toast.add({
      severity: response.data?.errores ? "warn" : "success",
      summary: "Re-evaluación predictiva completada",
      detail: `${response.data?.totalPredicciones ?? 0} predicciones en ${response.data?.totalParalelos ?? 0} paralelos${response.data?.errores ? ` · ${response.data.errores} con error` : ""}`,
      life: 5000,
    });
    await Promise.all([cargarAnalitica(), cargarPredicciones()]);
  } catch (exception: unknown) {
    toast.add({ severity: "error", summary: "Error", detail: mensajeError(exception, "Error en la predicción masiva"), life: 5000 });
  } finally {
    infiriendoMasivo.value = false;
  }
}

async function reevaluar() {
  if (paraleloSeleccionado.value) await inferir();
  else await inferirMasivo();
}

function abrirDrawer(prediccion: PrediccionEstudiante) {
  estudianteDrawer.value = prediccion;
  drawerAbierto.value = true;
}

async function notificar(prediccion: PrediccionEstudiante) {
  notificandoId.value = prediccion.id;
  try {
    const response = await dashboardService.notificarPrediccion(prediccion.id);
    toast.add({
      severity: response.data.enviadoEn ? "success" : "info",
      summary: response.data.enviadoEn ? "Notificación móvil enviada" : "Alerta registrada en App",
      detail: response.data.enviadoEn ? "La intervención fue enviada al dispositivo del estudiante" : "El estudiante podrá consultar la alerta en su bandeja de la aplicación",
      life: 5000,
    });
    await cargarPredicciones();
  } catch (exception: unknown) {
    toast.add({ severity: "error", summary: "Error al notificar", detail: mensajeError(exception, "No se pudo despachar la alerta"), life: 5000 });
  } finally {
    notificandoId.value = null;
  }
}

async function exportarCriticos() {
  exportandoCritico.value = true;
  try {
    await exportarReporteCritico(prediccionesParalelo.value, contextoActual.value);
  } catch (exception: unknown) {
    toast.add({ severity: "warn", summary: "Exportación no disponible", detail: mensajeError(exception, "No se pudo generar el PDF"), life: 4000 });
  } finally {
    exportandoCritico.value = false;
  }
}

async function exportarIndividual(prediccion: PrediccionEstudiante) {
  exportandoIndividual.value = true;
  try {
    await exportarFichaIndividual(prediccion);
  } catch (exception: unknown) {
    toast.add({ severity: "error", summary: "Error", detail: mensajeError(exception, "No se pudo exportar la ficha"), life: 4000 });
  } finally {
    exportandoIndividual.value = false;
  }
}

onMounted(cargar);
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-700">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-5">
      <div>
        <h1 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Centro de alerta temprana</h1>
        <p class="mt-1 text-gray-500 dark:text-gray-400 font-medium">Anomalías, explicabilidad causal e intervención estudiantil en una sola vista.</p>
      </div>
      <Button label="Actualizar analítica" severity="secondary" outlined :loading="cargando" @click="cargarAnalitica" class="!rounded-xl !px-4 !py-2.5 !text-xs !font-semibold shrink-0">
        <template #icon><RefreshCw class="w-4 h-4 mr-2" /></template>
      </Button>
    </header>

    <ModelMetadataBar
      :metricas="metricas"
      :ejecutando="ejecutando"
      :exportando="exportandoCritico"
      :puede-ejecutar="Boolean(periodoSeleccionado) && !ejecutando"
      :hay-alertas="hayAlertas"
      @reevaluar="reevaluar"
      @exportar="exportarCriticos"
    />

    <section class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl p-5 shadow-sm">
      <div class="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-[#222] pb-3">
        <FileSearch class="w-4 h-4 text-gray-400" />
        <h2 class="text-xs font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">Alcance del análisis</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <label class="flex flex-col gap-2">
          <span class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Gestión académica</span>
          <Select v-model="periodoSeleccionado" :options="periodos" option-label="nombre" option-value="id" placeholder="Seleccionar gestión" class="w-full !rounded-xl" @update:model-value="seleccionarPeriodo" />
        </label>
        <label class="flex flex-col gap-2">
          <span class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Programa</span>
          <Select :model-value="programaSeleccionado" :options="programas" option-label="nombre" placeholder="Seleccionar programa" class="w-full !rounded-xl" :loading="cargandoProgramas" :disabled="!periodoSeleccionado" filter @update:model-value="seleccionarPrograma($event as ProgramaPrediccion | null)" />
        </label>
        <label class="flex flex-col gap-2">
          <span class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Curso</span>
          <Select :model-value="cursoSeleccionado" :options="cursos" option-label="nombre" placeholder="Seleccionar curso" class="w-full !rounded-xl" :loading="cargandoCursos" :disabled="!programaSeleccionado" filter @update:model-value="seleccionarCurso($event as CursoPrediccion | null)" />
        </label>
        <label class="flex flex-col gap-2">
          <span class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Paralelo</span>
          <Select :model-value="paraleloSeleccionado" :options="paralelos" option-label="nombre" placeholder="Seleccionar paralelo" class="w-full !rounded-xl" :loading="cargandoParalelos" :disabled="!cursoSeleccionado" filter @update:model-value="seleccionarParalelo($event as ParaleloPrediccion | null)" />
        </label>
      </div>
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-5 pt-4 border-t border-gray-100 dark:border-[#222]">
        <p class="text-xs text-gray-400">La re-evaluación usa el paralelo seleccionado; sin paralelo, procesa toda la gestión.</p>
        <div class="flex gap-2 w-full sm:w-auto">
          <Button :disabled="!periodoSeleccionado || ejecutando" :loading="infiriendoMasivo" label="Toda la gestión" severity="secondary" outlined @click="inferirMasivo" class="!rounded-xl !px-4 !py-2.5 !text-xs !font-semibold">
            <template #icon><Zap class="w-4 h-4 mr-2" /></template>
          </Button>
          <Button :disabled="!paraleloSeleccionado || ejecutando" :loading="infiriendo" @click="inferir" label="Ejecutar predicción" class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-semibold !text-xs !px-5 !py-2.5 !rounded-xl">
            <template #icon><Play class="w-4 h-4 mr-2" /></template>
          </Button>
        </div>
      </div>
    </section>

    <div v-if="cargandoPredicciones" class="grid grid-cols-1 gap-2">
      <Skeleton v-for="i in 3" :key="i" height="74px" borderRadius="12px" />
    </div>
    <PrediccionesTable
      v-else-if="prediccionesCargadas && prediccionesParalelo.length"
      :predicciones="prediccionesParalelo"
      :notificando-id="notificandoId"
      @detalle="abrirDrawer"
      @notificar="notificar"
    />
    <section v-else-if="prediccionesCargadas && paraleloSeleccionado" class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] px-6 py-10 text-center">
      <p class="text-sm font-medium text-gray-900 dark:text-white">Sin resultados para este paralelo</p>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Ejecute la predicción para generar el análisis y persistir las explicaciones SHAP.</p>
    </section>

    <div class="flex gap-6 border-b border-gray-200 dark:border-[#222]">
      <button
        v-for="tab in [{ key: 'resumen', label: 'Resumen' }, { key: 'modelo', label: 'Modelo' }, { key: 'validacion', label: 'Validación' }]"
        :key="tab.key"
        class="pb-3 text-sm transition-colors relative"
        :class="tabActivo === tab.key ? 'font-semibold text-gray-900 dark:text-white' : 'font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'"
        @click="tabActivo = tab.key as typeof tabActivo"
      >
        {{ tab.label }}
        <span v-if="tabActivo === tab.key" class="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 dark:bg-white rounded-full" />
      </button>
    </div>

    <div v-if="cargando" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-4"><Skeleton v-for="i in 4" :key="i" height="100px" borderRadius="12px" /></div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><Skeleton height="340px" borderRadius="12px" /><Skeleton height="340px" borderRadius="12px" /></div>
    </div>
    <div v-else-if="error" class="rounded-2xl border border-red-100 dark:border-red-500/20 bg-red-50/60 dark:bg-red-500/5 px-6 py-10 text-center text-sm text-red-600 dark:text-red-400">{{ error }}</div>

    <template v-else-if="tabActivo === 'resumen'">
      <dl class="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl shadow-sm overflow-hidden divide-x divide-gray-100 dark:divide-[#222]">
        <div class="px-5 py-4"><dt class="text-xs font-medium text-gray-500">Estudiantes analizados</dt><dd class="mt-1 text-2xl font-semibold tabular-nums text-gray-900 dark:text-white">{{ stats?.totalPredicciones ?? metricas?.totalPredicciones ?? 0 }}</dd></div>
        <div class="px-5 py-4"><dt class="text-xs font-medium text-gray-500">Alertas activas</dt><dd class="mt-1 text-2xl font-semibold tabular-nums text-red-600 dark:text-red-400">{{ metricas?.totalAlertas ?? 0 }}</dd></div>
        <div class="px-5 py-4 border-t lg:border-t-0 border-gray-100 dark:border-[#222]"><dt class="text-xs font-medium text-gray-500">En riesgo actualmente</dt><dd class="mt-1 text-2xl font-semibold tabular-nums text-gray-900 dark:text-white">{{ kpis?.estudiantesEnRiesgo ?? 0 }}</dd></div>
        <div class="px-5 py-4 border-t lg:border-t-0 border-gray-100 dark:border-[#222]"><dt class="text-xs font-medium text-gray-500">Asistencia global</dt><dd class="mt-1 text-2xl font-semibold tabular-nums text-gray-900 dark:text-white">{{ kpis?.tasaAsistencia ?? 0 }}<span class="text-sm font-medium text-gray-400">%</span></dd></div>
      </dl>
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <DistribucionRiesgoChart :stats="stats" :metricas="metricas" />
        <AnomalyScatterChart :predicciones="prediccionesParalelo" />
      </div>
    </template>

    <template v-else-if="tabActivo === 'modelo'">
      <ShapChart :stats="stats" />
      <IsolationForestExplicacion />
      <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm">
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Vector multidimensional de entrada</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Las 14 variables se imputan, estandarizan y explican individualmente con SHAP.</p>
        <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          <div v-for="(nombre, clave) in NOMBRES_VARIABLES" :key="clave" class="rounded-lg px-3 py-2 border border-gray-200 dark:border-[#222] bg-gray-50/60 dark:bg-white/[0.02]">
            <span class="block font-medium text-xs text-gray-900 dark:text-white">{{ nombre }}</span>
            <span class="font-mono text-[10px] text-gray-400">{{ clave }}</span>
          </div>
        </div>
      </section>
    </template>

    <template v-else>
      <MetricasModelo :metricas="metricas" />
      <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6 shadow-sm">
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Validación operativa de la corrida</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Trazabilidad técnica desde la inferencia hasta la sincronización persistente.</p>
        <dl class="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="rounded-xl bg-gray-50 dark:bg-white/[0.02] p-4"><dt class="text-[10px] uppercase tracking-wide text-gray-400">Versión</dt><dd class="mt-2 text-xs font-mono text-gray-800 dark:text-gray-100 break-all">{{ metricas?.modeloVersion ?? "—" }}</dd></div>
          <div class="rounded-xl bg-gray-50 dark:bg-white/[0.02] p-4"><dt class="text-[10px] uppercase tracking-wide text-gray-400">Duración</dt><dd class="mt-2 text-lg font-semibold tabular-nums text-gray-900 dark:text-white">{{ metricas?.duracionInferencia?.toFixed(2) ?? "—" }} <span class="text-xs font-normal text-gray-400">s</span></dd></div>
          <div class="rounded-xl bg-gray-50 dark:bg-white/[0.02] p-4"><dt class="text-[10px] uppercase tracking-wide text-gray-400">Última actualización</dt><dd class="mt-2 text-xs text-gray-800 dark:text-gray-100">{{ formatoFecha(metricas?.sincronizadoEn ?? null) }}</dd></div>
          <div class="rounded-xl bg-gray-50 dark:bg-white/[0.02] p-4"><dt class="text-[10px] uppercase tracking-wide text-gray-400">Cobertura SHAP</dt><dd class="mt-2 text-lg font-semibold tabular-nums text-gray-900 dark:text-white">{{ stats?.causasPrincipales.length ?? 0 }} <span class="text-xs font-normal text-gray-400">variables</span></dd></div>
        </dl>
      </section>
    </template>

    <DiagnosticoEstudianteDrawer
      :abierto="drawerAbierto"
      :estudiante="estudianteDrawer"
      :notificando="Boolean(estudianteDrawer && notificandoId === estudianteDrawer.id)"
      :exportando="exportandoIndividual"
      @cerrar="drawerAbierto = false"
      @notificar="notificar"
      @exportar="exportarIndividual"
    />
  </div>
</template>

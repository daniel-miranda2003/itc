<script setup lang="ts">
import { ref, watch, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useReporteGestion } from "@/modules/reportes/composables/useReporteGestion";
import { useExportReporte } from "@/modules/reportes/composables/useExportReporte";
import { CATALOGO_REPORTES } from "@/modules/reportes/types/reportes.types";
import type {
  TipoReporte,
  FilaMatriculado,
  FilaAsistencia,
  FilaCalificacion,
  FilaDocente,
} from "@/modules/reportes/types/reportes.types.ts";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Button from "primevue/button";
import BadgeEstado from "@/modules/reportes/components/BadgeEstado.vue";
import SkeletonTabla from "@/modules/reportes/components/SkeletonTabla.vue";
import ExportToolbar from "@/modules/reportes/components/ExportToolbar.vue";
import ExportModal from "@/modules/reportes/components/ExportModal.vue";
import type {
  PreviewColumna,
  PreviewFila,
} from "@/modules/reportes/components/ExportModal.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
import { Filter, FileText, RefreshCw, AlertTriangle } from "lucide-vue-next";

const { can } = usePermiso();
const route = useRoute();
const router = useRouter();

const tipoReporte = (route.params.tipo as string)
  .toUpperCase()
  .replace(/-/g, "_") as TipoReporte;

const infoReporte = computed(() => {
  return CATALOGO_REPORTES.find((r) => r.tipo === tipoReporte);
});

const {
  cargando,
  cargandoPeriodos,
  cargandoCursos,
  cargandoParalelos,
  error,
  periodos,
  cursos,
  paralelos,
  filtros,
  meta,
  datosMatriculados,
  datosAsistencia,
  datosCalificaciones,
  columnasActividades,
  datosDocentes,
  datosResumen,
  paginaActual,
  totalDatos,
  datosPaginados,
  hayDatos,
  cargarPeriodos,
  cargarCursos,
  cargarParalelos,
  generarReporte,
  limpiar,
} = useReporteGestion(tipoReporte);

const {
  exportandoPdf,
  exportandoExcel,
  exportandoWord,
  errorExport,
  exportarPdf,
  exportarExcel,
  exportarWord,
  descargar,
} = useExportReporte();

const errorValidacion = ref<string | null>(null);
const modalExportVisible = ref(false);
const modalFormato = ref<"PDF" | "Excel" | "Word" | null>(null);
const blobPendiente = ref<Blob | null>(null);
const urlDocumentoPendiente = ref<string | null>(null);
const nombrePendiente = ref("");
const previewColumnas = ref<PreviewColumna[]>([]);
const previewFilas = ref<PreviewFila[]>([]);

const ESTADOS_MATRICULA = [
  { label: "Todos", value: "todos" },
  { label: "Activo", value: "Activo" },
  { label: "Inactivo", value: "Inactivo" },
];

const fechaDesdeVal = ref<Date | null>(null);
const fechaHastaVal = ref<Date | null>(null);

onMounted(async () => {
  if (!infoReporte.value) {
    router.push("/reportes");
    return;
  }
  await cargarPeriodos();
});

watch(
  () => filtros.value.periodoId,
  async (newVal) => {
    if (newVal) {
      filtros.value.cursoId = "";
      filtros.value.paraleloId = "";
      cursos.value = [];
      paralelos.value = [];
      if (
        tipoReporte === "MATRICULADOS_POR_CURSO" ||
        tipoReporte === "ASISTENCIA_CONSOLIDADA" ||
        tipoReporte === "CALIFICACIONES_FINALES"
      ) {
        await cargarCursos();
      }
    }
  },
);

watch(
  () => filtros.value.cursoId,
  async (newVal) => {
    filtros.value.paraleloId = "";
    paralelos.value = [];
    if (newVal) {
      await cargarParalelos();
    }
  },
);

// Typecasted paginated data for template rows
const matriculadosPaginados = computed(() => {
  return datosPaginados.value as FilaMatriculado[];
});

const asistenciaPaginada = computed(() => {
  return datosPaginados.value as FilaAsistencia[];
});

const calificacionesPaginadas = computed(() => {
  return datosPaginados.value as FilaCalificacion[];
});

const docentesPaginados = computed(() => {
  return datosPaginados.value as FilaDocente[];
});

const columnasSkeleton = computed<string[]>(() => {
  const comunes = ["#", "CI", "Estudiante", "Curso", "Paralelo", "Estado"];
  switch (tipoReporte) {
    case "MATRICULADOS_POR_CURSO":
      return ["#", "CI", "Estudiante", "Curso", "Paralelo", "Resultado"];
    case "ASISTENCIA_CONSOLIDADA":
      return ["#", "CI", "Estudiante", "Clases", "% Asist.", "Estado"];
    case "CALIFICACIONES_FINALES":
      return ["#", "CI", "Estudiante", "Ponderado", "Estado"];
    case "DOCENTES_POR_PERIODO":
      return ["#", "CI", "Docente", "Especialidad", "Cursos", "Estudiantes"];
    default:
      return comunes;
  }
});

async function handleGenerar() {
  errorValidacion.value = null;

  if (!filtros.value.periodoId) {
    errorValidacion.value = "Debe seleccionar un período académico.";
    return;
  }

  if (
    tipoReporte === "ASISTENCIA_CONSOLIDADA" ||
    tipoReporte === "CALIFICACIONES_FINALES"
  ) {
    if (!filtros.value.paraleloId) {
      errorValidacion.value =
        "Debe seleccionar un paralelo para generar este reporte.";
      return;
    }
  }
  filtros.value.fechaDesde = fechaDesdeVal.value
    ? fechaDesdeVal.value.toISOString()
    : undefined;
  filtros.value.fechaHasta = fechaHastaVal.value
    ? fechaHastaVal.value.toISOString()
    : undefined;

  await generarReporte();
}

function handleLimpiar() {
  limpiar();
  errorValidacion.value = null;
  filtros.value.cursoId = "";
  filtros.value.paraleloId = "";
  filtros.value.estado = "todos";
  filtros.value.fechaDesde = "";
  filtros.value.fechaHasta = "";
  fechaDesdeVal.value = null;
  fechaHastaVal.value = null;
}

function obtenerDatos() {
  if (!meta.value) return null;
  switch (tipoReporte) {
    case "MATRICULADOS_POR_CURSO":
      return datosMatriculados.value;
    case "ASISTENCIA_CONSOLIDADA":
      return datosAsistencia.value;
    case "CALIFICACIONES_FINALES":
      return datosCalificaciones.value;
    case "DOCENTES_POR_PERIODO":
      return datosDocentes.value;
    default:
      return null;
  }
}

function construirPreview(): {
  columnas: PreviewColumna[];
  filas: PreviewFila[];
} {
  const data = obtenerDatos() as any[];
  if (!data || data.length === 0) return { columnas: [], filas: [] };
  const previewRows = data.slice(0, 5);

  switch (tipoReporte) {
    case "MATRICULADOS_POR_CURSO": {
      const cols: PreviewColumna[] = [
        { label: "#" },
        { label: "CI" },
        { label: "Estudiante" },
        { label: "Curso" },
        { label: "Paralelo" },
        { label: "Resultado" },
      ];
      const rows: PreviewFila[] = previewRows.map((r: any) => ({
        celdas: [
          r.numero,
          r.ci,
          `${r.apellidoPaterno} ${r.nombres}`,
          r.curso,
          r.paralelo,
          r.aprobado === null ? "—" : r.aprobado ? "Aprobado" : "Reprobado",
        ],
      }));
      return { columnas: cols, filas: rows };
    }
    case "ASISTENCIA_CONSOLIDADA": {
      const cols: PreviewColumna[] = [
        { label: "#" },
        { label: "CI" },
        { label: "Estudiante" },
        { label: "Presentes" },
        { label: "Ausentes" },
        { label: "% Asist." },
      ];
      const rows: PreviewFila[] = previewRows.map((r: any) => ({
        celdas: [
          r.numero,
          r.ci,
          `${r.apellidoPaterno} ${r.nombres}`,
          r.presentes,
          r.ausentes,
          `${r.pctAsistencia}%`,
        ],
      }));
      return { columnas: cols, filas: rows };
    }
    case "CALIFICACIONES_FINALES": {
      const cols: PreviewColumna[] = [
        { label: "#" },
        { label: "CI" },
        { label: "Estudiante" },
        { label: "Promedio" },
        { label: "Estado" },
      ];
      const rows: PreviewFila[] = previewRows.map((r: any) => ({
        celdas: [
          r.numero,
          r.ci,
          `${r.apellidoPaterno} ${r.nombres}`,
          r.promedioPonderado,
          r.estado,
        ],
      }));
      return { columnas: cols, filas: rows };
    }
    case "DOCENTES_POR_PERIODO": {
      const cols: PreviewColumna[] = [
        { label: "#" },
        { label: "CI" },
        { label: "Docente" },
        { label: "Especialidad" },
        { label: "Teléfono" },
      ];
      const rows: PreviewFila[] = previewRows.map((r: any) => ({
        celdas: [
          r.numero,
          r.ci,
          `${r.apellidoPaterno} ${r.nombres}`,
          r.especialidad,
          r.telefono,
        ],
      }));
      return { columnas: cols, filas: rows };
    }
    default:
      return { columnas: [], filas: [] };
  }
}

async function handleExportarPdf() {
  const datos = obtenerDatos();
  if (!datos || !meta.value) return;
  errorExport.value = null;
  try {
    const blob = await exportarPdf({
      tipo: tipoReporte,
      meta: meta.value,
      datos: datos as any,
      columnasActividades: columnasActividades.value,
      resumen: datosResumen.value,
    });
    if (blob) {
      const preview = construirPreview();
      previewColumnas.value = preview.columnas;
      previewFilas.value = preview.filas;
      blobPendiente.value = blob;
      urlDocumentoPendiente.value = URL.createObjectURL(blob);
      nombrePendiente.value = `${tipoReporte}_${Date.now()}.pdf`;
      modalFormato.value = "PDF";
      modalExportVisible.value = true;
    }
  } catch {
    errorExport.value = "Error al generar PDF.";
  }
}

async function handleExportarExcel() {
  const datos = obtenerDatos();
  if (!datos || !meta.value) return;
  errorExport.value = null;
  try {
    const blob = await exportarExcel({
      tipo: tipoReporte,
      meta: meta.value,
      datos: datos as any,
      columnasActividades: columnasActividades.value,
    });
    if (blob) {
      const preview = construirPreview();
      previewColumnas.value = preview.columnas;
      previewFilas.value = preview.filas;
      blobPendiente.value = blob;
      urlDocumentoPendiente.value = URL.createObjectURL(blob);
      nombrePendiente.value = `${tipoReporte}_${Date.now()}.xlsx`;
      modalFormato.value = "Excel";
      modalExportVisible.value = true;
    }
  } catch {
    errorExport.value = "Error al generar Excel.";
  }
}

async function handleExportarWord() {
  const datos = obtenerDatos();
  if (!datos || !meta.value) return;
  errorExport.value = null;
  try {
    const blob = await exportarWord({
      tipo: tipoReporte,
      meta: meta.value,
      datos: datos as any,
      columnasActividades: columnasActividades.value,
    });
    if (blob) {
      const preview = construirPreview();
      previewColumnas.value = preview.columnas;
      previewFilas.value = preview.filas;
      blobPendiente.value = blob;
      urlDocumentoPendiente.value = URL.createObjectURL(blob);
      nombrePendiente.value = `${tipoReporte}_${Date.now()}.docx`;
      modalFormato.value = "Word";
      modalExportVisible.value = true;
    }
  } catch {
    errorExport.value = "Error al generar Word.";
  }
}

function handleDescargarModal() {
  if (blobPendiente.value && nombrePendiente.value) {
    descargar(blobPendiente.value, nombrePendiente.value);
  }
  cerrarModal();
}

function formatearTurno(valor: string): string {
  return valor.replace(/Manana/gi, "Mañana");
}

function cerrarModal() {
  modalExportVisible.value = false;
  modalFormato.value = null;
  if (urlDocumentoPendiente.value) {
    URL.revokeObjectURL(urlDocumentoPendiente.value);
  }
  blobPendiente.value = null;
  urlDocumentoPendiente.value = null;
  nombrePendiente.value = "";
  previewColumnas.value = [];
  previewFilas.value = [];
  errorExport.value = null;
}
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <!-- Breadcrumb -->

    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          {{ infoReporte?.titulo }}
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          {{ infoReporte?.descripcion }}
        </p>
      </div>
    </header>
    <div
      class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl p-6 shadow-sm"
    >
      <div
        class="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-[#222] pb-3"
      >
        <Filter class="w-4 h-4 text-gray-400" />
        <h2
          class="text-xs font-black uppercase tracking-wider text-gray-700 dark:text-gray-300"
        >
          Filtros de Configuración
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Periodo dropdown -->
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Gestión Académica *
          </label>
          <Select
            v-model="filtros.periodoId"
            :options="periodos"
            option-label="nombre"
            option-value="id"
            placeholder="Seleccione Gestión"
            :loading="cargandoPeriodos"
            class="w-full !rounded-xl"
          />
        </div>
        <div
          v-if="
            tipoReporte === 'MATRICULADOS_POR_CURSO' ||
            tipoReporte === 'ASISTENCIA_CONSOLIDADA' ||
            tipoReporte === 'CALIFICACIONES_FINALES'
          "
          class="flex flex-col gap-2"
        >
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Curso
          </label>
          <Select
            v-model="filtros.cursoId"
            :options="cursos"
            option-label="nombre"
            option-value="id"
            placeholder="Seleccione Curso"
            :loading="cargandoCursos"
            :disabled="!filtros.periodoId"
            class="w-full !rounded-xl"
          />
        </div>
        <div
          v-if="
            tipoReporte === 'MATRICULADOS_POR_CURSO' ||
            tipoReporte === 'ASISTENCIA_CONSOLIDADA' ||
            tipoReporte === 'CALIFICACIONES_FINALES'
          "
          class="flex flex-col gap-2"
        >
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Paralelo
            {{
              tipoReporte === "ASISTENCIA_CONSOLIDADA" ||
              tipoReporte === "CALIFICACIONES_FINALES"
                ? "*"
                : ""
            }}
          </label>
          <Select
            v-model="filtros.paraleloId"
            :options="paralelos"
            option-label="nombre"
            option-value="id"
            placeholder="Seleccione Paralelo"
            :loading="cargandoParalelos"
            :disabled="!filtros.cursoId"
            class="w-full !rounded-xl"
          />
        </div>
        <div
          v-if="tipoReporte === 'MATRICULADOS_POR_CURSO'"
          class="flex flex-col gap-2"
        >
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Estado Matrícula
          </label>
          <Select
            v-model="filtros.estado"
            :options="ESTADOS_MATRICULA"
            option-label="label"
            option-value="value"
            placeholder="Seleccione Estado"
            class="w-full !rounded-xl"
          />
        </div>
        <div
          v-if="tipoReporte === 'ASISTENCIA_CONSOLIDADA'"
          class="flex flex-col gap-2"
        >
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Desde
          </label>
          <DatePicker
            v-model="fechaDesdeVal"
            dateFormat="dd/mm/yy"
            placeholder="dd/mm/aaaa"
            class="!rounded-xl [&_input]:!py-2 [&_input]:!text-sm"
          />
        </div>
        <div
          v-if="tipoReporte === 'ASISTENCIA_CONSOLIDADA'"
          class="flex flex-col gap-2"
        >
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1"
          >
            Hasta
          </label>
          <DatePicker
            v-model="fechaHastaVal"
            dateFormat="dd/mm/yy"
            placeholder="dd/mm/aaaa"
            class="!rounded-xl [&_input]:!py-2 [&_input]:!text-sm"
          />
        </div>
      </div>
      <div
        class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-[#222]"
      >
        <div class="text-[10px] font-bold text-gray-400">
          Los campos marcados con (*) son requeridos para este reporte.
        </div>
        <div class="flex items-center gap-3 w-full sm:w-auto">
          <Button
            @click="handleLimpiar"
            label="Limpiar"
            variant="text"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest flex-1 sm:flex-initial"
          />
          <Button
            @click="handleGenerar"
            :loading="cargando"
            label="Generar Reporte"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-md flex-1 sm:flex-initial"
          >
            <template #icon>
              <RefreshCw class="w-4 h-4 mr-2 animate-spin-slow" />
            </template>
          </Button>
        </div>
      </div>
      <div
        v-if="errorValidacion"
        class="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center gap-2 text-xs font-bold"
      >
        <AlertTriangle class="w-4 h-4 shrink-0" />
        {{ errorValidacion }}
      </div>
      <div
        v-if="error"
        class="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center gap-2 text-xs font-bold"
      >
        <AlertTriangle class="w-4 h-4 shrink-0" />
        {{ error }}
      </div>
    </div>
    <div
      v-if="cargando"
      class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl p-6 shadow-sm"
    >
      <SkeletonTabla
        :etiquetas="
          tipoReporte === 'RESUMEN_EJECUTIVO_GESTION'
            ? ['Programa', 'Cursos', 'Paralelos', 'Matriculados']
            : columnasSkeleton
        "
      />
    </div>
    <div v-else-if="hayDatos" class="space-y-6">
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl p-4 shadow-sm"
      >
        <div class="space-y-1">
          <div
            class="text-[10px] font-black uppercase tracking-wider text-gray-400"
          >
            Reporte Generado
          </div>
          <div class="text-xs text-gray-500 dark:text-gray-400">
            Gestión:
            <span class="font-bold text-gray-700 dark:text-gray-300">{{
              meta?.periodoNombre
            }}</span>
            <span class="mx-2">|</span>
            Registros:
            <span class="font-bold text-gray-700 dark:text-gray-300">{{
              meta?.total
            }}</span>
            <span class="mx-2">|</span>
            Generado:
            <span class="font-bold text-gray-700 dark:text-gray-300">{{
              meta?.generadoEn
            }}</span>
          </div>
        </div>
        <ExportToolbar
          v-if="can('reportes:exportar')"
          :exportando-pdf="exportandoPdf"
          :exportando-excel="exportandoExcel"
          :exportando-word="exportandoWord"
          :formatos="
            tipoReporte === 'RESUMEN_EJECUTIVO_GESTION' ? ['PDF'] : undefined
          "
          @pdf="handleExportarPdf"
          @excel="handleExportarExcel"
          @word="handleExportarWord"
        />
      </div>
      <div
        class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl overflow-hidden shadow-sm"
      >
        <div
          v-if="tipoReporte === 'MATRICULADOS_POR_CURSO'"
          class="overflow-x-auto"
        >
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead
              class="border-b border-gray-100 dark:border-[#222]"
              style="
                background: var(--color-background-secondary);
                color: var(--color-text-tertiary);
              "
            >
              <tr>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  #
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  CI
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Estudiante
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Género
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  F. Matrícula
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Pago
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Curso
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Paralelo
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Turno
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Docente
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Matrícula
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  Nota
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  Asist.
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  Resultado
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-gray-100 dark:divide-[#222] text-gray-700 dark:text-gray-300"
            >
              <tr
                v-for="fila in matriculadosPaginados"
                :key="fila.numero"
                class="hover:bg-gray-50/50 dark:hover:bg-white/5"
              >
                <td class="px-6 py-4 font-bold text-gray-400">
                  {{ String(fila.numero).padStart(2, "0") }}
                </td>
                <td class="px-6 py-4 font-semibold">{{ fila.ci }}</td>
                <td class="px-6 py-4 font-bold">
                  {{ fila.apellidoPaterno }} {{ fila.apellidoMaterno }}
                  {{ fila.nombres }}
                </td>
                <td class="px-6 py-4">{{ fila.genero }}</td>
                <td class="px-6 py-4 text-gray-500">
                  {{ fila.fechaMatricula }}
                </td>
                <td class="px-6 py-4">
                  <span
                    class="px-2 py-0.5 rounded bg-gray-100 dark:bg-[#222] text-[10px] font-bold"
                    >{{ fila.tipoPago }}</span
                  >
                </td>
                <td class="px-6 py-4 font-medium">{{ fila.curso }}</td>
                <td
                  class="px-6 py-4 text-center font-bold text-[var(--p-primary-600)]"
                >
                  {{ fila.paralelo }}
                </td>
                <td class="px-6 py-4">
                  {{ formatearTurno(fila.turno ?? "") }}
                </td>
                <td class="px-6 py-4 text-gray-500">{{ fila.docente }}</td>
                <td class="px-6 py-4">
                  <BadgeEstado :estado="fila.estadoMatricula" />
                </td>
                <td class="px-6 py-4 text-center">
                  <span
                    v-if="fila.notaFinal !== null"
                    :class="[
                      'text-xs font-black',
                      fila.apruebaNota ? 'text-emerald-500' : 'text-red-500',
                    ]"
                    :title="`Mínimo: ${fila.notaMin}`"
                  >
                    {{ fila.notaFinal }}
                    <span class="text-[9px] font-normal opacity-60"
                      >/{{ fila.notaMin }}</span
                    >
                  </span>
                  <span v-else class="text-gray-400 text-[10px]">—</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span
                    v-if="fila.pctAsistencia !== null"
                    :class="[
                      'text-xs font-black',
                      fila.apruebaAsistencia
                        ? 'text-emerald-500'
                        : 'text-red-500',
                    ]"
                    :title="`Mínimo: ${fila.asistenciaMin}%`"
                  >
                    {{ fila.pctAsistencia }}%
                    <span class="text-[9px] font-normal opacity-60"
                      >/{{ fila.asistenciaMin }}%</span
                    >
                  </span>
                  <span v-else class="text-gray-400 text-[10px]">—</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <div
                    v-if="fila.aprobado === null"
                    class="flex justify-center"
                  >
                    <span
                      class="px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-400 text-[10px] font-black uppercase tracking-wider"
                    >
                      Sin datos
                    </span>
                  </div>
                  <div v-else-if="fila.aprobado" class="flex justify-center">
                    <span
                      class="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider border border-emerald-500/20"
                    >
                      ✓ Aprobado
                    </span>
                  </div>
                  <div v-else class="flex flex-col items-center gap-0.5">
                    <span
                      class="px-2 py-1 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider border border-red-500/20"
                    >
                      ✗ Reprobado
                    </span>
                    <span
                      v-if="!fila.apruebaNota && !fila.apruebaAsistencia"
                      class="text-[9px] text-red-400 font-medium"
                      >nota + asist.</span
                    >
                    <span
                      v-else-if="!fila.apruebaNota"
                      class="text-[9px] text-red-400 font-medium"
                      >nota insuf.</span
                    >
                    <span
                      v-else-if="!fila.apruebaAsistencia"
                      class="text-[9px] text-red-400 font-medium"
                      >asist. insuf.</span
                    >
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-else-if="tipoReporte === 'ASISTENCIA_CONSOLIDADA'"
          class="overflow-x-auto"
        >
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead
              class="border-b border-gray-100 dark:border-[#222]"
              style="
                background: var(--color-background-secondary);
                color: var(--color-text-tertiary);
              "
            >
              <tr>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  #
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  CI
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Estudiante
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Clases
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-primary-600 dark:text-primary-400"
                >
                  P
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-red-500"
                >
                  A
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-amber-500"
                >
                  T
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-blue-500"
                >
                  L
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  % Asistencia
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Estado
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-gray-100 dark:divide-[#262626] text-gray-700 dark:text-gray-300"
            >
              <tr
                v-for="fila in asistenciaPaginada"
                :key="fila.numero"
                class="hover:bg-gray-50/50 dark:hover:bg-white/5"
              >
                <td class="px-6 py-4 font-bold text-gray-400">
                  {{ String(fila.numero).padStart(2, "0") }}
                </td>
                <td class="px-6 py-4 font-semibold">{{ fila.ci }}</td>
                <td class="px-6 py-4 font-bold">
                  {{ fila.apellidoPaterno }} {{ fila.apellidoMaterno }}
                  {{ fila.nombres }}
                </td>
                <td class="px-6 py-4 text-center font-semibold">
                  {{ fila.totalClases }}
                </td>
                <td
                  class="px-6 py-4 text-center font-bold text-emerald-500 bg-emerald-500/5"
                >
                  {{ fila.presentes }}
                </td>
                <td
                  class="px-6 py-4 text-center font-bold text-red-500 bg-red-500/5"
                >
                  {{ fila.ausentes }}
                </td>
                <td
                  class="px-6 py-4 text-center font-bold text-amber-500 bg-amber-500/5"
                >
                  {{ fila.tardanzas }}
                </td>
                <td
                  class="px-6 py-4 text-center font-bold text-blue-500 bg-blue-500/5"
                >
                  {{ fila.licencias }}
                </td>
                <td
                  class="px-6 py-4 text-center font-black"
                  :class="
                    fila.pctAsistencia >= 80
                      ? 'text-emerald-500'
                      : 'text-red-500'
                  "
                >
                  {{ fila.pctAsistencia }}%
                </td>
                <td class="px-6 py-4"><BadgeEstado :estado="fila.estado" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-else-if="tipoReporte === 'CALIFICACIONES_FINALES'"
          class="overflow-x-auto"
        >
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead
              class="border-b border-gray-100 dark:border-[#222]"
              style="
                background: var(--color-background-secondary);
                color: var(--color-text-tertiary);
              "
            >
              <tr>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  #
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  CI
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Estudiante
                </th>
                <th
                  v-for="col in columnasActividades"
                  :key="col.id"
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  <span
                    class="block truncate max-w-[120px]"
                    :title="col.titulo"
                    >{{ col.titulo }}</span
                  >
                  <span
                    class="block text-[9px] font-normal lowercase text-gray-400 mt-0.5"
                    >({{ col.pesoPct }}%)</span
                  >
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  Ponderado
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Estado
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-gray-100 dark:divide-[#262626] text-gray-700 dark:text-gray-300"
            >
              <tr
                v-for="fila in calificacionesPaginadas"
                :key="fila.numero"
                class="hover:bg-gray-50/50 dark:hover:bg-white/5"
              >
                <td class="px-6 py-4 font-bold text-gray-400">
                  {{ String(fila.numero).padStart(2, "0") }}
                </td>
                <td class="px-6 py-4 font-semibold">{{ fila.ci }}</td>
                <td class="px-6 py-4 font-bold">
                  {{ fila.apellidoPaterno }} {{ fila.apellidoMaterno }}
                  {{ fila.nombres }}
                </td>
                <td
                  v-for="col in columnasActividades"
                  :key="col.id"
                  class="px-6 py-4 text-center font-medium"
                >
                  {{ fila.notasPorActividad[col.id] ?? 0 }}
                </td>
                <td
                  class="px-6 py-4 text-center font-black"
                  :class="
                    fila.promedioPonderado >= (meta?.notaMinAprobacion || 61)
                      ? 'text-emerald-500'
                      : 'text-red-500'
                  "
                >
                  {{ fila.promedioPonderado }}
                </td>
                <td class="px-6 py-4"><BadgeEstado :estado="fila.estado" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-else-if="tipoReporte === 'DOCENTES_POR_PERIODO'"
          class="overflow-x-auto"
        >
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead
              class="border-b border-gray-100 dark:border-[#222]"
              style="
                background: var(--color-background-secondary);
                color: var(--color-text-tertiary);
              "
            >
              <tr>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  #
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  CI
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Docente
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Género
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Especialidad
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Grado
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Teléfono
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Correo
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Cursos Asignados
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider"
                >
                  Paralelos
                </th>
                <th
                  class="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center"
                >
                  Total Est.
                </th>
              </tr>
            </thead>
            <tbody
              class="divide-y divide-gray-100 dark:divide-[#262626] text-gray-700 dark:text-gray-300"
            >
              <tr
                v-for="fila in docentesPaginados"
                :key="fila.numero"
                class="hover:bg-gray-50/50 dark:hover:bg-white/5"
              >
                <td class="px-6 py-4 font-bold text-gray-400">
                  {{ String(fila.numero).padStart(2, "0") }}
                </td>
                <td class="px-6 py-4 font-semibold">{{ fila.ci }}</td>
                <td class="px-6 py-4 font-bold">
                  {{ fila.apellidoPaterno }} {{ fila.apellidoMaterno }}
                  {{ fila.nombres }}
                </td>
                <td class="px-6 py-4">{{ fila.genero }}</td>
                <td class="px-6 py-4 font-medium">{{ fila.especialidad }}</td>
                <td class="px-6 py-4 text-gray-500">
                  {{ fila.gradoAcademico }}
                </td>
                <td class="px-6 py-4">{{ fila.telefono }}</td>
                <td class="px-6 py-4 font-mono text-[11px] text-gray-500">
                  {{ fila.correo }}
                </td>
                <td class="px-6 py-4 text-gray-500">
                  {{ fila.cursosAsignados }}
                </td>
                <td class="px-6 py-4 text-center font-bold">
                  {{ fila.paralelos }}
                </td>
                <td
                  class="px-6 py-4 text-center font-black text-[var(--p-primary-600)]"
                >
                  {{ fila.totalEstudiantes }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-else-if="
            tipoReporte === 'RESUMEN_EJECUTIVO_GESTION' && datosResumen
          "
          class="p-6 space-y-8"
        >
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl"
              style="background: var(--color-background-secondary)"
            >
              <div
                class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1"
              >
                Estudiantes Matriculados
              </div>
              <div
                class="text-3xl font-black text-gray-900 dark:text-white leading-none"
              >
                {{ datosResumen.kpis.totalMatriculados }}
              </div>
            </div>
            <div
              class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl"
              style="background: var(--color-background-secondary)"
            >
              <div
                class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1"
              >
                Docentes Activos
              </div>
              <div
                class="text-3xl font-black text-gray-900 dark:text-white leading-none"
              >
                {{ datosResumen.kpis.totalDocentes }}
              </div>
            </div>
            <div
              class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl"
              style="background: var(--color-background-secondary)"
            >
              <div
                class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1"
              >
                Cursos Impartidos
              </div>
              <div
                class="text-3xl font-black text-gray-900 dark:text-white leading-none"
              >
                {{ datosResumen.kpis.totalCursos }}
              </div>
            </div>
            <div
              class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl"
              style="background: var(--color-background-secondary)"
            >
              <div
                class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1"
              >
                Paralelos Habilitados
              </div>
              <div
                class="text-3xl font-black text-gray-900 dark:text-white leading-none"
              >
                {{ datosResumen.kpis.totalParalelos }}
              </div>
            </div>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              class="lg:col-span-8 border border-gray-100 dark:border-[#262626] rounded-2xl overflow-hidden"
              style="background: var(--color-background-secondary)"
            >
              <div
                class="px-5 py-4 border-b border-gray-100 dark:border-[#262626]"
              >
                <h3
                  class="text-xs font-black uppercase tracking-wider text-gray-700 dark:text-gray-300"
                >
                  Estudiantes Matriculados por Programa de Estudio
                </h3>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs whitespace-nowrap">
                  <thead
                    class="border-b border-gray-200 dark:border-[#333]"
                    style="
                      background: var(--color-background-primary);
                      color: var(--color-text-tertiary);
                    "
                  >
                    <tr>
                      <th class="px-5 py-3.5">Programa de Estudio</th>
                      <th class="px-5 py-3.5 text-center">Cursos</th>
                      <th class="px-5 py-3.5 text-center">Paralelos</th>
                      <th class="px-5 py-3.5 text-right">Matriculados</th>
                    </tr>
                  </thead>
                  <tbody
                    class="divide-y divide-gray-100 dark:divide-[#262626] text-gray-700 dark:text-gray-300"
                  >
                    <tr
                      v-for="prog in datosResumen.tablaPrograma"
                      :key="prog.programa"
                      class="hover:bg-gray-50/50 dark:hover:bg-white/5"
                    >
                      <td class="px-5 py-3.5 font-bold">
                        {{ prog.programa }}
                      </td>
                      <td class="px-5 py-3.5 text-center font-medium">
                        {{ prog.cursos }}
                      </td>
                      <td
                        class="px-5 py-3.5 text-center font-semibold text-gray-400"
                      >
                        {{ prog.paralelos }}
                      </td>
                      <td
                        class="px-5 py-3.5 text-right font-black text-emerald-500"
                      >
                        {{ prog.matriculados }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="lg:col-span-4 space-y-6">
              <div
                class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl space-y-4"
                style="background: var(--color-background-secondary)"
              >
                <h3
                  class="text-xs font-black uppercase tracking-wider text-gray-700 dark:text-gray-300"
                >
                  Distribución por Género
                </h3>
                <div class="space-y-3">
                  <div>
                    <div
                      class="flex justify-between text-xs font-bold mb-1 text-gray-600 dark:text-gray-400"
                    >
                      <span>Femenino</span>
                      <span>{{ datosResumen.generoCount.FEMENINO }}</span>
                    </div>
                    <div
                      class="w-full bg-gray-200 dark:bg-[#333] h-2 rounded-full overflow-hidden"
                    >
                      <div
                        class="bg-emerald-500 h-2 rounded-full transition-all duration-1000"
                        :style="`width: ${
                          datosResumen.kpis.totalMatriculados
                            ? (datosResumen.generoCount.FEMENINO /
                                datosResumen.kpis.totalMatriculados) *
                              100
                            : 0
                        }%`"
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div
                      class="flex justify-between text-xs font-bold mb-1 text-gray-600 dark:text-gray-400"
                    >
                      <span>Masculino</span>
                      <span>{{ datosResumen.generoCount.MASCULINO }}</span>
                    </div>
                    <div
                      class="w-full bg-gray-200 dark:bg-[#333] h-2 rounded-full overflow-hidden"
                    >
                      <div
                        class="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                        :style="`width: ${
                          datosResumen.kpis.totalMatriculados
                            ? (datosResumen.generoCount.MASCULINO /
                                datosResumen.kpis.totalMatriculados) *
                              100
                            : 0
                        }%`"
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div
                      class="flex justify-between text-xs font-bold mb-1 text-gray-600 dark:text-gray-400"
                    >
                      <span>Otro</span>
                      <span>{{ datosResumen.generoCount.OTRO }}</span>
                    </div>
                    <div
                      class="w-full bg-gray-200 dark:bg-[#333] h-2 rounded-full overflow-hidden"
                    >
                      <div
                        class="bg-violet-500 h-2 rounded-full transition-all duration-1000"
                        :style="`width: ${
                          datosResumen.kpis.totalMatriculados
                            ? (datosResumen.generoCount.OTRO /
                                datosResumen.kpis.totalMatriculados) *
                              100
                            : 0
                        }%`"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="border border-gray-100 dark:border-[#262626] p-5 rounded-2xl space-y-4"
                style="background: var(--color-background-secondary)"
              >
                <h3
                  class="text-xs font-black uppercase tracking-wider text-gray-700 dark:text-gray-300"
                >
                  Estudiantes por Turno
                </h3>
                <div class="space-y-3">
                  <div
                    v-for="(count, turno) in datosResumen.turnoCount"
                    :key="turno"
                  >
                    <div
                      class="flex justify-between text-xs font-bold mb-1 text-gray-600 dark:text-gray-400"
                    >
                      <span class="capitalize">{{
                        formatearTurno(turno).toLowerCase()
                      }}</span>
                      <span>{{ count }}</span>
                    </div>
                    <div
                      class="w-full bg-gray-200 dark:bg-[#333] h-2 rounded-full overflow-hidden"
                    >
                      <div
                        class="bg-amber-500 h-2 rounded-full transition-all duration-1000"
                        :style="`width: ${
                          datosResumen.kpis.totalMatriculados
                            ? (count / datosResumen.kpis.totalMatriculados) *
                              100
                            : 0
                        }%`"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <PaginationBar
          v-if="tipoReporte !== 'RESUMEN_EJECUTIVO_GESTION'"
          :total="totalDatos"
          :page="paginaActual - 1"
          :rows-per-page="25"
          @update:page="paginaActual = $event + 1"
        />
      </div>
    </div>
    <div
      v-else
      class="bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-2xl py-16 px-4 text-center shadow-sm"
    >
      <div
        class="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-50 dark:bg-[#222] flex items-center justify-center border border-gray-100 dark:border-[#333]"
      >
        <FileText class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
        Sin datos que mostrar
      </h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
        Seleccione los filtros requeridos en el panel superior y presione
        "Generar Reporte" para visualizar el informe.
      </p>
    </div>
    <ExportModal
      :visible="modalExportVisible"
      :formato="modalFormato"
      :error="errorExport"
      :url-documento="urlDocumentoPendiente"
      :titulo="infoReporte?.titulo"
      :periodo-s="meta?.periodoNombre"
      :generado-en="meta?.generadoEn"
      :columnas="previewColumnas"
      :filas="previewFilas"
      @close="cerrarModal"
      @descargar="handleDescargarModal"
    />
  </div>
</template>

<style scoped>
.animate-spin-slow {
  animation: spin 8s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>

import { ref, computed } from "vue";
import { reportesService } from "@/modules/reportes/services/reportes.service";
import type {
  TipoReporte,
  PeriodoOption,
  CursoOption,
  ParaleloOption,
  FilaMatriculado,
  FilaAsistencia,
  FilaCalificacion,
  ColumnaActividad,
  FilaDocente,
  ResumenEjecutivo,
  ReporteMeta,
  FiltrosReporte,
} from "@/modules/reportes/types/reportes.types";

export function useReporteGestion(tipoReporte: TipoReporte) {
  const cargando = ref(false);
  const cargandoPeriodos = ref(false);
  const cargandoCursos = ref(false);
  const cargandoParalelos = ref(false);
  const error = ref<string | null>(null);

  const periodos = ref<PeriodoOption[]>([]);
  const cursos = ref<CursoOption[]>([]);
  const paralelos = ref<ParaleloOption[]>([]);

  const filtros = ref<FiltrosReporte>({
    periodoId: "",
    cursoId: "",
    paraleloId: "",
    estado: "todos",
    fechaDesde: "",
    fechaHasta: "",
  });

  const meta = ref<ReporteMeta | null>(null);
  const datosMatriculados = ref<FilaMatriculado[]>([]);
  const datosAsistencia = ref<FilaAsistencia[]>([]);
  const datosCalificaciones = ref<FilaCalificacion[]>([]);
  const columnasActividades = ref<ColumnaActividad[]>([]);
  const datosDocentes = ref<FilaDocente[]>([]);
  const datosResumen = ref<ResumenEjecutivo | null>(null);

  const paginaActual = ref(1);
  const filasPorPagina = 25;

  const totalDatos = computed(() => {
    switch (tipoReporte) {
      case "MATRICULADOS_POR_CURSO":
        return datosMatriculados.value.length;
      case "ASISTENCIA_CONSOLIDADA":
        return datosAsistencia.value.length;
      case "CALIFICACIONES_FINALES":
        return datosCalificaciones.value.length;
      case "DOCENTES_POR_PERIODO":
        return datosDocentes.value.length;
      default:
        return 0;
    }
  });

  const totalPaginas = computed(() =>
    Math.ceil(totalDatos.value / filasPorPagina),
  );

  const datosPaginados = computed(() => {
    const inicio = (paginaActual.value - 1) * filasPorPagina;
    const fin = inicio + filasPorPagina;
    switch (tipoReporte) {
      case "MATRICULADOS_POR_CURSO":
        return datosMatriculados.value.slice(inicio, fin);
      case "ASISTENCIA_CONSOLIDADA":
        return datosAsistencia.value.slice(inicio, fin);
      case "CALIFICACIONES_FINALES":
        return datosCalificaciones.value.slice(inicio, fin);
      case "DOCENTES_POR_PERIODO":
        return datosDocentes.value.slice(inicio, fin);
      default:
        return [];
    }
  });

  const hayDatos = computed(
    () => totalDatos.value > 0 || datosResumen.value !== null,
  );

  async function cargarPeriodos() {
    cargandoPeriodos.value = true;
    try {
      periodos.value = await reportesService.getPeriodos();
      const actual = periodos.value.find((p) => p.esActual);
      if (actual) filtros.value.periodoId = actual.id;
    } finally {
      cargandoPeriodos.value = false;
    }
  }

  async function cargarCursos() {
    if (!filtros.value.periodoId) return;
    cargandoCursos.value = true;
    try {
      cursos.value = await reportesService.getCursos(filtros.value.periodoId);
    } finally {
      cargandoCursos.value = false;
    }
  }

  async function cargarParalelos() {
    cargandoParalelos.value = true;
    try {
      if (filtros.value.cursoId) {
        paralelos.value = await reportesService.getParalelosByCurso(
          filtros.value.cursoId,
        );
      } else if (filtros.value.periodoId) {
        paralelos.value = await reportesService.getParalelosByPeriodo(
          filtros.value.periodoId,
        );
      }
    } finally {
      cargandoParalelos.value = false;
    }
  }

  async function generarReporte() {
    cargando.value = true;
    error.value = null;
    paginaActual.value = 1;

    try {
      const params: FiltrosReporte = {
        periodoId: filtros.value.periodoId,
        cursoId: filtros.value.cursoId || undefined,
        paraleloId: filtros.value.paraleloId || undefined,
        estado: filtros.value.estado || undefined,
        fechaDesde: filtros.value.fechaDesde || undefined,
        fechaHasta: filtros.value.fechaHasta || undefined,
      };

      switch (tipoReporte) {
        case "MATRICULADOS_POR_CURSO": {
          const res = await reportesService.getMatriculados(params);
          datosMatriculados.value = res.data;
          meta.value = res.meta;
          break;
        }
        case "ASISTENCIA_CONSOLIDADA": {
          const res = await reportesService.getAsistenciaConsolidada(params);
          datosAsistencia.value = res.data;
          meta.value = res.meta;
          break;
        }
        case "CALIFICACIONES_FINALES": {
          const res = await reportesService.getCalificacionesFinales(params);
          datosCalificaciones.value = res.data;
          columnasActividades.value = res.columnasActividades;
          meta.value = res.meta;
          break;
        }
        case "DOCENTES_POR_PERIODO": {
          const res = await reportesService.getDocentesPorPeriodo(params);
          datosDocentes.value = res.data;
          meta.value = res.meta;
          break;
        }
        case "RESUMEN_EJECUTIVO_GESTION": {
          const res = await reportesService.getResumenEjecutivo(params);
          datosResumen.value = res.data;
          meta.value = res.meta;
          break;
        }
      }
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : "Error al generar el reporte";
    } finally {
      cargando.value = false;
    }
  }

  function limpiar() {
    datosMatriculados.value = [];
    datosAsistencia.value = [];
    datosCalificaciones.value = [];
    datosDocentes.value = [];
    datosResumen.value = null;
    meta.value = null;
    error.value = null;
    paginaActual.value = 1;
  }

  return {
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
    filasPorPagina,
    totalDatos,
    totalPaginas,
    datosPaginados,
    hayDatos,
    cargarPeriodos,
    cargarCursos,
    cargarParalelos,
    generarReporte,
    limpiar,
  };
}

import { apiClient } from "@/core/http/axios";
import type {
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

interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: ReporteMeta;
  columnasActividades?: ColumnaActividad[];
  message?: string;
}

export const reportesService = {
  getPeriodos: async (): Promise<PeriodoOption[]> => {
    const res =
      await apiClient.get<ApiResponse<PeriodoOption[]>>("/reportes/periodos");
    return res.data.data;
  },

  getCursos: async (periodoId: string): Promise<CursoOption[]> => {
    const res = await apiClient.get<ApiResponse<CursoOption[]>>(
      "/reportes/cursos",
      {
        params: { periodoId },
      },
    );
    return res.data.data;
  },

  getParalelosByCurso: async (cursoId: string): Promise<ParaleloOption[]> => {
    const res = await apiClient.get<ApiResponse<ParaleloOption[]>>(
      "/reportes/paralelos-curso",
      {
        params: { cursoId },
      },
    );
    return res.data.data;
  },

  getParalelosByPeriodo: async (
    periodoId: string,
  ): Promise<ParaleloOption[]> => {
    const res = await apiClient.get<ApiResponse<ParaleloOption[]>>(
      "/reportes/paralelos-periodo",
      {
        params: { periodoId },
      },
    );
    return res.data.data;
  },

  getMatriculados: async (
    filtros: FiltrosReporte,
  ): Promise<{ data: FilaMatriculado[]; meta: ReporteMeta }> => {
    const res = await apiClient.get<
      ApiResponse<FilaMatriculado[]> & { meta: ReporteMeta }
    >("/reportes/matriculados", { params: filtros });
    return { data: res.data.data, meta: res.data.meta! };
  },

  getAsistenciaConsolidada: async (
    filtros: FiltrosReporte,
  ): Promise<{ data: FilaAsistencia[]; meta: ReporteMeta }> => {
    const res = await apiClient.get<
      ApiResponse<FilaAsistencia[]> & { meta: ReporteMeta }
    >("/reportes/asistencia-consolidada", { params: filtros });
    return { data: res.data.data, meta: res.data.meta! };
  },

  getCalificacionesFinales: async (
    filtros: FiltrosReporte,
  ): Promise<{
    data: FilaCalificacion[];
    columnasActividades: ColumnaActividad[];
    meta: ReporteMeta;
  }> => {
    const res = await apiClient.get<
      ApiResponse<FilaCalificacion[]> & {
        meta: ReporteMeta;
        columnasActividades: ColumnaActividad[];
      }
    >("/reportes/calificaciones-finales", { params: filtros });
    return {
      data: res.data.data,
      columnasActividades: res.data.columnasActividades ?? [],
      meta: res.data.meta!,
    };
  },

  getDocentesPorPeriodo: async (
    filtros: FiltrosReporte,
  ): Promise<{ data: FilaDocente[]; meta: ReporteMeta }> => {
    const res = await apiClient.get<
      ApiResponse<FilaDocente[]> & { meta: ReporteMeta }
    >("/reportes/docentes-periodo", { params: filtros });
    return { data: res.data.data, meta: res.data.meta! };
  },

  getResumenEjecutivo: async (
    filtros: FiltrosReporte,
  ): Promise<{ data: ResumenEjecutivo; meta: ReporteMeta }> => {
    const res = await apiClient.get<
      ApiResponse<ResumenEjecutivo> & { meta: ReporteMeta }
    >("/reportes/resumen-ejecutivo", { params: filtros });
    return { data: res.data.data, meta: res.data.meta! };
  },
};

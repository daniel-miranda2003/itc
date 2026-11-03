import { apiClient } from "@/core/http/axios";
import type {
  Periodo,
  KpiData,
  DatosAsistenciaSemanal,
  DatosRiesgo,
  DatosRendimientoPorPrograma,
  DatosMatriculaPorPeriodo,
  AlertaDesercion,
  EventoAuditoria,
  ProgramaPrediccion,
  CursoPrediccion,
  ParaleloPrediccion,
  PrediccionEstudiante,
  MetricasMotor,
  EstadisticasMotor,
} from "@/features/dashboard/types/dashboard.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const dashboardService = {
  listarPeriodos: async (): Promise<ApiResponse<Periodo[]>> => {
    const response = await apiClient.get("/periodos-academicos", {
      params: { estado: true },
    });
    return response.data;
  },

  kpis: async (periodoId?: string): Promise<ApiResponse<KpiData>> => {
    const response = await apiClient.get("/dashboard/kpis", {
      params: { periodoId },
    });
    return response.data;
  },

  asistenciaSemanal: async (
    periodoId?: string,
  ): Promise<ApiResponse<DatosAsistenciaSemanal[]>> => {
    const response = await apiClient.get("/dashboard/asistencia-semanal", {
      params: { periodoId },
    });
    return response.data;
  },

  distribucionRiesgo: async (
    periodoId?: string,
  ): Promise<ApiResponse<DatosRiesgo>> => {
    const response = await apiClient.get("/dashboard/distribucion-riesgo", {
      params: { periodoId },
    });
    return response.data;
  },

  rendimientoProgramas: async (
    periodoId?: string,
  ): Promise<ApiResponse<DatosRendimientoPorPrograma[]>> => {
    const response = await apiClient.get("/dashboard/rendimiento-programas", {
      params: { periodoId },
    });
    return response.data;
  },

  matriculasHistorico: async (): Promise<
    ApiResponse<DatosMatriculaPorPeriodo[]>
  > => {
    const response = await apiClient.get("/dashboard/matriculas-historico");
    return response.data;
  },

  alertas: async (
    periodoId?: string,
    limit = 10,
  ): Promise<ApiResponse<AlertaDesercion[]>> => {
    const response = await apiClient.get("/dashboard/alertas", {
      params: { periodoId, limit },
    });
    return response.data;
  },

  actividadReciente: async (
    limit = 20,
  ): Promise<ApiResponse<EventoAuditoria[]>> => {
    const response = await apiClient.get("/dashboard/actividad-reciente", {
      params: { limit },
    });
    return response.data;
  },

  estadisticas: async (
    periodoId?: string,
  ): Promise<ApiResponse<EstadisticasMotor>> => {
    const response = await apiClient.get("/dashboard/estadisticas", {
      params: { periodoId },
    });
    return response.data;
  },

  metricasModelo: async (): Promise<ApiResponse<MetricasMotor>> => {
    const response = await apiClient.get("/dashboard/metricas-modelo");
    return response.data;
  },

  programasPrediccion: async (periodoId: string): Promise<ApiResponse<ProgramaPrediccion[]>> => {
    const response = await apiClient.get("/dashboard/programas-prediccion", { params: { periodoId } });
    return response.data;
  },

  cursosPrediccion: async (periodoId: string, programaId: string): Promise<ApiResponse<CursoPrediccion[]>> => {
    const response = await apiClient.get("/dashboard/cursos-prediccion", { params: { periodoId, programaId } });
    return response.data;
  },

  paralelosPrediccion: async (cursoId?: string): Promise<ApiResponse<ParaleloPrediccion[]>> => {
    const response = await apiClient.get("/dashboard/paralelos-prediccion", { params: { cursoId } });
    return response.data;
  },

  predecir: async (paraleloId?: string, contaminacion = 0.1, umbral = 0.5): Promise<ApiResponse<any>> => {
    const response = await apiClient.post("/dashboard/predecir", { paraleloId, contaminacion, umbral });
    return response.data;
  },

  prediccionesParalelo: async (paraleloId: string): Promise<ApiResponse<PrediccionEstudiante[]>> => {
    const response = await apiClient.get(`/dashboard/predicciones-paralelo/${paraleloId}`);
    return response.data;
  },

  predecirMasivo: async (periodoId: string, contaminacion = 0.1, umbral = 0.5): Promise<ApiResponse<any>> => {
    const response = await apiClient.post("/dashboard/predecir-masivo", { periodoId, contaminacion, umbral });
    return response.data;
  },

  notificarPrediccion: async (prediccionId: string): Promise<ApiResponse<{ canal: string; enviadoEn: string | null }>> => {
    const response = await apiClient.post(`/dashboard/predicciones/${prediccionId}/notificar`);
    return response.data;
  },
};

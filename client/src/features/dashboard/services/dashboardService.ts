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
};

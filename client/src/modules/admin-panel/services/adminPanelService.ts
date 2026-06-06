import { apiClient } from "@/core/http/axios";
import type {
  AdminParaleloInfo,
  AdminParaleloDetalle,
  AdminActividadInfo,
  AdminCalificacionInfo,
  AdminAsistenciaInfo,
  AdminHorarioInfo,
  AdminPoliticaCalificacionInfo,
} from "@/modules/admin-panel/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface AsistenciaRegistro {
  estudianteId: string;
  estadoAsistencia: string;
  justificacion?: string;
}

interface CalificacionRegistro {
  estudianteId: string;
  puntaje: number;
  retroalimentacion?: string;
}

export const adminPanelService = {
  listarParalelos: async (): Promise<ApiResponse<AdminParaleloInfo[]>> => {
    const response = await apiClient.get("/admin-panel/paralelos");
    return response.data;
  },

  detalleParalelo: async (
    paraleloId: string,
  ): Promise<ApiResponse<AdminParaleloDetalle>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}`,
    );
    return response.data;
  },

  actividadesDeParalelo: async (
    paraleloId: string,
  ): Promise<ApiResponse<AdminActividadInfo[]>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}/actividades`,
    );
    return response.data;
  },

  crearActividad: async (
    paraleloId: string,
    data: any,
  ): Promise<ApiResponse<AdminActividadInfo>> => {
    const response = await apiClient.post(
      `/admin-panel/paralelos/${paraleloId}/actividades`,
      data,
    );
    return response.data;
  },

  actualizarActividad: async (
    id: string,
    data: any,
  ): Promise<ApiResponse<AdminActividadInfo>> => {
    const response = await apiClient.patch(
      `/admin-panel/actividades/${id}`,
      data,
    );
    return response.data;
  },

  eliminarActividad: async (id: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.delete(`/admin-panel/actividades/${id}`);
    return response.data;
  },

  horarioParalelo: async (
    paraleloId: string,
  ): Promise<ApiResponse<AdminHorarioInfo[]>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}/horario`,
    );
    return response.data;
  },

  calificacionesDeActividad: async (
    actividadId: string,
  ): Promise<ApiResponse<AdminCalificacionInfo[]>> => {
    const response = await apiClient.get(
      `/admin-panel/actividades/${actividadId}/calificaciones`,
    );
    return response.data;
  },

  guardarCalificaciones: async (
    actividadId: string,
    data: { registros: CalificacionRegistro[] },
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(
      `/admin-panel/actividades/${actividadId}/calificaciones`,
      data,
    );
    return response.data;
  },

  publicarCalificaciones: async (
    actividadId: string,
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(
      `/admin-panel/actividades/${actividadId}/publicar`,
    );
    return response.data;
  },

  despublicarCalificaciones: async (
    actividadId: string,
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(
      `/admin-panel/actividades/${actividadId}/despublicar`,
    );
    return response.data;
  },

  asistenciasDeParalelo: async (
    paraleloId: string,
    fecha: string,
  ): Promise<ApiResponse<AdminAsistenciaInfo[]>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}/asistencias`,
      { params: { fecha } },
    );
    return response.data;
  },

  guardarAsistencias: async (
    paraleloId: string,
    data: { fecha: string; registros: AsistenciaRegistro[] },
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(
      `/admin-panel/paralelos/${paraleloId}/asistencias`,
      data,
    );
    return response.data;
  },

  diasClaseParalelo: async (
    paraleloId: string,
  ): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}/dias-clase`,
    );
    return response.data;
  },

  politicasCalificacion: async (
    paraleloId: string,
  ): Promise<ApiResponse<AdminPoliticaCalificacionInfo | null>> => {
    const response = await apiClient.get(
      `/admin-panel/paralelos/${paraleloId}/politicas-calificacion`,
    );
    return response.data;
  },

  actualizarPoliticas: async (
    paraleloId: string,
    data: { puntajeMinAprobacion: number; asistenciaMinPct: number },
  ): Promise<ApiResponse<AdminPoliticaCalificacionInfo>> => {
    const response = await apiClient.put(
      `/admin-panel/paralelos/${paraleloId}/politicas-calificacion`,
      data,
    );
    return response.data;
  },
};

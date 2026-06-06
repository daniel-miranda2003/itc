import { apiClient } from "@/core/http/axios";
import type {
  ParaleloInfo,
  HorarioAgrupado,
  ParaleloDetalle,
  ActividadInfo,
  AsistenciaInfo,
  DiaClaseInfo,
  CalificacionInfo,
  PoliticaCalificacionInfo,
  EstudianteResumenInfo,
  DashboardInfo,
} from "@/modules/docente-panel/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const docentePanelService = {
  misParalelos: async (): Promise<ApiResponse<ParaleloInfo[]>> => {
    const response = await apiClient.get("/docente-panel/mis-paralelos");
    return response.data;
  },

  dashboard: async (): Promise<ApiResponse<DashboardInfo>> => {
    const response = await apiClient.get("/docente-panel/dashboard");
    return response.data;
  },

  miHorario: async (): Promise<ApiResponse<HorarioAgrupado[]>> => {
    const response = await apiClient.get("/docente-panel/mi-horario");
    return response.data;
  },

  estudiantesDeParalelo: async (
    paraleloId: string,
  ): Promise<ApiResponse<ParaleloDetalle>> => {
    const response = await apiClient.get(
      `/docente-panel/paralelos/${paraleloId}/estudiantes`,
    );
    return response.data;
  },

  actividades: {
    list: async (paraleloId: string): Promise<ApiResponse<ActividadInfo[]>> => {
      const res = await apiClient.get(
        `/docente-panel/paralelos/${paraleloId}/actividades`,
      );
      return res.data;
    },
    create: async (
      paraleloId: string,
      data: {
        titulo: string;
        descripcion?: string;
        tipo?: string;
        pesoPct?: number;
        fechaEntrega?: string;
        publicada?: boolean;
      },
    ): Promise<ApiResponse<ActividadInfo>> => {
      const res = await apiClient.post(
        `/docente-panel/paralelos/${paraleloId}/actividades`,
        data,
      );
      return res.data;
    },
    update: async (
      id: string,
      data: {
        titulo?: string;
        descripcion?: string | null;
        tipo?: string;
        pesoPct?: number | null;
        fechaEntrega?: string | null;
        publicada?: boolean;
        estado?: boolean;
      },
    ): Promise<ApiResponse<ActividadInfo>> => {
      const res = await apiClient.patch(
        `/docente-panel/actividades/${id}`,
        data,
      );
      return res.data;
    },
    delete: async (id: string): Promise<ApiResponse<null>> => {
      const res = await apiClient.delete(`/docente-panel/actividades/${id}`);
      return res.data;
    },
  },

  asistencias: {
    list: async (
      paraleloId: string,
      fecha: string,
    ): Promise<ApiResponse<AsistenciaInfo[]>> => {
      const res = await apiClient.get(
        `/docente-panel/paralelos/${paraleloId}/asistencias`,
        { params: { fecha } },
      );
      return res.data;
    },
    save: async (
      paraleloId: string,
      data: {
        fecha: string;
        registros: {
          estudianteId: string;
          estadoAsistencia: string;
          justificacion?: string;
        }[];
      },
    ): Promise<ApiResponse<{ success: boolean; message: string }>> => {
      const res = await apiClient.post(
        `/docente-panel/paralelos/${paraleloId}/asistencias`,
        data,
      );
      return res.data;
    },
    diasClase: async (
      paraleloId: string,
    ): Promise<ApiResponse<DiaClaseInfo[]>> => {
      const res = await apiClient.get(
        `/docente-panel/paralelos/${paraleloId}/dias-clase`,
      );
      return res.data;
    },
  },

  calificaciones: {
    list: async (
      actividadId: string,
    ): Promise<ApiResponse<CalificacionInfo[]>> => {
      const res = await apiClient.get(
        `/docente-panel/actividades/${actividadId}/calificaciones`,
      );
      return res.data;
    },
    save: async (
      actividadId: string,
      data: {
        registros: {
          estudianteId: string;
          puntaje: number;
          retroalimentacion?: string;
        }[];
      },
    ): Promise<ApiResponse<{ success: boolean; message: string }>> => {
      const res = await apiClient.post(
        `/docente-panel/actividades/${actividadId}/calificaciones`,
        data,
      );
      return res.data;
    },
    publish: async (
      actividadId: string,
    ): Promise<ApiResponse<{ success: boolean; message: string }>> => {
      const res = await apiClient.post(
        `/docente-panel/actividades/${actividadId}/publicar`,
      );
      return res.data;
    },
    politicas: async (
      paraleloId: string,
    ): Promise<ApiResponse<PoliticaCalificacionInfo | null>> => {
      const res = await apiClient.get(
        `/docente-panel/paralelos/${paraleloId}/politicas-calificacion`,
      );
      return res.data;
    },
    updatePoliticas: async (
      paraleloId: string,
      data: { puntajeMinAprobacion: number; asistenciaMinPct: number },
    ): Promise<ApiResponse<PoliticaCalificacionInfo>> => {
      const res = await apiClient.put(
        `/docente-panel/paralelos/${paraleloId}/politicas-calificacion`,
        data,
      );
      return res.data;
    },
  },

  resumenEstudiante: async (
    paraleloId: string,
    estudianteId: string,
  ): Promise<ApiResponse<EstudianteResumenInfo>> => {
    const res = await apiClient.get(
      `/docente-panel/paralelos/${paraleloId}/estudiantes/${estudianteId}/resumen`,
    );
    return res.data;
  },
};

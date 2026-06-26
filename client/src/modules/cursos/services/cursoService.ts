import { apiClient } from "@/core/http/axios";
import type {
  Curso,
  CursoForm,
  Horario,
  HorarioForm,
  AulaDisponibilidad,
} from "@/modules/cursos/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const cursoService = {
  getAll: async (
    search?: string,
    sortField?: string,
    sortOrder?: number,
    estado?: string,
    docenteId?: string,
    periodoId?: string,
    programaId?: string,
    modalidadId?: string,
    aulaId?: string,
  ): Promise<ApiResponse<Curso[]>> => {
    const response = await apiClient.get("/cursos", {
      params: {
        search,
        sortField,
        sortOrder,
        estado,
        docenteId,
        periodoId,
        programaId,
        modalidadId,
        aulaId,
      },
    });
    return response.data;
  },

  create: async (data: CursoForm): Promise<ApiResponse<Curso>> => {
    const response = await apiClient.post("/cursos", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<CursoForm>,
  ): Promise<ApiResponse<Curso>> => {
    const response = await apiClient.patch(`/cursos/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(`/cursos/${id}`);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.patch("/cursos", { ids });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Curso>> => {
    const response = await apiClient.get(`/cursos/${id}`);
    return response.data;
  },

  getDocentes: async (
    search?: string,
  ): Promise<
    ApiResponse<
      {
        id: string;
        nombre: string;
        apellido: string;
        ci: string;
        especialidad?: string;
        correo?: string;
      }[]
    >
  > => {
    const response = await apiClient.get("/docentes", {
      params: { limit: 100, search },
    });
    return response.data;
  },

  getModalidades: async (): Promise<
    ApiResponse<{ id: string; nombre: string }[]>
  > => {
    const response = await apiClient.get("/modalidades", {
      params: { limit: 100 },
    });
    return response.data;
  },

  getProgramas: async (): Promise<
    ApiResponse<{ id: string; nombre: string }[]>
  > => {
    const response = await apiClient.get("/programas", {
      params: { limit: 100 },
    });
    return response.data;
  },

  getPeriodos: async (): Promise<
    ApiResponse<{ id: string; nombre: string }[]>
  > => {
    const response = await apiClient.get("/periodos-academicos", {
      params: { limit: 100 },
    });
    return response.data;
  },

  getAulas: async (
    search?: string,
  ): Promise<ApiResponse<{ id: string; codigo: string; nombre: string }[]>> => {
    const response = await apiClient.get("/aulas", {
      params: { limit: 100, search },
    });
    return response.data;
  },

  listarHorarios: async (
    paraleloId: string,
  ): Promise<ApiResponse<Horario[]>> => {
    const response = await apiClient.get(`/cursos/${paraleloId}/horarios`);
    return response.data;
  },

  crearHorario: async (
    paraleloId: string,
    data: HorarioForm,
  ): Promise<ApiResponse<Horario>> => {
    const response = await apiClient.post(
      `/cursos/${paraleloId}/horarios`,
      data,
    );
    return response.data;
  },

  actualizarHorario: async (
    paraleloId: string,
    horarioId: string,
    data: HorarioForm,
  ): Promise<ApiResponse<Horario>> => {
    const response = await apiClient.put(
      `/cursos/${paraleloId}/horarios/${horarioId}`,
      data,
    );
    return response.data;
  },

  eliminarHorario: async (
    paraleloId: string,
    horarioId: string,
  ): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(
      `/cursos/${paraleloId}/horarios/${horarioId}`,
    );
    return response.data;
  },

  disponibilidadAulas: async (params: {
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    horarioId?: string;
    cursoId?: string;
  }): Promise<ApiResponse<AulaDisponibilidad[]>> => {
    const response = await apiClient.get("/aulas/disponibilidad", { params });
    return response.data;
  },
};

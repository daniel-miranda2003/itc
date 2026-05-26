import { apiClient } from "@/core/http/axios";
import type {
  CreateEstudianteRequest,
  CreateContactoRequest,
  CreateMatriculaRequest,
  MatriculaResponse,
  Estudiante,
  ContactoEstudiante,
  ProgramaSelect,
  CursoSelect,
  ParaleloSelect,
} from "@/modules/matricula/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const matriculaService = {
  createEstudiante: async (
    data: CreateEstudianteRequest,
  ): Promise<ApiResponse<Estudiante>> => {
    const response = await apiClient.post("/estudiantes", data);
    return response.data;
  },

  addContacto: async (
    estudianteId: string,
    data: CreateContactoRequest,
  ): Promise<ApiResponse<ContactoEstudiante>> => {
    const response = await apiClient.post(
      `/estudiantes/${estudianteId}/contactos`,
      data,
    );
    return response.data;
  },

  getContactos: async (
    estudianteId: string,
  ): Promise<ApiResponse<ContactoEstudiante[]>> => {
    const response = await apiClient.get(
      `/estudiantes/${estudianteId}/contactos`,
    );
    return response.data;
  },

  deleteContacto: async (
    estudianteId: string,
    contactoId: string,
  ): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(
      `/estudiantes/${estudianteId}/contactos/${contactoId}`,
    );
    return response.data;
  },

  createMatricula: async (
    data: CreateMatriculaRequest,
  ): Promise<ApiResponse<MatriculaResponse>> => {
    const response = await apiClient.post("/matriculas", data);
    return response.data;
  },

  createMatriculaWithFile: async (
    formData: FormData,
  ): Promise<ApiResponse<MatriculaResponse>> => {
    const response = await apiClient.post("/matriculas", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  checkCiExists: async (ci: string): Promise<{ exists: boolean }> => {
    const response = await apiClient.get("/estudiantes", {
      params: { search: ci, limit: 1 },
    });
    const data = response.data.data;
    const estudiantes = Array.isArray(data.estudiantes) ? data.estudiantes : [];
    const exists = estudiantes.some(
      (e: Estudiante) => e.ci && e.ci.toLowerCase() === ci.toLowerCase(),
    );
    return { exists };
  },

  getMatricula: async (id: string): Promise<ApiResponse<MatriculaResponse>> => {
    const response = await apiClient.get(`/matriculas/${id}`);
    return response.data;
  },

  updateMatricula: async (
    id: string,
    data: { paraleloId?: string; tipoPago?: string; estado?: boolean },
  ): Promise<ApiResponse<MatriculaResponse>> => {
    const response = await apiClient.patch(`/matriculas/${id}`, data);
    return response.data;
  },

  getHorario: async (matriculaId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.get(`/matriculas/${matriculaId}/horario`);
    return response.data;
  },

  getProgramas: async (): Promise<ApiResponse<ProgramaSelect[]>> => {
    const response = await apiClient.get("/programas", {
      params: { estado: "true" },
    });
    return response.data;
  },

  getCursos: async (): Promise<ApiResponse<CursoSelect[]>> => {
    const response = await apiClient.get("/cursos", {
      params: { estado: "true" },
    });
    return response.data;
  },

  getParalelosByCurso: async (
    cursoId: string,
  ): Promise<ApiResponse<ParaleloSelect[]>> => {
    const response = await apiClient.get(`/cursos/${cursoId}`);
    const cursoData = response.data?.data || response.data;
    return { success: true, data: cursoData.paralelos || [] };
  },
};

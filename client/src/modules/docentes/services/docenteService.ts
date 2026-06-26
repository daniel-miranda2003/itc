import { apiClient } from "@/core/http/axios";
import type {
  CreateDocenteRequest,
  CreateDocenteResponse,
  UpdateDocenteRequest,
  Docente,
  DocenteDetalle,
} from "@/modules/docentes/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const docenteService = {
  getAll: async (
    search?: string,
    sortField?: string,
    sortOrder?: number,
    estado?: string,
  ): Promise<ApiResponse<Docente[]>> => {
    const response = await apiClient.get("/docentes", {
      params: { search, sortField, sortOrder, estado },
    });
    return response.data;
  },

  create: async (
    data: CreateDocenteRequest,
  ): Promise<ApiResponse<CreateDocenteResponse>> => {
    const response = await apiClient.post("/docentes", data);
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateDocenteRequest,
  ): Promise<ApiResponse<Docente>> => {
    const response = await apiClient.patch(`/docentes/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(`/docentes/${id}`);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.patch("/docentes", { ids });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Docente>> => {
    const response = await apiClient.get(`/docentes/${id}`);
    return response.data;
  },

  getDetalle: async (id: string): Promise<ApiResponse<DocenteDetalle>> => {
    const response = await apiClient.get(`/docentes/detalle/${id}`);
    return response.data;
  },
};

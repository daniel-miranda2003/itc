import { apiClient } from "@/core/http/axios";
import type {
  CreateDocenteRequest,
  CreateDocenteResponse,
  ListParams,
  UpdateDocenteRequest,
  Docente,
  DocentesListResponse,
} from "@/modules/docentes/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const docenteService = {
  list: async (
    params: ListParams,
  ): Promise<ApiResponse<DocentesListResponse>> => {
    const response = await apiClient.get("/docentes", { params });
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

  delete: async (
    id: string,
  ): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(`/docentes/${id}`);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/docentes/bulk-disable", { ids });
    return response.data;
  },

  getById: async (
    id: string,
  ): Promise<ApiResponse<Docente>> => {
    const response = await apiClient.get(`/docentes/${id}`);
    return response.data;
  },
};

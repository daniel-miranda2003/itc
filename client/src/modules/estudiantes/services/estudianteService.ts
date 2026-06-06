import { apiClient } from "@/core/http/axios";
import type {
  Estudiante,
  UpdateEstudianteRequest,
} from "@/modules/estudiantes/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const estudianteService = {
  getAll: async (
    search?: string,
    sortField?: string,
    sortOrder?: number,
    estado?: string,
  ): Promise<ApiResponse<Estudiante[]>> => {
    const response = await apiClient.get("/estudiantes", {
      params: { search, sortField, sortOrder, estado },
      timeout: 30000,
    });
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateEstudianteRequest,
  ): Promise<ApiResponse<Estudiante>> => {
    const response = await apiClient.patch(`/estudiantes/${id}`, data);
    return response.data;
  },

  updateWithFile: async (
    id: string,
    formData: FormData,
  ): Promise<ApiResponse<Estudiante>> => {
    const response = await apiClient.patch(`/estudiantes/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<{ deleted: boolean }>> => {
    const response = await apiClient.delete(`/estudiantes/${id}`);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.patch("/estudiantes", { ids });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Estudiante>> => {
    const response = await apiClient.get(`/estudiantes/${id}`);
    return response.data;
  },
};

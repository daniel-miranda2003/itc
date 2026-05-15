import { apiClient } from "@/core/http/axios";
import type { AulaForm, Aula } from "@/modules/aulas/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const aulaService = {
  getAll: async (params?: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }): Promise<ApiResponse<Aula[]>> => {
    const response = await apiClient.get("/aulas", { params });
    return response.data;
  },

  create: async (
    data: Omit<AulaForm, "id" | "estado">,
  ): Promise<ApiResponse<Aula>> => {
    const response = await apiClient.post("/aulas", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<AulaForm>,
  ): Promise<ApiResponse<Aula>> => {
    const response = await apiClient.patch(`/aulas/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/aulas/bulk-disable", { ids });
    return response.data;
  },
};

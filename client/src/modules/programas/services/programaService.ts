import { apiClient } from "@/core/http/axios";
import type { ProgramaForm, Programa } from "@/modules/programas/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const programaService = {
  getAll: async (params?: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }): Promise<ApiResponse<Programa[]>> => {
    const response = await apiClient.get("/programas", { params });
    return response.data;
  },

  create: async (
    data: Omit<ProgramaForm, "id" | "estado">,
  ): Promise<ApiResponse<Programa>> => {
    const response = await apiClient.post("/programas", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<ProgramaForm>,
  ): Promise<ApiResponse<Programa>> => {
    const response = await apiClient.patch(`/programas/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/programas/bulk-disable", { ids });
    return response.data;
  },
};

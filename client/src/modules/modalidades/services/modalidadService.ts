import { apiClient } from "@/core/http/axios";
import type {
  ListParams,
  ModalidadForm,
  ModalidadListResponse,
  Modalidad,
} from "@/modules/modalidades/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const modalidadService = {
  list: async (
    params: ListParams,
  ): Promise<ApiResponse<ModalidadListResponse>> => {
    const response = await apiClient.get("/modalidades", { params });
    return response.data;
  },

  create: async (
    data: Omit<ModalidadForm, "id" | "estado">,
  ): Promise<ApiResponse<Modalidad>> => {
    const response = await apiClient.post("/modalidades", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<ModalidadForm>,
  ): Promise<ApiResponse<Modalidad>> => {
    const response = await apiClient.patch(`/modalidades/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/modalidades/bulk-disable", { ids });
    return response.data;
  },
};

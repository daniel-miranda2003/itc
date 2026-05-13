import { apiClient } from "@/core/http/axios";
import type {
  ListParams,
  PeriodoAcademicoForm,
  PeriodoAcademicoListResponse,
  PeriodoAcademico,
} from "@/modules/periodos-academicos/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const periodoAcademicoService = {
  list: async (
    params: ListParams,
  ): Promise<ApiResponse<PeriodoAcademicoListResponse>> => {
    const response = await apiClient.get("/periodos-academicos", { params });
    return response.data;
  },

  create: async (
    data: Omit<PeriodoAcademicoForm, "id" | "estado">,
  ): Promise<ApiResponse<PeriodoAcademico>> => {
    const response = await apiClient.post("/periodos-academicos", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<PeriodoAcademicoForm>,
  ): Promise<ApiResponse<PeriodoAcademico>> => {
    const response = await apiClient.patch(`/periodos-academicos/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/periodos-academicos/bulk-disable", {
      ids,
    });
    return response.data;
  },

  setActual: async (id: string): Promise<ApiResponse<null>> => {
    const response = await apiClient.patch(
      `/periodos-academicos/${id}/set-actual`,
    );
    return response.data;
  },
};

import { apiClient } from "@/core/http/axios";
import type {
  FeriadoAcademicoForm,
  FeriadoAcademico,
} from "@/modules/feriados-academicos/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const feriadoAcademicoService = {
  getAll: async (
    search?: string,
    sortField?: string,
    sortOrder?: number,
    estado?: string,
  ): Promise<ApiResponse<FeriadoAcademico[]>> => {
    const response = await apiClient.get("/feriados-academicos", {
      params: { search, sortField, sortOrder, estado },
    });
    return response.data;
  },

  create: async (
    data: Omit<FeriadoAcademicoForm, "id" | "estado">,
  ): Promise<ApiResponse<FeriadoAcademico>> => {
    const response = await apiClient.post("/feriados-academicos", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<FeriadoAcademicoForm>,
  ): Promise<ApiResponse<FeriadoAcademico>> => {
    const response = await apiClient.patch(`/feriados-academicos/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post(
      "/feriados-academicos/bulk-disable",
      { ids },
    );
    return response.data;
  },
};

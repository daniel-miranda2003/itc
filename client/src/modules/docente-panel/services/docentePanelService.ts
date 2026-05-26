import { apiClient } from "@/core/http/axios";
import type { ParaleloInfo, HorarioAgrupado, ParaleloDetalle } from "@/modules/docente-panel/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const docentePanelService = {
  misParalelos: async (): Promise<ApiResponse<ParaleloInfo[]>> => {
    const response = await apiClient.get("/docente-panel/mis-paralelos");
    return response.data;
  },

  miHorario: async (): Promise<ApiResponse<HorarioAgrupado[]>> => {
    const response = await apiClient.get("/docente-panel/mi-horario");
    return response.data;
  },

  estudiantesDeParalelo: async (paraleloId: string): Promise<ApiResponse<ParaleloDetalle>> => {
    const response = await apiClient.get(`/docente-panel/paralelos/${paraleloId}/estudiantes`);
    return response.data;
  },
};

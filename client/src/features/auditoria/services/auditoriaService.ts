import { apiClient } from "@/core/http/axios";
import type {
  EventoAuditoria,
  PaginatedAuditoria,
  FiltrosAuditoria,
} from "@/features/auditoria/types/auditoria.types";

export const auditoriaService = {
  listar: async (
    filtros: FiltrosAuditoria = {},
  ): Promise<PaginatedAuditoria> => {
    const response = await apiClient.get("/auditoria", { params: filtros });
    return response.data.data;
  },

  obtenerPorId: async (id: string): Promise<EventoAuditoria | null> => {
    const response = await apiClient.get(`/auditoria/${id}`);
    return response.data.data;
  },
};

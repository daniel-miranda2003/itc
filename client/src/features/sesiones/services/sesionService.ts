import { apiClient } from "@/core/http/axios";
import type {
  Sesion,
  PaginatedSesiones,
  FiltrosSesion,
} from "@/features/sesiones/types/sesion.types";

export const sesionService = {
  listar: async (filtros: FiltrosSesion = {}): Promise<PaginatedSesiones> => {
    const response = await apiClient.get("/sesiones", { params: filtros });
    return response.data.data;
  },

  listarActivas: async (): Promise<Sesion[]> => {
    const response = await apiClient.get("/sesiones/activas");
    return response.data.data;
  },

  obtenerPorId: async (id: string): Promise<Sesion | null> => {
    const response = await apiClient.get(`/sesiones/${id}`);
    return response.data.data;
  },

  finalizarSesion: async (id: string): Promise<void> => {
    await apiClient.post(`/sesiones/${id}/finalizar`);
  },
};

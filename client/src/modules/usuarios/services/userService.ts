import { apiClient } from "@/core/http/axios";
import type {
  CreateUsuarioRequest,
  CreateUsuarioResponse,
  Rol,
  UpdateUsuarioRequest,
  Usuario,
} from "@/modules/usuarios/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const userService = {
  getAll: async (
    search?: string,
    sortField?: string,
    sortOrder?: number,
    estado?: string,
    rolId?: string,
  ): Promise<ApiResponse<Usuario[]>> => {
    const response = await apiClient.get("/usuarios", {
      params: { search, sortField, sortOrder, estado, rolId },
    });
    return response.data;
  },

  create: async (
    data: CreateUsuarioRequest,
  ): Promise<ApiResponse<CreateUsuarioResponse>> => {
    const response = await apiClient.post("/usuarios", data);
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateUsuarioRequest,
  ): Promise<ApiResponse<Usuario>> => {
    const response = await apiClient.patch(`/usuarios/${id}`, data);
    return response.data;
  },

  bulkDisable: async (
    ids: string[],
  ): Promise<ApiResponse<{ modified: number }>> => {
    const response = await apiClient.post("/usuarios/bulk-disable", { ids });
    return response.data;
  },

  getRoles: async (): Promise<ApiResponse<Rol[]>> => {
    const response = await apiClient.get("/roles/all-roles");
    return response.data;
  },
};

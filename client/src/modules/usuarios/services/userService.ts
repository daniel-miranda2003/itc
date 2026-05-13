import { apiClient } from "@/core/http/axios";
import type {
  CreateUsuarioRequest,
  CreateUsuarioResponse,
  ListParams,
  Rol,
  UpdateUsuarioRequest,
  Usuario,
  UsuariosListResponse,
} from "@/modules/usuarios/types";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const userService = {
  list: async (
    params: ListParams,
  ): Promise<ApiResponse<UsuariosListResponse>> => {
    const response = await apiClient.get("/usuarios", { params });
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
    const response = await apiClient.get("/roles");
    return response.data;
  },
};

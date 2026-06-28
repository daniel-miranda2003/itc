import { apiClient as api } from "@/core/http/axios";
import type { Permiso, PermisoForm } from "@/modules/permisos/types";

export const permisoService = {
  async list(params: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", params.page.toString());
    if (params.limit) query.set("limit", params.limit.toString());
    if (params.search) query.set("search", params.search);
    if (params.sortField) query.set("sortField", params.sortField);
    if (params.sortOrder) query.set("sortOrder", params.sortOrder.toString());
    if (params.estado !== undefined && params.estado !== "")
      query.set("estado", params.estado.toString());
    return api.get<{
      data: {
        permisos: Permiso[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/permisos?${query.toString()}`);
  },

  async getAll(params?: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }) {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.sortField) query.set("sortField", params.sortField);
    if (params?.sortOrder) query.set("sortOrder", params.sortOrder.toString());
    if (params?.estado !== undefined && params.estado !== "")
      query.set("estado", params.estado.toString());
    return api.get<{ data: Permiso[] }>(`/permisos?${query.toString()}`);
  },

  async create(data: PermisoForm) {
    return api.post<{ data: Permiso }>("/permisos", data);
  },

  async update(id: string, data: Partial<PermisoForm>) {
    return api.put<{ data: Permiso }>(`/permisos/${id}`, data);
  },

  async delete(id: string) {
    return api.delete(`/permisos/${id}`);
  },

  async bulkDisable(ids: string[]) {
    return api.patch("/permisos", { ids });
  },
};

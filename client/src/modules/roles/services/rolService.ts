import { apiClient as api } from "@/core/http/axios";
import type { Rol, RolForm } from "@/modules/roles/types/index";

export const rolService = {
  async list(params: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }) {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.sortField) query.set("sortField", params.sortField);
    if (params.sortOrder) query.set("sortOrder", params.sortOrder.toString());
    if (params.estado !== undefined && params.estado !== "")
      query.set("estado", params.estado.toString());
    return api.get<{ data: Rol[] }>(`/roles?${query.toString()}`);
  },

  async getAll() {
    return api.get<{ data: Rol[] }>("/roles");
  },

  async create(data: RolForm) {
    return api.post<{ data: Rol }>("/roles", data);
  },

  async update(id: string, data: Partial<RolForm>) {
    return api.put<{ data: Rol }>(`/roles/${id}`, data);
  },

  async delete(id: string) {
    return api.delete(`/roles/${id}`);
  },

  async bulkDisable(ids: string[]) {
    return api.patch(`/roles`, { ids });
  },
};

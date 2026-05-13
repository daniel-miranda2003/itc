import { apiClient as api } from "@/core/http/axios";
import type { Rol, RolForm } from "../types";

export const rolService = {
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
    return api.post("/roles/bulk-disable", { ids });
  },
};

import { apiClient as api } from "@/core/http/axios";
import type { Permiso, PermisoForm } from "@/modules/permisos/types";

export const permisoService = {
  async getAll() {
    return api.get<{ data: Permiso[] }>("/permisos");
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
    return api.post("/permisos/bulk-disable", { ids });
  },
};

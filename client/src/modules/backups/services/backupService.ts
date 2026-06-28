import { apiClient as api } from "@/core/http/axios";
import type { Backup, BackupListResponse } from "@/modules/backups/types/index";

export const backupService = {
  async list(params: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.sortField) query.set("sortField", params.sortField);
    if (params.sortOrder) query.set("sortOrder", params.sortOrder.toString());
    return api.get<{ data: BackupListResponse }>(
      `/backups?${query.toString()}`,
    );
  },

  async create(tipo: "FULL" | "INCREMENTAL") {
    return api.post<{ data: Backup }>("/backups", { tipo });
  },

  async delete(id: string) {
    return api.delete(`/backups/${id}`);
  },

  async bulkDelete(ids: string[]) {
    return api.delete(`/backups/bulk`, { data: { ids } });
  },

  async retry(id: string) {
    return api.post<{ data: Backup }>(`/backups/${id}/retry`);
  },

  async cleanup() {
    return api.post("/backups/cleanup");
  },

  async download(id: string, filename: string) {
    const response = await api.get(`/backups/${id}/download`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
